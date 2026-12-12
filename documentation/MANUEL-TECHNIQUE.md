# Portail ONEAD — Manuel technique

Ce manuel décrit l'architecture, la configuration, la sécurité et l'exploitation du portail ONEAD.
La procédure d'installation pas à pas est décrite dans [souverain/INSTALL.md](../souverain/INSTALL.md), reprise en seconde partie de la version PDF.

---

## 1. Vue d'ensemble

Le portail se compose de deux parties servies par la même application :

| Partie | Adresse | Public |
|---|---|---|
| Site public | `https://<domaine>/fr`, `/en`, `/ar` | Usagers, partenaires, presse |
| Régie (administration) | `https://<domaine>/<ADMIN_PATH>` | Agents ONEAD habilités |

Le bouton « Espace Client » du site renvoie vers l'espace client ONEAD existant (adresse réglable en régie).
Le portail ne traite ni facturation ni paiement.

Toutes les données (base, fichiers, comptes) sont hébergées sur le serveur de l'ONEAD. Aucun service
cloud externe n'est requis pour le fonctionnement. Seuls appels sortants facultatifs : DeepL (traduction
automatique dans la régie, si une clé est fournie), le serveur SMTP choisi par l'ONEAD, et la carte
OpenStreetMap affichée sur la page Contact (chargée par le navigateur du visiteur).

## 2. Architecture

```
Internet ──► :443 Caddy (HTTPS)
                 ├─ /auth/v1 /rest/v1 /storage/v1 ──► Kong ──► Auth · REST · Storage ──► PostgreSQL
                 └─ tout le reste ─────────────────────────────► Portail (Next.js)
```

| Conteneur | Rôle | Exposé |
|---|---|---|
| `onead-caddy` | Reverse proxy, certificats HTTPS (Let's Encrypt ou interne) | 80, 443 |
| `onead-portail` | Application Next.js : site public, régie, API internes | non |
| `onead-kong` | Passerelle API (clés, routage) | non |
| `onead-auth` | Authentification (comptes, mots de passe, double authentification, e-mails) | non |
| `onead-rest` | Accès aux données (PostgREST) | non |
| `onead-storage` | Stockage des fichiers et médias | non |
| `onead-imgproxy` | Redimensionnement des images | non |
| `onead-db` | PostgreSQL 17 | non |

Tous les conteneurs redémarrent automatiquement (`restart: unless-stopped`).
Les données persistantes sont dans `souverain/volumes/` (base : `volumes/db/data`, fichiers : `volumes/storage`).

## 3. Composants logiciels

| Élément | Technologie |
|---|---|
| Application | Next.js 16 (React 19), rendu serveur et pages pré-générées, i18n next-intl (FR, EN, AR en RTL) |
| Données | PostgreSQL 17, API REST PostgREST, Row Level Security |
| Authentification | GoTrue : e-mail + mot de passe, double authentification TOTP |
| Fichiers | Storage API (bucket public `media`) |
| Éditeur de texte | TipTap |
| Conteneurisation | Docker Engine + Docker Compose |

## 4. Organisation du code

| Dossier | Contenu |
|---|---|
| `app/` | Routes Next.js : pages publiques (`(frontend)/[locale]`), régie (`admin`), API (`api/`) |
| `src/views/public/` | Pages du site public |
| `src/components/` | Composants partagés (en-tête, pied de page, assistant) ; `admin/` : régie |
| `src/admin/` | Définition des rubriques de la régie (`registry.ts`), accès aux données, authentification |
| `src/lib/content/` | Lecture des contenus pour le site public, avec textes par défaut |
| `messages/` | Textes de l'interface en français, anglais et arabe |
| `db/migrations/` | Schéma de la base, migrations numérotées et idempotentes |
| `souverain/` | Installation : Docker Compose, scripts, modèle de configuration |
| `docker/` | Image Docker du portail |
| `tests/`, `e2e/` | Tests unitaires (Vitest) et tests navigateur (Playwright) |

## 5. Paramètres (`souverain/.env`)

Le fichier est créé par `install.sh` à partir de `.env.example`. Les secrets sont générés sur le serveur
et ne sont connus que de l'ONEAD.

| Paramètre | Rôle |
|---|---|
| `DOMAIN` | Domaine du portail, sans `https://` |
| `WWW_REDIRECT` | Redirection de `www.<domaine>` vers `<domaine>` |
| `CADDY_TLS` | E-mail pour Let's Encrypt, ou `internal` (certificat auto-signé de test) |
| `ADMIN_PATH` | Chemin secret de la régie |
| `DEEPL_API_KEY` | Traduction automatique dans la régie (facultatif) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_ADMIN_EMAIL`, `SMTP_SENDER_NAME` | Envoi des e-mails : réinitialisation de mot de passe et transmission du formulaire de contact |
| `POSTGRES_PASSWORD`, `JWT_SECRET`, `ANON_KEY`, `SERVICE_ROLE_KEY`, `DASHBOARD_PASSWORD` | Secrets générés, ne pas modifier à la main |

Après toute modification du fichier : `sudo ./install.sh`.

## 6. Base de données

Principales tables : `actualite`, `hero_galerie`, `media`, `album`, `projet`, `service`, `direction`,
`direction_generale`, `zone`, `avis_marche`, `publication`, `identite`, `site_settings`, `page_text`,
`page_legale`, `mission`, `valeur`, `faq`, `chiffres_cles`, `message_contact`, `assistant_reponse`,
`assistant_evenement`, `visite_jour`, `profiles`.

- Les migrations (`db/migrations/NNNN_*.sql`) sont appliquées par `install.sh` (étape 4/7), une seule fois
  chacune. Elles ne remplacent jamais une donnée saisie en régie.
- Les contenus supprimés passent par une corbeille (colonne `deleted_at`) avant suppression définitive.

## 7. Sécurité

- Seuls les ports 80 et 443 sont ouverts ; la base et la passerelle API ne sont pas exposées.
- HTTPS obligatoire, en-têtes de sécurité et politique de contenu (CSP) appliqués par l'application.
- Régie servie sous un chemin secret ; l'adresse `/admin` répond 404.
- Droits appliqués dans la base (Row Level Security) : lecture publique des seuls contenus publiés ;
  écriture réservée aux comptes de la régie selon leur rôle (éditeur, administrateur, super-administrateur).
- Double authentification disponible pour chaque compte (recommandée pour les administrateurs).
- Formulaire de contact : champ anti-robot, limite de 5 messages par heure et par adresse IP.
- Statistiques de visite sans cookie ; aucune adresse IP n'est conservée.
- Le fichier `.env` (droits 600) contient tous les secrets : en conserver une copie hors du serveur.

## 8. Exploitation

Les commandes courantes (état, journaux, redémarrage), la sauvegarde, la restauration, la mise à jour
et le dépannage sont décrits dans [INSTALL.md](../souverain/INSTALL.md), sections 10 et 11.

Recommandations :
- Planifier la sauvegarde quotidienne (base, fichiers, `.env`) et la copier hors du serveur.
- Tester une restauration au moins une fois par trimestre.
- Appliquer les mises à jour de sécurité d'Ubuntu (`unattended-upgrades`).
- Surveiller l'espace disque (`df -h`) : les médias s'accumulent dans `volumes/storage`.

## 9. Développement

```bash
npm ci
npm run dev       # serveur local (variables dans .env.local)
npm test          # tests unitaires
npm run build     # build de production
npm run test:e2e  # tests navigateur (serveur local requis)
```

Toute évolution du schéma se fait par une nouvelle migration numérotée dans `db/migrations/`,
idempotente et sans écrasement des données existantes.
