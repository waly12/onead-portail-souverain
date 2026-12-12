#!/usr/bin/env bash
# Alimente une base Supabase auto-hébergée vierge : migrations db/ + seed.
# Prérequis : la stack Supabase tourne (conteneur db = 'supabase-db' par défaut).
# Usage : ./feed.sh [nom_conteneur_db]
set -euo pipefail
DB="${1:-supabase-db}"
HERE="$(cd "$(dirname "$0")" && pwd)"

for f in "$HERE"/../db/migrations/*.sql; do
  echo ">> migration $(basename "$f")"
  docker exec -i "$DB" psql -v ON_ERROR_STOP=1 -U postgres -d postgres < "$f"
done

echo ">> seed"
docker exec -i "$DB" psql -v ON_ERROR_STOP=1 -U postgres -d postgres < "$HERE"/../db/seed.sql

echo "OK — base alimentée."
