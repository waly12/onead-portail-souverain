# Portail ONEAD — Procédure d'installation souveraine

Ce document décrit l'installation complète du portail ONEAD (site public + régie d'administration)
sur une machine virtuelle de l'ONEAD, **sans aucune dépendance à un service cloud externe**.
L'installation est automatisée par un script ; l'administrateur renseigne un seul fichier de paramètres.

---

## 1. Ce qui est installé

```
Internet ──► :443 Caddy (HTTPS automatique)
                 ├─ /auth/v1  /rest/v1  /storage/v1 ──► Kong (passerelle API, non exposée)
                 │                                         ├─ Auth      (comptes, double authentification)
                 │                                         ├─ REST      (accès aux données)
                 │                                         └─ Storage   (fichiers / médias)
                 │                                                └─► PostgreSQL (non exposé)
                 └─ tout le reste ──────────────────────► Portail (Next.js)
```

- 8 conteneurs Docker, redémarrage automatique après un reboot de la VM.
- Seuls les ports **80** et **443** sont ouverts sur Internet. La base de données et la passerelle API
  ne sont jamais exposées.
- Toutes les données (base + fichiers) restent sur la VM, dans `souverain/volumes/`.

## 2. Prérequis de la VM

| Élément | Valeur |
|---|---|
| Système | Ubuntu Server **24.04** LTS (ou 22.04), installation minimale |
| Processeur / mémoire | 2 vCPU minimum · **8 Go RAM recommandés** (4 Go minimum, avec swap — voir §10) |
| Disque | 40 Go minimum |
| Accès | SSH avec un compte `root` ou `sudo` |
| Réseau sortant | Internet : `github.com`, `get.docker.com`, `download.docker.com`, Docker Hub, Let's Encrypt |
| Réseau entrant | ports **22** (administration), **80** et **443** (site) |
| DNS | Le domaine du portail (ex. `onead.dj`) doit pointer (enregistrement **A**) sur l'IP publique de la VM pour obtenir le certificat HTTPS. Supprimer tout enregistrement **AAAA** qui ne pointe pas sur cette VM. |

## 3. Récupérer le livrable

```bash
sudo apt-get update && sudo apt-get install -y git
sudo git clone -b <VERSION> https://github.com/waly12/onead-portail-souverain.git /opt/onead-portail
cd /opt/onead-portail/souverain
```

`<VERSION>` = l'étiquette de la version livrée (ex. `v1.0.0`).
C'est la même base de code que le portail en ligne : une version livrée est figée et identifiable.

## 4. Premier lancement : génération de la configuration

```bash
sudo ./install.sh
```

Ce premier lancement installe Docker, crée le fichier **`souverain/.env`**, y génère tous les secrets
(mots de passe, clés de signature), **puis s'arrête** pour que vous le complétiez.

## 5. Renseigner les paramètres

```bash
sudo nano .env
```

Seule la section **« À RENSEIGNER »** est à compléter. Ne modifiez pas les autres sections.

| Paramètre | Valeur attendue |
|---|---|
| `DOMAIN` | Domaine du portail, sans `https://` — ex. `onead.dj` |
| `WWW_REDIRECT` | `yes` si `www.<domaine>` pointe aussi sur la VM (redirection vers le domaine principal), sinon `no` |
| `CADDY_TLS` | **Une adresse e-mail** (ex. `dsi@onead.dj`) → certificat Let's Encrypt officiel ; le DNS doit déjà pointer sur la VM. **`internal`** → certificat auto-signé, pour tester **avant** la bascule DNS (voir §8). |
| `ADMIN_PATH` | Adresse secrète de la régie, à choisir (lettres, chiffres, tirets ; difficile à deviner) : `https://<domaine>/<ADMIN_PATH>` |
| `DEEPL_API_KEY` | Clé DeepL pour la traduction automatique dans la régie (facultatif) |
| `SMTP_*` | Serveur d'envoi des e-mails de réinitialisation de mot de passe. Google Workspace : `smtp.gmail.com`, port `587`, utilisateur = une adresse `@onead.dj`, mot de passe = **mot de passe d'application** de ce compte. |

> 🔒 Le fichier `.env` contient les secrets de la plateforme. Il est réservé à l'administrateur (droits 600).
> **Conservez-en une copie sécurisée hors de la VM** : sans lui, une restauration est impossible.

## 6. Second lancement : installation

```bash
sudo ./install.sh
```

Durée : 10 à 15 minutes (la construction de l'image du portail est l'étape la plus longue).

> ⏳ Pendant l'étape **5/7**, l'écran peut rester **sans nouvel affichage pendant 5 à 10 minutes**
> (compilation du portail). C'est normal : ne pas interrompre. Pour suivre l'activité depuis un
> second terminal : `top` (processus `node` actif).
Le script affiche 7 étapes et se termine par des contrôles automatiques :

```
✔ API REST (Kong → PostgREST) : 200
✔ Portail https://<domaine>/fr : 200
✔ Auth via HTTPS : 200
✅ Installation terminée
```

À ce stade, le portail fonctionne avec une **base vide** (contenus par défaut). L'étape suivante y charge
les données réelles.

## 7. Chargement des données réelles

Un fichier **`.env.migration`**, remis avec la livraison, contient l'accès à l'ancienne base. Le script ne fait que la **lire**, sans jamais la modifier. Le déposer
dans `/opt/onead-portail/souverain/`, puis :

```bash
sudo ./migrate-from-cloud.sh
# répondre « oui » à la confirmation
```

Le script copie les contenus, les comptes utilisateurs (mots de passe et double authentification
conservés) et tous les fichiers médias, puis adapte les adresses des médias au nouveau domaine.
Il est **rejouable** : chaque exécution remplace intégralement les données de la VM.

Ne conserver ensuite que les comptes de l'ONEAD (les contenus sont conservés, seul l'auteur est effacé) :

```bash
docker exec onead-db psql -U postgres -d postgres -c "delete from auth.users where email not like '%@onead.dj';"
```

Une fois la migration validée, **supprimer** le fichier d'accès :

```bash
sudo shred -u .env.migration
```

> ⚠️ Si `DOMAIN` est modifié **après** la migration : relancer `./install.sh`, **puis**
> `./migrate-from-cloud.sh` (les adresses des médias dépendent du domaine).

## 8. Mise en service sur le domaine définitif (jour J)

Ordre à respecter :

1. **Installation et test avant bascule** — `DOMAIN=onead.dj`, `CADDY_TLS=internal`, `./install.sh`.
   Pour tester depuis un poste, ajouter dans son fichier *hosts* la ligne `<IP de la VM>  onead.dj`
   (Windows : `C:\Windows\System32\drivers\etc\hosts`) et accepter l'avertissement de certificat.
2. **Gel de la régie** — plus aucune modification de contenu sur l'ancien portail à partir de ce moment
   (toute modification ultérieure serait perdue).
3. **Migration** — `./migrate-from-cloud.sh` (§7).
4. **Bascule DNS** — `onead.dj` et `www.onead.dj` → **A** = IP de la VM ; supprimer les **AAAA** obsolètes.
5. **Certificat officiel** — dans `.env` : `CADDY_TLS=<e-mail>`, `WWW_REDIRECT=yes`, puis `./install.sh`.
6. Retirer la ligne ajoutée au fichier *hosts* et effectuer la recette (§9).

## 9. Recette

- [ ] `https://<domaine>` s'ouvre avec un cadenas valide, en **FR**, **EN** et **AR** (sens de lecture droite → gauche).
- [ ] Les images et documents (actualités, médias, appels d'offres) s'affichent et se téléchargent.
- [ ] Connexion à la régie `https://<domaine>/<ADMIN_PATH>` avec un compte existant + code de double authentification.
- [ ] Modification d'un contenu en régie → visible immédiatement sur le site public.
- [ ] Envoi d'une image en régie → affichée sur le site.
- [ ] « Mot de passe oublié » → l'e-mail de réinitialisation est reçu (valide le SMTP).

## 10. Exploitation courante

Toutes les commandes se lancent depuis `/opt/onead-portail/souverain`.

```bash
DC="docker compose --env-file .env --profile portail"

$DC ps                         # état des services
$DC logs -f --tail 100 portail # journaux (portail | auth | caddy | db | storage | api-gw)
$DC restart portail            # redémarrer un service
$DC down                       # arrêter (les données sont conservées)
$DC up -d                      # redémarrer l'ensemble
```

**Sauvegarde** (à planifier quotidiennement, et à copier hors de la VM) :

```bash
D=$(date +%F)
docker exec onead-db pg_dump -U supabase_admin -d postgres -Fc > /root/onead-db-$D.dump
tar czf /root/onead-media-$D.tgz -C /opt/onead-portail/souverain volumes/storage
cp .env /root/onead-env-$D.bak && chmod 600 /root/onead-env-$D.bak
```

**Mise à jour** du portail (nouvelle version, étiquette `<NOUVELLE_VERSION>`) :

```bash
# 1) faire d'abord une sauvegarde (ci-dessus)
cd /opt/onead-portail
sudo git fetch --tags
sudo git checkout <NOUVELLE_VERSION>
cd souverain && sudo ./install.sh
```

L'étape **4/7** applique uniquement les évolutions de base de données apportées par la nouvelle
version (« Aucune nouvelle migration — schéma à jour » s'il n'y en a pas). Les données sont conservées.
Retour arrière : `git checkout <ANCIENNE_VERSION>` puis restauration de la sauvegarde (ci-dessous).

**Restauration** d'une sauvegarde (date `AAAA-MM-JJ`) :

```bash
cd /opt/onead-portail/souverain
D=AAAA-MM-JJ
DC="docker compose --env-file .env --profile portail"
# (nouvelle VM uniquement : cp /root/onead-env-$D.bak .env  puis  sudo ./install.sh)
$DC stop portail storage auth rest
docker exec -i onead-db pg_restore -U supabase_admin -d postgres --clean --if-exists --no-owner < /root/onead-db-$D.dump
rm -rf volumes/storage/* && tar xzf /root/onead-media-$D.tgz -C /opt/onead-portail/souverain
$DC up -d
docker exec onead-db psql -U postgres -d postgres -c "notify pgrst, 'reload schema';"
```

Recontrôler ensuite le site et la régie (§9).

**VM à 4 Go de RAM** : ajouter un swap avant l'installation.

```bash
sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 11. Dépannage

| Symptôme | Cause probable · action |
|---|---|
| `install.sh` : « non healthy » | `docker logs <conteneur>` ; mémoire insuffisante → ajouter du swap (§10) |
| Le site n'est pas en HTTPS / erreur de certificat | DNS pas encore propagé vers la VM, ou port 80 fermé. Vérifier `dig +short <domaine>` puis `docker logs onead-caddy`. En attendant : `CADDY_TLS=internal`. |
| Le site s'affiche mais sans contenu réel | Migration non lancée (§7) |
| Images absentes après changement de domaine | Relancer `./migrate-from-cloud.sh` (§7) |
| E-mail de réinitialisation non reçu | Paramètres `SMTP_*` ; `docker logs onead-auth` ; puis `./install.sh` après correction |
| Construction de l'image interrompue | Mémoire insuffisante (swap) ou accès Internet ; relancer `./install.sh` |
| Téléchargement des images figé (étape 3/7 sans progression) | Interrompre (Ctrl+C), puis `sudo systemctl restart docker` et relancer `./install.sh` |
