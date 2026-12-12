#!/usr/bin/env bash
# Installation et mise à jour du Portail ONEAD sur Ubuntu 22.04 / 24.04.
# Usage (root, depuis souverain/) :  sudo ./install.sh
# Rejouable. Le premier lancement crée .env avec les secrets puis s'arrête pour
# renseigner DOMAIN, CADDY_TLS et SMTP ; le second installe l'ensemble.
# Reprise des données existantes : ./migrate-from-cloud.sh (voir INSTALL.md).
set -euo pipefail
cd "$(dirname "$0")"

DC="docker compose --env-file .env"
log(){ printf '\n\033[1;34m▶ %s\033[0m\n' "$*"; }
ok(){  printf '  \033[32m✔ %s\033[0m\n' "$*"; }
warn(){ printf '  \033[33m⚠ %s\033[0m\n' "$*"; }
die(){ printf '\n\033[1;31m❌ %s\033[0m\n' "$*"; exit 1; }
getv(){ grep -E "^$1=" .env | head -1 | cut -d= -f2- | tr -d '\r'; }
setv(){ if grep -qE "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi; }

[ "$(id -u)" = 0 ] || die "Lancer en root :  sudo ./install.sh"

# 1. Prérequis système
log "1/7 Prérequis (Docker, openssl, curl)"
if ! command -v openssl >/dev/null || ! command -v curl >/dev/null; then
  apt-get update -qq && apt-get install -y -qq openssl curl ca-certificates >/dev/null
fi
if ! command -v docker >/dev/null; then
  echo "  Installation de Docker (get.docker.com)…"
  curl -fsSL https://get.docker.com | sh >/dev/null
fi
systemctl enable --now docker >/dev/null 2>&1 || true
docker compose version >/dev/null 2>&1 || die "docker compose v2 introuvable"
ok "$(docker --version)"
if command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; ufw allow 443/udp >/dev/null
  ok "Pare-feu ufw : 80/443 ouverts"
fi

# 2. Configuration
log "2/7 Configuration (.env)"
if [ ! -f .env ]; then
  cp .env.example .env
  bash ./gen-keys.sh
  echo
  echo "  ➜ .env créé, secrets générés. RENSEIGNER maintenant dans souverain/.env :"
  echo "      DOMAIN, CADDY_TLS, ADMIN_PATH, (WWW_REDIRECT), SMTP_USER, SMTP_PASS, (DEEPL_API_KEY)"
  echo "    puis relancer :  sudo ./install.sh"
  exit 0
fi
sed -i 's/\r$//' .env
bash ./gen-keys.sh >/dev/null
D=$(getv DOMAIN); TLS=$(getv CADDY_TLS)
case "$D"   in ""|CHANGE_ME|http*|*/*) die "DOMAIN invalide dans .env (ex. onead.dj, sans https://)";; esac
case "$TLS" in ""|CHANGE_ME) die "CADDY_TLS à renseigner (e-mail Let's Encrypt, ou internal)";; esac
case "$(getv ADMIN_PATH)" in ""|CHANGE_ME) die "ADMIN_PATH à renseigner (chemin secret de la régie)";; esac
if [ "$(getv SMTP_USER)" = CHANGE_ME ] || [ "$(getv SMTP_PASS)" = CHANGE_ME ]; then
  warn "SMTP non renseigné : pas d'e-mails de réinitialisation de mot de passe ; les messages du formulaire de contact restent consultables en régie."
fi
setv SITE_URL "https://$D"
setv SUPABASE_PUBLIC_URL "https://$D"
setv API_EXTERNAL_URL "https://$D/auth/v1"
setv ADDITIONAL_REDIRECT_URLS "https://$D/**"
chmod 600 .env

mkdir -p volumes/caddy
{
  echo "# Généré par install.sh — ne pas éditer (relancer install.sh après modif du .env)"
  echo "{\$DOMAIN} {"
  echo "	tls {\$CADDY_TLS}"
  echo "	encode zstd gzip"
  echo "	@api path /auth/v1/* /rest/v1/* /storage/v1/*"
  echo "	handle @api {"
  echo "		reverse_proxy kong:8000"
  echo "	}"
  echo "	handle {"
  echo "		reverse_proxy portail:3000"
  echo "	}"
  echo "}"
  if [ "$(getv WWW_REDIRECT)" = yes ]; then
    echo "www.{\$DOMAIN} {"
    echo "	tls {\$CADDY_TLS}"
    echo "	redir https://{\$DOMAIN}{uri} permanent"
    echo "}"
  fi
} > volumes/caddy/Caddyfile
ok "Domaine https://$D  ·  TLS : $TLS  ·  régie /$(getv ADMIN_PATH)"

# 3. Services de données (Postgres, Auth, REST, Storage, Kong)
log "3/7 Démarrage de la stack données"
$DC up -d
for c in onead-db onead-auth onead-storage onead-kong; do
  printf '  attente %-15s' "$c"
  for i in $(seq 1 90); do
    st=$(docker inspect -f '{{.State.Health.Status}}' "$c" 2>/dev/null || echo none)
    [ "$st" = healthy ] && break
    [ "$i" = 90 ] && { echo; die "$c non healthy (docker logs $c)"; }
    sleep 2
  done
  echo "✔"
done

# 4. Schéma : seules les migrations non encore appliquées sont jouées (suivi onead_meta)
log "4/7 Schéma applicatif (migrations manquantes)"
bash ./apply-schema.sh

# 5. Build du portail pour le domaine configuré
log "5/7 Construction de l'image du portail (5 à 10 min la 1ʳᵉ fois)"
$DC --profile portail build portail
ok "Image onead-portail:souverain construite"

# 6. Démarrage du portail et de HTTPS
log "6/7 Démarrage portail + Caddy"
$DC --profile portail up -d
docker restart onead-caddy >/dev/null   # recharge le Caddyfile régénéré

# 7. Contrôles
log "7/7 Contrôles"
ANON=$(getv ANON_KEY)
code=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$(getv KONG_HTTP_PORT)/rest/v1/identite?select=id&limit=1" -H "apikey: $ANON")
[ "$code" = 200 ] && ok "API REST (Kong → PostgREST) : 200" || warn "API REST : HTTP $code"
for i in $(seq 1 60); do
  code=$(curl -sk -o /dev/null -w '%{http_code}' --resolve "$D:443:127.0.0.1" "https://$D/fr" || true)
  [ "$code" = 200 ] && break; sleep 3
done
[ "$code" = 200 ] && ok "Portail https://$D/fr : 200" || warn "Portail https://$D/fr : HTTP $code (docker logs onead-portail / onead-caddy)"
code=$(curl -sk -o /dev/null -w '%{http_code}' --resolve "$D:443:127.0.0.1" "https://$D/auth/v1/health" -H "apikey: $ANON" || true)
[ "$code" = 200 ] && ok "Auth via HTTPS : 200" || warn "Auth via HTTPS : HTTP $code"

echo
echo "════════════════════════════════════════════════════════════"
echo " ✅ Installation terminée"
echo "    Portail : https://$D"
echo "    Régie   : https://$D/$(getv ADMIN_PATH)"
echo " Suite : données réelles →  ./migrate-from-cloud.sh   (cf. INSTALL.md)"
echo "════════════════════════════════════════════════════════════"
