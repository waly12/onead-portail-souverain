#!/usr/bin/env bash
# Applique les migrations de ../db/migrations/ (appelé par install.sh à chaque exécution).
# Suivi dans onead_meta.schema_migrations : seules les migrations non encore jouées
# sont appliquées. Le schéma onead_meta n'est pas touché par migrate-from-cloud.sh.
#
#   ./apply-schema.sh                 # applique les migrations manquantes
#   BASELINE=0021 ./apply-schema.sh   # base existante sans suivi : marque 0001 à 0021
#                                     # comme appliquées, puis applique les suivantes
# À lancer après le démarrage de la stack : les migrations référencent auth.users,
# créée par GoTrue à son démarrage.
set -euo pipefail
cd "$(dirname "$0")"

MIG_DIR=../db/migrations
DC="docker compose --env-file .env"
PSQL="$DC exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d postgres"
q(){ $PSQL -tAc "$1" | tr -d '\r'; }

[ -d "$MIG_DIR" ] || { echo "❌ $MIG_DIR introuvable (lancer depuis souverain/ d'un dépôt complet)"; exit 1; }

echo "⏳ Attente que GoTrue ait créé le schéma auth..."
for i in $(seq 1 60); do
  if [ "$(q "select to_regclass('auth.users') is not null" 2>/dev/null)" = t ]; then
    echo "✅ auth.users présent."; break
  fi
  [ "$i" = 60 ] && { echo "❌ auth.users absent après 60s — l'auth a-t-il démarré ? (docker compose logs auth)"; exit 1; }
  sleep 1
done

# Table de suivi
had_tracking=$(q "select to_regclass('onead_meta.schema_migrations') is not null")
has_schema=$(q "select to_regclass('public.identite') is not null")
$PSQL -q <<'SQL'
create schema if not exists onead_meta;
create table if not exists onead_meta.schema_migrations (
  version    text primary key,
  applied_at timestamptz not null default now()
);
revoke all on schema onead_meta from public;
SQL

if [ "$had_tracking" != t ] && [ "$has_schema" = t ]; then
  # Base créée avant l'existence du suivi : on ne devine pas ce qui a été appliqué.
  if [ -z "${BASELINE:-}" ]; then
    echo "❌ Base existante sans suivi des migrations."
    echo "   Indiquer la dernière migration déjà présente, ex. :  BASELINE=0021 ./apply-schema.sh"
    exit 1
  fi
  for f in "$MIG_DIR"/0*.sql; do
    v=$(basename "$f" .sql)
    [[ "${v%%_*}" > "$BASELINE" ]] && continue
    q "insert into onead_meta.schema_migrations(version) values ('$v') on conflict do nothing" >/dev/null
  done
  echo "📌 Référence posée : migrations ≤ $BASELINE marquées comme appliquées."
fi

# Migrations manquantes, dans l'ordre
echo ""; echo "📜 Migrations (source : db/migrations) ..."
n=0
for f in "$MIG_DIR"/0*.sql; do
  v=$(basename "$f" .sql)
  [ "$(q "select 1 from onead_meta.schema_migrations where version = '$v'")" = 1 ] && continue
  printf '  → %s ... ' "$v"
  if sed 's/\r$//' "$f" | $PSQL >/tmp/onead-mig.log 2>&1; then
    q "insert into onead_meta.schema_migrations(version) values ('$v')" >/dev/null
    echo "OK"; n=$((n+1))
  else
    echo "ÉCHEC"; echo "----"; tail -20 /tmp/onead-mig.log; exit 1
  fi
done
[ "$n" = 0 ] && echo "  ✔ Aucune nouvelle migration — schéma à jour." || echo "  ✔ $n migration(s) appliquée(s)."

echo ""; echo "🪣 Garantie du bucket Storage 'media' ..."
$PSQL -q <<'SQL'
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;
SQL

echo ""; echo "🔄 Rechargement du cache de schéma PostgREST ..."
$PSQL -c "notify pgrst, 'reload schema';" >/dev/null

echo "✅ Schéma à jour (dernière migration : $(q "select max(version) from onead_meta.schema_migrations"))."
