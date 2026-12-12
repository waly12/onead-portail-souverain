#!/usr/bin/env bash
# Génère les secrets dans .env (remplace chaque valeur « __GENERATE__ »).
# Requiert openssl. N'écrase jamais un secret existant. Appelé par install.sh.
#
# ANON_KEY / SERVICE_ROLE_KEY : JWT HS256 signés avec JWT_SECRET (role anon|service_role,
# validité 10 ans). PostgREST, GoTrue, Storage et Kong les vérifient avec ce même secret.
set -euo pipefail
cd "$(dirname "$0")"
ENVF=.env
[ -f "$ENVF" ] || { echo "❌ $ENVF absent (cp .env.example .env)"; exit 1; }
command -v openssl >/dev/null || { echo "❌ openssl requis"; exit 1; }

getv(){ grep -E "^$1=" "$ENVF" | head -1 | cut -d= -f2- | tr -d '\r'; }
setv(){ # setv KEY VALUE  (valeurs sans '|' : hex / base64url)
  if grep -qE "^$1=" "$ENVF"; then sed -i "s|^$1=.*|$1=$2|" "$ENVF"; else echo "$1=$2" >> "$ENVF"; fi; }
need(){ [ "$(getv "$1")" = "__GENERATE__" ] || [ -z "$(getv "$1")" ]; }

b64url(){ openssl base64 -A | tr '+/' '-_' | tr -d '='; }
jwt(){ # jwt ROLE SECRET
  local now exp h p sig
  now=$(date +%s); exp=$((now + 10*365*24*3600))
  h=$(printf '{"alg":"HS256","typ":"JWT"}' | b64url)
  p=$(printf '{"role":"%s","iss":"supabase","iat":%s,"exp":%s}' "$1" "$now" "$exp" | b64url)
  sig=$(printf '%s.%s' "$h" "$p" | openssl dgst -sha256 -hmac "$2" -binary | b64url)
  printf '%s.%s.%s' "$h" "$p" "$sig"; }

# Hexadécimal : pas de caractère spécial dans les URI postgres://
need POSTGRES_PASSWORD  && setv POSTGRES_PASSWORD  "$(openssl rand -hex 24)"  && echo "🔑 POSTGRES_PASSWORD généré"
need DASHBOARD_PASSWORD && setv DASHBOARD_PASSWORD "$(openssl rand -hex 16)"  && echo "🔑 DASHBOARD_PASSWORD généré"

if need JWT_SECRET; then
  setv JWT_SECRET "$(openssl rand -hex 32)"; echo "🔑 JWT_SECRET généré"
  # Les clés signées avec l'ancien secret doivent être régénérées.
  setv ANON_KEY __GENERATE__; setv SERVICE_ROLE_KEY __GENERATE__
fi
SECRET=$(getv JWT_SECRET)
need ANON_KEY         && setv ANON_KEY         "$(jwt anon "$SECRET")"         && echo "🔑 ANON_KEY signée"
need SERVICE_ROLE_KEY && setv SERVICE_ROLE_KEY "$(jwt service_role "$SECRET")" && echo "🔑 SERVICE_ROLE_KEY signée"
chmod 600 "$ENVF"
echo "✅ Secrets OK ($ENVF, droits 600)."
