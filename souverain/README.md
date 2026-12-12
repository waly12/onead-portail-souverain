# ONEAD — Stack de données auto-hébergée

Stack `docker compose` autonome embarquant PostgreSQL et l'API Supabase (auth, REST, storage). Dérivée de la distribution auto-hébergée officielle de Supabase (version de référence dans [`UPSTREAM_PIN.txt`](UPSTREAM_PIN.txt)), limitée aux services utilisés par le portail.

> **Installation sur serveur : voir [`INSTALL.md`](INSTALL.md)** — `install.sh` automatise l'ensemble.

## Services
| Service | Rôle | Image |
|---|---|---|
| `db` | PostgreSQL (extensions, schéma `auth`, rôles, `auth.uid()`) | `supabase/postgres:17.6.1.136` |
| `auth` | GoTrue — connexion, **MFA/TOTP**, réinitialisation de mot de passe (SMTP) | `supabase/gotrue:v2.197.0` |
| `rest` | PostgREST — l'API REST sur les tables | `postgrest/postgrest:v14.18` |
| `storage` + `imgproxy` | fichiers (bucket `media`) + transforms | `supabase/storage-api`, `darthsim/imgproxy` |
| `api-gw` | **Kong** — expose `/auth` `/rest` `/storage` sur `:8000` | `kong/kong:3.9.3` |

Non inclus (non utilisés par le portail) : `studio`, `realtime`, `functions`, `meta`, `supavisor`.

En production, le profil `portail` ajoute l'application Next.js et Caddy (HTTPS) ; voir `install.sh`.

## Prérequis
- Docker avec `docker compose` v2.

## Démarrage local
```bash
cd souverain
docker compose --env-file .env up -d      # 1) démarre la stack
./apply-schema.sh                          # 2) applique les migrations manquantes (db/migrations) + bucket media
                                           #    (après le démarrage : les migrations référencent auth.users,
                                           #     créée par GoTrue à son démarrage)
```
La stack répond alors sur **http://localhost:8000** (`/auth/v1`, `/rest/v1`, `/storage/v1`).

## Lancer le portail en développement contre la stack locale
Trois variables d'environnement suffisent :
```bash
# depuis la racine du dépôt :
NEXT_PUBLIC_SUPABASE_URL=http://localhost:8000 \
NEXT_PUBLIC_SUPABASE_ANON_KEY=<ANON_KEY du .env> \
SUPABASE_SERVICE_ROLE_KEY=<SERVICE_ROLE_KEY du .env> \
npm run dev
```

## Secrets et configuration
- `gen-keys.sh` génère dans `.env` les secrets (`POSTGRES_PASSWORD`, `JWT_SECRET`, `ANON_KEY`, `SERVICE_ROLE_KEY`) ; il est appelé par `install.sh`.
- `install.sh` dérive les URLs (`SITE_URL`, `API_EXTERNAL_URL`, `SUPABASE_PUBLIC_URL`, `ADDITIONAL_REDIRECT_URLS`) depuis `DOMAIN`.
- Le SMTP (`SMTP_*`) est à renseigner dans `.env` pour les mails de réinitialisation de mot de passe.

## Reprise des données existantes
`migrate-from-cloud.sh` copie les données (`public.*`, `auth.users`, objets `storage`) et les fichiers du bucket `media` depuis l'instance source, puis réécrit les URLs de médias. Procédure : voir [`INSTALL.md`](INSTALL.md).

## Commandes utiles
```bash
docker compose --env-file .env ps                 # état des services
docker compose --env-file .env logs -f auth       # logs d'un service
docker compose --env-file .env down               # stop (données conservées)
docker compose --env-file .env down -v && rm -rf volumes/db/data volumes/storage/*   # RESET total
```
