#!/usr/bin/env bash
# Reprise des données de l'instance cloud vers la stack locale (public + auth + storage).
# Rejouable (TRUNCATE + rechargement). À lancer après install.sh.
#
# Source lue dans ./.env.migration (à supprimer après migration), sinon ../.env.local :
#   DATABASE_URI, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
# Cible : conteneur onead-db et API 127.0.0.1:KONG_HTTP_PORT, clés lues dans ./.env.
# Les URL de médias stockées en base sont réécrites vers SUPABASE_PUBLIC_URL.
# La source est uniquement lue (pg_dump + GET storage), jamais modifiée.
#
#   ./migrate-from-cloud.sh          # demande confirmation avant de vider la cible
#   ./migrate-from-cloud.sh --yes    # sans confirmation
set -euo pipefail
cd "$(dirname "$0")"
export MSYS_NO_PATHCONV=1   # Git Bash sous Windows : ne pas convertir les chemins /tmp passés à docker

DB=onead-db
ENVC=".env.migration"; [ -f "$ENVC" ] || ENVC="../.env.local"   # source (cloud)
ENVS=".env"                 # cible (locale)
AUTO="${1:-}"

getv(){ grep -E "^$1=" "$2" 2>/dev/null | head -1 | cut -d= -f2- | tr -d '\r\n'; }
SOV_URL="http://127.0.0.1:$(getv KONG_HTTP_PORT "$ENVS")"
[ "$SOV_URL" = "http://127.0.0.1:" ] && SOV_URL="http://127.0.0.1:8000"
SOV_PUBLIC=$(getv SUPABASE_PUBLIC_URL "$ENVS"); [ -n "$SOV_PUBLIC" ] || SOV_PUBLIC="http://localhost:8000"

CLOUD_URI=$(getv DATABASE_URI "$ENVC" | sed 's/:6543/:5432/')   # pg_dump exige le pooler en mode session (:5432)
case "$CLOUD_URI" in *\?*) CLOUD_URI="$CLOUD_URI&sslmode=require";; *) CLOUD_URI="${CLOUD_URI}?sslmode=require";; esac
CLOUD_URL=$(getv NEXT_PUBLIC_SUPABASE_URL "$ENVC")
CLOUD_SRK=$(getv SUPABASE_SERVICE_ROLE_KEY "$ENVC")
SOV_SRK=$(getv SERVICE_ROLE_KEY "$ENVS")

[ -n "$CLOUD_URI" ] || { echo "❌ DATABASE_URI absent de $ENVC"; exit 1; }
[ -n "$CLOUD_URL" ] && [ -n "$CLOUD_SRK" ] || { echo "❌ NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY absents de $ENVC"; exit 1; }
echo "Source CLOUD    : $CLOUD_URL   (fichier $ENVC)"
echo "Cible SOUVERAIN : $SOV_URL  (conteneur $DB) — URLs publiques → $SOV_PUBLIC"
docker exec "$DB" psql "$CLOUD_URI" -tAc "select 1" >/dev/null || { echo "❌ Connexion cloud KO"; exit 1; }

if [ "$AUTO" != "--yes" ]; then
  printf '⚠️  Va VIDER puis recharger la base souveraine depuis le cloud. Continuer ? [oui/non] '
  read -r a; [ "$a" = "oui" ] || { echo "Annulé."; exit 0; }
fi

echo "① DUMP cloud (public + auth, data-only, READ-ONLY)…"
docker exec "$DB" pg_dump "$CLOUD_URI" --data-only --schema=public --no-owner --no-privileges -f /tmp/mig-public.sql
docker exec "$DB" pg_dump "$CLOUD_URI" --data-only --no-owner --no-privileges \
  -t auth.users -t auth.identities -t auth.mfa_factors -f /tmp/mig-auth.sql
docker exec "$DB" pg_dump "$CLOUD_URI" --data-only --inserts --on-conflict-do-nothing \
  --no-owner --no-privileges -t storage.buckets -f /tmp/mig-buckets.sql

echo "② LOAD dans le souverain (TRUNCATE + reload, superuser supabase_admin)…"
PUBT=$(docker exec "$DB" psql -U supabase_admin -d postgres -tAc \
  "select string_agg(format('%I.%I',schemaname,tablename),', ') from pg_tables where schemaname='public'" | tr -d '\r')
docker exec -i "$DB" psql -U supabase_admin -d postgres -v ON_ERROR_STOP=0 <<SQL
SET session_replication_role = replica;
TRUNCATE $PUBT, auth.identities, auth.mfa_factors, auth.users RESTART IDENTITY CASCADE;
\i /tmp/mig-auth.sql
\i /tmp/mig-public.sql
\i /tmp/mig-buckets.sql
SQL
docker exec "$DB" psql -U postgres -d postgres -c "notify pgrst, 'reload schema';" >/dev/null

echo "③ STORAGE : copie des fichiers (cloud → souverain, upsert)…"
docker exec "$DB" psql "$CLOUD_URI" -tAc \
  "select bucket_id||'|'||name||'|'||coalesce(metadata->>'mimetype','application/octet-stream') from storage.objects order by 1" \
  | tr -d '\r' > /tmp/mig-objects.txt
ok=0; fail=0; TMPF=$(mktemp)
while IFS='|' read -r bucket name mime; do
  [ -z "${name:-}" ] && continue
  if curl -fsS -o "$TMPF" "$CLOUD_URL/storage/v1/object/$bucket/$name" \
       -H "Authorization: Bearer $CLOUD_SRK" -H "apikey: $CLOUD_SRK" 2>/dev/null; then
    up=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$SOV_URL/storage/v1/object/$bucket/$name" \
       -H "Authorization: Bearer $SOV_SRK" -H "apikey: $SOV_SRK" -H "x-upsert: true" \
       -H "Content-Type: $mime" --data-binary "@$TMPF")
    case "$up" in 200|201) ok=$((ok+1));; *) echo "  UP FAIL($up): $bucket/$name"; fail=$((fail+1));; esac
  else echo "  DL FAIL: $bucket/$name"; fail=$((fail+1)); fi
done < /tmp/mig-objects.txt
rm -f "$TMPF"
echo "   storage : ok=$ok fail=$fail"

echo "③bis RÉÉCRITURE des URLs de médias en base : $CLOUD_URL/storage/v1/ → $SOV_PUBLIC/storage/v1/"
docker exec -i "$DB" psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -q <<SQL
SET session_replication_role = replica;
DO \$mig\$
DECLARE r record; n bigint; total bigint := 0;
  o text := '$CLOUD_URL/storage/v1/'; t text := '$SOV_PUBLIC/storage/v1/';
BEGIN
  IF o = t THEN RETURN; END IF;
  FOR r IN
    SELECT c.relname tbl, a.attname col, format_type(a.atttypid, a.atttypmod) typ
    FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid JOIN pg_namespace ns ON ns.oid = c.relnamespace
    WHERE ns.nspname = 'public' AND c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped
      AND a.atttypid IN ('text'::regtype, 'varchar'::regtype, 'json'::regtype, 'jsonb'::regtype, 'text[]'::regtype)
  LOOP
    EXECUTE format('UPDATE public.%I SET %I = replace(%I::text, %L, %L)::%s WHERE %I::text LIKE %L',
                   r.tbl, r.col, r.col, o, t, r.typ, r.col, '%' || o || '%');
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n > 0 THEN RAISE NOTICE '   %.% : % ligne(s)', r.tbl, r.col, n; total := total + n; END IF;
  END LOOP;
  RAISE NOTICE '   total : % ligne(s) réécrite(s)', total;
END \$mig\$;
SQL

echo "④ VÉRIFICATION (quelques counts souverain)…"
docker exec "$DB" psql -U postgres -d postgres -tAc \
  "select 'actualite='||count(*)||'  profiles='||(select count(*) from profiles)||'  auth.users='||(select count(*) from auth.users)||'  media='||(select count(*) from storage.objects) from actualite" | tr -d '\r'
echo "✅ Migration terminée."
