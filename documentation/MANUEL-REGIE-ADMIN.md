# Manuel de la régie ONEAD — Administrateur et Éditeur

> Pour : tout compte **Administrateur** ou **Éditeur** de la régie.
> La régie est l'espace privé qui gère le contenu du site public **onead.dj**.
> Vos changements apparaissent sur le site en **moins d'une minute**.

---

## 1. Se connecter

1. Ouvrez l'**adresse secrète de la régie**, choisie à l'installation (paramètre ADMIN_PATH) et communiquée par votre Super-administrateur. Ne la diffusez pas.
2. Saisissez votre **e-mail professionnel** et votre **mot de passe**, puis **Se connecter**.
3. **Première connexion** : saisissez le mot de passe temporaire reçu, puis choisissez votre mot de passe. Vous ne pouvez pas continuer sans le faire.
4. Si la double authentification est active, saisissez le **code à 6 chiffres** de votre application d'authentification, puis **Valider**.

**Règles du mot de passe** : 10 à 12 caractères, au moins 1 majuscule, 1 chiffre et 1 caractère spécial parmi `! ? @ # $ % & * ( ) - _ + = . ,`. Espaces, guillemets, chevrons et barres sont refusés.

**Mot de passe oublié** : lien **« Mot de passe oublié ? »** sous le formulaire. Saisissez votre e-mail professionnel. Vous recevez un lien pour choisir un nouveau mot de passe. Ce lien expire après **1 heure**. Pensez à regarder dans les courriers indésirables.

**Déconnexion automatique** : après **30 minutes sans activité**, la régie vous déconnecte. Enregistrez votre travail avant de vous absenter.

---

## 2. Sécuriser son compte

Les boutons sont en haut à droite de l'écran.

| Action | Comment faire |
|---|---|
| **Activer la double authentification** | Bouton bouclier **« Sécuriser mon compte »** → **Activer la double authentification** → scannez le QR code avec une application d'authentification (Google Authenticator, Microsoft Authenticator, Authy…) → saisissez le code à 6 chiffres → **Confirmer l'activation**. Le code sera demandé à chaque connexion. |
| **Voir ou désactiver la double authentification** | Le bouton affiche **« 2FA active »**. Cliquez dessus → **Désactiver** (déconseillé). |
| **Changer son mot de passe** | Icône **clé** → mot de passe actuel, puis le nouveau deux fois → **Mettre à jour**. |
| **Se déconnecter** | Icône **porte** (à droite). |

---

## 3. Les rôles

| Rôle | Contenu courant (actualités, médias, FAQ…) | Rubriques institutionnelles et Réglages | Comptes |
|---|---|---|---|
| **Éditeur** | Crée ; modifie et supprime **uniquement ses propres** contenus | Lecture seule | Aucun accès |
| **Administrateur** | Tout | Tout | Consulte la liste des agents (lecture seule) |
| **Super-administrateur** | Tout | Tout | Crée et gère les comptes |

- Les **rubriques institutionnelles** sont : Projets, Avis de marché, Gouvernance, Pages légales, Missions, Valeurs, Zones & agences, Services, et tout le groupe **Réglages**. Un éditeur y voit le bandeau **« Lecture seule »**.
- Un éditeur voit les contenus des autres avec la pastille **« Lecture seule »**. Il ne peut pas les changer.
- Les **Messages reçus** viennent du site : un éditeur peut les lire, seul un administrateur peut les traiter.
- Ces règles sont aussi appliquées par le serveur, pas seulement par l'écran.

---

## 4. Se repérer

**Menu de gauche** (de haut en bas) :
- **Tableau de bord** : nombre de contenus, nombre de rubriques, contenus en corbeille, actions rapides (**Nouvelle actualité**, **Publier une alerte**, **Nouvel avis de marché**), et une tuile par rubrique.
- **Guide utilisateurs** : réponses « Comment faire… ? » avec recherche. Il peut être imprimé ou téléchargé.
- **Statistiques de visite** et **Assistant NEA — Questions** (voir section 7).
- Les rubriques, par groupe : **Communication**, **Institutionnel**, **Réseau**, **Civique**, **Réglages**.
- **Administration → Agents** : visible des administrateurs seulement.

Un **cadenas** à côté d'une rubrique signale une **fiche unique** (un réglage) : on la modifie, on ne crée et ne supprime rien.

En haut à droite : votre nom (**Mon profil**), la sécurité, le mot de passe, la déconnexion.

---

## 5. Principes valables partout

1. **Consulter puis Modifier.** Un contenu existant s'ouvre en **consultation** (champs grisés). Cliquez **Modifier** pour déverrouiller, changez, puis **Enregistrer**. **Annuler** remet les valeurs d'avant. Un nouveau contenu s'ouvre directement en saisie.
2. **Champs obligatoires** : marqués d'un astérisque rouge. Le français suffit.
3. **Publication** : dans les rubriques qui ont un champ **Publication**, un contenu est **Brouillon**, **Publié** ou **Archivé**. **Seul « Publié » apparaît sur le site.** « Archivé » n'est proposé que pour un contenu déjà publié. Les rubriques sans ce champ (Projets, Services, Bons gestes…) sont visibles dès l'enregistrement.
4. **Trois langues (FR · EN · AR).** Écrivez en **français** : c'est la source. Le bouton **« Traduire (DeepL) »** remplit l'anglais et l'arabe. À l'enregistrement, une langue **laissée vide** est traduite automatiquement. Les traductions restent modifiables à la main. L'arabe s'écrit et s'affiche **de droite à gauche**.
   Attention : si vous changez le français **après** traduction, cliquez à nouveau **« Traduire »**. Sinon l'anglais et l'arabe gardent l'ancien texte.
5. **Fichiers** : bouton **Parcourir**. Images PNG, JPG, WebP, GIF, SVG ou PDF, **10 Mo maximum** par fichier. **Retirer** enlève le fichier du champ (définitif après enregistrement).
6. **Aperçu** : bouton **Aperçu** en bas d'un formulaire. Il montre un rendu approximatif, en français, avant publication.
7. **Corbeille** : l'icône **poubelle** envoie l'élément à la **corbeille**. Onglet **Corbeille** → **Restaurer** pour le récupérer, ou poubelle → **Supprimer définitivement** (irréversible). Un éditeur ne voit dans la corbeille que ses propres contenus.
8. **Ordre** : dans une liste, les flèches **↑ ↓** changent l'ordre d'affichage sur le site. Elles apparaissent dans l'onglet **Actifs**, sans recherche ni filtre.
9. **Éditeur de texte** : gras, italique, souligné, titres, listes, citation, lien, image dans le texte, annuler et rétablir.

---

## 6. Les rubriques

### Communication
| Rubrique | Ce qu'elle gère sur le site |
|---|---|
| **Actualités & alertes** | Articles, communiqués, événements et alertes réseau (coupure, maintenance, alerte). Champs : type, zone, date, criticité, **fin de validité** (le bandeau d'alerte disparaît seul à cette date), contenu, image. |
| **Galerie à la une** | Le carrousel photos en haut de l'accueil. Une photo principale, jusqu'à 2 photos en plus, un badge, et un article à ouvrir au clic. La une la plus récente passe en tête. |
| **Médiathèque** | Photos, PDF et vidéos YouTube de la page Médias. **« Importer plusieurs »** crée un média par fichier. |
| **Albums (galeries)** | Dossiers d'événement (ex. « Forum 2026 ») qui regroupent photos et vidéos. L'adresse de l'album est créée à partir du titre. |
| **Messages reçus** | Les messages envoyés par le formulaire de la page Contact. Suivi : **Nouveau**, **Traité**, **Archivé**. Le message lui-même n'est pas modifiable. |

### Institutionnel
| Rubrique | Ce qu'elle gère sur le site |
|---|---|
| **Projets** | Page Projets : titre, description, visuel, financement, période, statut, zone. **Projet phare** le met en avant. |
| **Avis de marché** | Page Marchés publics : objet, référence, type, financement, dates, statut (**Ouvert**, **Clos**, **Attribué**), **dossier à télécharger**, pièces à fournir. Chaque avis a sa fiche. |
| **Gouvernance** | Organigramme de la page Gouvernance. Chaque entrée a un sigle, un **type** (**Direction** ou **Service rattaché à la Direction Générale**, affiché à part sous le Directeur Général), un responsable, une photo, un rôle et ses **services, un par ligne**. |
| **Pages légales** | Mentions légales et autres pages légales. **Page visible sur le site** décoché : la page et son lien en pied de page disparaissent. Pas de création ni de suppression. |
| **Missions (À propos)** / **Valeurs (À propos)** | Les cartes de la page À propos : titre, description, icône. |

### Réseau
| Rubrique | Ce qu'elle gère sur le site |
|---|---|
| **Zones & agences** | Zones, agences, nombre d'abonnés et statut réseau (Nominal, Perturbation, Coupure), repris par la page Info-Réseau. **Latitude** et **longitude** placent l'agence sur la **carte de la page Contact**. Sans coordonnées, pas de carte pour cette agence. |

### Civique
| Rubrique | Ce qu'elle gère sur le site |
|---|---|
| **Bons gestes** | Conseils d'économie d'eau : titre, description, économie (ex. 12 L/min), icône. |
| **Services** | Cartes de la page Services. |
| **Foire aux questions** | Questions et réponses de la page FAQ. |
| **Assistant NEA — Réponses** | Les réponses de l'assistant NEA du site : question type, catégorie, mots-clés, réponse, bouton facultatif, bouton rapide. Une réponse en **Brouillon** n'est jamais utilisée. |
| **Publications** | Rapports et documents : thème, année, PDF ou lien. |

### Réglages (fiches uniques)
| Rubrique | Ce qu'elle gère sur le site |
|---|---|
| **Libellés & titres** | Titres de sections et libellés du site : accueil (dont les tuiles), À propos, menu, et page **Marchés publics** (textes « Cadre & transparence » et étapes « Comment participer »). Langue laissée vide = texte par défaut conservé. |
| **Identité ONEAD** | Nom complet, sigle et plan stratégique (FR/EN/AR) ; statut juridique, texte de création, organisation ; historique et présentation de l'accueil ; siège, téléphones (séparés par `;`), téléphone de communication, **téléphone d'urgence**, e-mail, site, application mobile ; **texte du pied de page** ; **horaires d'ouverture**, une ligne par créneau ; **e-mail de réception du formulaire de contact** ; liens **Facebook, X, YouTube, LinkedIn** (lien vide = icône masquée dans le pied de page). |
| **Direction Générale** | Nom et titre du Directeur Général (repris dans le pied de page, sur l'accueil, la Gouvernance et À propos), photo, **tutelle** (Gouvernance, À propos, pied de page), message du Directeur Général (À propos). |
| **Chiffres clés (patrimoine)** | Stations, réservoirs, châteaux d'eau, km de réseau, production, dessalement, épuration. |
| **Réglages du site** | Titre et description pour les moteurs de recherche, abonnés actifs, bandeau « Météo de la Ressource », recherche « Y a-t-il des travaux dans ma rue ? », compteur de visiteurs en pied de page et son seuil, e-mail et liens de la page Marchés publics. |
| **Assistant NEA — Réglages** | Affichage de NEA sur le site, nom, ligne sous le nom, message d'accueil, message quand NEA ne sait pas répondre, texte du champ de saisie. |
| **Espace Client & raccourcis** | Texte et **adresse du bouton Espace Client** (tous les boutons du site, ouverts dans un nouvel onglet ; adresse vide = boutons masqués). Barre de raccourcis de l'accueil : titre et 3 raccourcis. |

Dans les textes de NEA, les repères `{telephone}`, `{email}` et `{siege}` sont remplacés par les valeurs de la fiche Identité.

---

## 7. Statistiques et questions posées à NEA

- **Statistiques de visite** : choisissez **7, 30 ou 90 jours**. Vous voyez les visiteurs, les pages vues, une courbe par jour, les pages les plus vues, la provenance, les langues et les appareils. Le comptage se fait sans cookie ni donnée personnelle. Les visites de la régie ne sont pas comptées.
- **Assistant NEA — Questions** : nombre de questions, part de réponses trouvées, avis « Utile / Pas utile ».
  - **Questions sans réponse** : **Créer une réponse** (la question est pré-remplie) ou ajoutez des mots-clés à une réponse existante. Puis **Traitée** pour la retirer de la liste.
  - **Réponses les plus données** : cliquez une réponse pour l'ouvrir. Retravaillez celles qui ont plus de « Pas utile » que de « Utile ».
  - Aucun visiteur n'est identifié. Les numéros saisis dans les questions sont masqués. Le détail est conservé 90 jours.

---

## 8. Tâches courantes, pas à pas

**Publier une actualité**
1. **Actualités & alertes → Nouveau · Actualité**.
2. Titre et contenu en français, type, zone, date, image si besoin.
3. Publication = **Publié** → **Enregistrer**.

**Publier une alerte réseau**
1. Tableau de bord → **Publier une alerte**. Le type ne propose que Coupure, Maintenance, Alerte.
2. Zone, **criticité**, message. Au besoin une **fin de validité** pour que le bandeau expire seul.
3. Publication = **Publié** → **Enregistrer**.

**Créer un album et y verser des photos**
1. **Albums (galeries) → Nouveau** : titre (ex. « Forum 2026 »), date, couverture, Publication = **Publié** → **Enregistrer**.
2. **Médiathèque → Importer plusieurs** → choisissez l'album → **Choisir les fichiers** → sélectionnez toutes les photos. Un média est créé par fichier. Le nom du fichier devient le titre.
3. Vidéo : **Médiathèque → Nouveau**, type **Vidéo (YouTube)**, collez le lien YouTube, choisissez l'album.

**Publier un avis de marché avec son dossier**
1. **Avis de marché → Nouveau** : objet, référence, type, financement, date de publication, **date limite**, statut **Ouvert**.
2. **Dossier → Ajouter des documents** : sélectionnez les PDF, puis donnez un nom clair à chacun.
3. Pièces à fournir si besoin → **Enregistrer**. La fiche de l'avis propose le téléchargement.
4. À la clôture : ouvrez l'avis → **Modifier** → statut **Clos** ou **Attribué** → **Enregistrer**.

**Modifier l'organigramme**
1. **Gouvernance** → ouvrez une direction → **Modifier**.
2. Type, responsable, photo, rôle. Dans **Services (organigramme)**, un service par ligne.
3. **Enregistrer**. Pour changer l'ordre des directions, utilisez les flèches de la liste.

**Changer les horaires d'ouverture**
**Réglages → Identité ONEAD → Modifier** → champ **Horaires d'ouverture**, une ligne par créneau (ex. « Dim — Jeu : 7h30 — 14h30 ») → **Enregistrer**. La carte « Horaires » de la page Contact est mise à jour.

**Changer les réseaux sociaux**
**Réglages → Identité ONEAD → Modifier** → liens Facebook, LinkedIn, X, YouTube, adresse complète en `https://…` → **Enregistrer**. Videz un lien pour masquer son icône.

**Lire et traiter un message reçu**
1. **Communication → Messages reçus**. Les nouveaux portent le statut **Nouveau**.
2. Ouvrez le message : nom, e-mail, téléphone, sujet, message, langue du site, et **Transmis par e-mail** (Oui, Non, Échec de l'envoi).
3. Répondez à la personne par vos moyens habituels.
4. **Modifier** → Suivi = **Traité**, ajoutez une **note interne** (visible seulement dans la régie) → **Enregistrer**.
5. Les messages sont aussi envoyés à l'**e-mail de réception** réglé dans **Identité ONEAD** (vide = l'e-mail général de la fiche).

**Changer l'adresse de l'espace client**
**Réglages → Espace Client & raccourcis → Modifier** → **Bouton « Espace Client » — adresse du lien** (en `https://…`) → **Enregistrer**. Tous les boutons Espace Client du site pointent vers la nouvelle adresse.

**Changer un titre de section ou un libellé**
**Réglages → Libellés & titres** → recherchez l'entrée (ex. « Accueil — … », « Marchés publics — … ») → **Modifier** → texte en français (et anglais, arabe si besoin) → **Enregistrer**.

**Changer les coordonnées de l'ONEAD**
**Réglages → Identité ONEAD → Modifier** → e-mail, téléphones (séparés par `;`), siège, téléphone d'urgence → **Enregistrer**. Page Contact, pied de page et accueil sont mis à jour.

---

## 9. Mon profil

Cliquez votre nom en haut à droite. **Modifier** → nom, fonction, téléphones, e-mail personnel, bio, photo → **Enregistrer**. L'e-mail professionnel n'est pas modifiable : il sert à la connexion.

---

## 10. Bonnes pratiques

- ✅ Travaillez en **Brouillon**, vérifiez avec **Aperçu**, puis passez en **Publié**.
- ✅ Après une correction du français, cliquez à nouveau **« Traduire »**, puis relisez l'anglais et l'arabe.
- ✅ Vérifiez le rendu en **arabe** sur le site (changement de langue en haut de page).
- ✅ Nommez clairement vos fichiers avant de les envoyer.
- ✅ Activez la **double authentification**.
- ❌ Ne supprimez définitivement que si vous êtes sûr. La corbeille suffit le plus souvent.
- ❌ Ne partagez jamais votre mot de passe. Un compte = une personne.
- Un doute, un besoin de compte, un problème : contactez votre **Super-administrateur**.
