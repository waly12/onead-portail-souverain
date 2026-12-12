"use client";
// Guide de la régie : questions « Comment faire… ? » avec recherche. Pour l'enrichir, ajouter une entrée à GUIDE.
import { useMemo, useState } from "react";
import type { Session } from "@/admin/types";
import { Icon } from "./icons";

type Item = { q: string; kw: string; steps: string[] };
type Group = { group: string; icon: string; superOnly?: boolean; items: Item[] };

const GUIDE: Group[] = [
  {
    group: "Démarrer", icon: "KeyRound",
    items: [
      { q: "Se connecter à la régie", kw: "connexion login mot de passe oublié reinitialiser adresse url acceder",
        steps: [
          "Ouvrez l'**adresse de la régie** qui vous a été communiquée (elle n'est pas publique).",
          "Saisissez votre **e-mail professionnel** et votre **mot de passe**.",
          "À la 1ʳᵉ connexion, un **changement de mot de passe** peut vous être demandé.",
          "Mot de passe oublié ? Lien **« Réinitialiser »** sous le formulaire (lien envoyé par e-mail).",
        ] },
      { q: "Comprendre mes droits (mon rôle)", kw: "role editeur administrateur super-admin droits permissions rbac acces institutionnel lecture seule",
        steps: [
          "**Éditeur** : crée et modifie **son** contenu ; le reste est en **lecture seule** (y compris l'institutionnel).",
          "**Administrateur** : gère **tout le contenu** du site, institutionnel inclus.",
          "**Super-administrateur** : comme l'administrateur, **plus** la gestion des comptes.",
          "Chaque rôle ne voit que les actions qui lui sont permises — rien d'autre n'est accessible.",
        ] },
      { q: "Les règles de base (statut, langues, fichiers, publication)", kw: "brouillon publie publié archive langue français arabe anglais traduction deepl fichier pdf photo 10 mo propagation apercu enregistrer",
        steps: [
          "**Statut** : Brouillon · Publié · Archivé — **seul « Publié »** apparaît sur le site.",
          "**Langues** : écrivez en **français**, puis le bouton **« Traduire »** remplit l'**arabe** et l'**anglais**, modifiables ensuite. Une langue laissée vide affiche le texte français.",
          "**Fichiers** : images ou PDF, **10 Mo max** par fichier.",
          "**Aperçu** possible avant publication ; vos changements se voient sur le site en **moins d'une minute**.",
        ] },
      { q: "Se repérer dans la régie", kw: "menu navigation rubriques tableau de bord sections gauche organisation cadenas",
        steps: [
          "**Menu de gauche** : le **Tableau de bord**, ce **Guide**, les **Statistiques de visite**, les **Questions posées à NEA**, puis les rubriques par thème (Communication, Institutionnel, Civique, Réseau, Réglages).",
          "Les rubriques marquées d'un **cadenas** sont des **réglages** : une seule fiche à modifier, sans création ni suppression.",
          "En haut à droite : votre **profil**, la **sécurité** et la **déconnexion**.",
        ] },
      { q: "Créer, consulter, modifier, supprimer un contenu", kw: "crud creer consulter modifier supprimer nouveau editer bouton cycle vie contenu enregistrer liste",
        steps: [
          "**Créer** : dans une rubrique, bouton **« Nouveau · … »** en haut à droite.",
          "**Consulter** : cliquez sur un élément de la liste — il s'ouvre en **lecture seule**.",
          "**Modifier** : bouton **Modifier** pour déverrouiller, changez, puis **Enregistrer**.",
          "**Supprimer** : icône **poubelle** → corbeille (récupérable) → définitif en 2ᵉ confirmation.",
        ] },
    ],
  },
  {
    group: "Sécurité & accès", icon: "ShieldCheck",
    items: [
      { q: "Activer la double authentification (2FA)", kw: "2fa mfa double authentification securite totp code qr application bouclier securiser",
        steps: [
          "En haut à droite, bouton **bouclier « Sécuriser mon compte »**.",
          "Scannez le **QR code** avec une application d'authentification (Google Authenticator, Authy…).",
          "Saisissez le **code à 6 chiffres** pour confirmer.",
          "À chaque connexion, ce code sera désormais demandé **en plus** du mot de passe.",
        ] },
      { q: "Changer mon mot de passe", kw: "mot de passe changer modifier cle securite",
        steps: [
          "En haut à droite, icône **clé**.",
          "Saisissez le **nouveau mot de passe** et confirmez.",
          "Choisissez un mot de passe **long et unique**.",
        ] },
      { q: "Pourquoi l'accès est protégé", kw: "securite adresse secrete url privee acces protege role",
        steps: [
          "La régie s'ouvre par une **adresse dédiée, non publiée** — ne la diffusez pas.",
          "Chaque compte a un **rôle** qui limite ses actions (voir « Comprendre mes droits »).",
          "La **2FA** et le **changement de mot de passe** renforcent encore l'accès.",
        ] },
    ],
  },
  {
    group: "Écrire & mettre en forme", icon: "Pencil",
    items: [
      { q: "Utiliser l'éditeur de texte", kw: "editeur texte riche gras italique titre liste lien citation mise en forme annuler",
        steps: [
          "Barre d'outils : **gras**, italique, souligné, **titres**, **listes** (à puces / numérotées), citation.",
          "**Lien** : sélectionnez un mot → bouton **lien** → collez l'adresse (page du site ou PDF).",
          "**Annuler / Rétablir** disponibles à tout moment.",
        ] },
      { q: "Insérer une image dans un texte", kw: "image photo inserer editeur illustration contenu",
        steps: [
          "Dans l'éditeur, bouton **image**.",
          "Uploadez le visuel (**10 Mo max**) ou collez son adresse.",
          "L'image s'insère directement dans le fil du texte.",
        ] },
      { q: "Écrire en arabe (de droite à gauche)", kw: "arabe rtl droite gauche langue traduction anglais français",
        steps: [
          "Rédigez d'abord en **français**, puis **« Traduire »** remplit l'arabe et l'anglais.",
          "Le champ **arabe** s'affiche naturellement **de droite à gauche**.",
          "Vous pouvez **corriger** chaque langue à la main après traduction.",
        ] },
    ],
  },
  {
    group: "Actualités & alertes", icon: "Newspaper",
    items: [
      { q: "Publier une actualité", kw: "actualite article news communique visite inauguration forum publier nouveau type zone date image",
        steps: [
          "**Actualités & alertes → Nouveau**.",
          "**Titre** + **Contenu** (en français), choisissez le **Type** et la **Zone**.",
          "Ajoutez une **image** si besoin.",
          "Statut = **Publié** → **Enregistrer**.",
        ] },
      { q: "Publier une alerte (coupure, maintenance)", kw: "alerte coupure maintenance reseau urgence bandeau info criticite fin validite",
        steps: [
          "Tableau de bord → **Publier une alerte** (type limité aux alertes réseau).",
          "Renseignez la **zone**, la **criticité** et le **message**.",
          "Au besoin, une **fin de validité** fait expirer le bandeau automatiquement.",
          "**Publier**.",
        ] },
    ],
  },
  {
    group: "La une (page d'accueil)", icon: "Image",
    items: [
      { q: "Mettre une actualité à la une (carrousel d'accueil)", kw: "une carrousel accueil hero photo galerie vedette visuel mettre en avant badge",
        steps: [
          "**Galerie à la une → Nouveau**.",
          "**Photo principale** + **titre** (en français).",
          "Choisissez un **badge** si besoin — il est traduit automatiquement.",
          "Statut = **Publié** → **Enregistrer**.",
          "La une **la plus récente** passe automatiquement **en tête** du carrousel et y reste un peu plus longtemps.",
        ] },
      { q: "Faire pointer une une vers un article précis", kw: "rattacher lien article actualite clic cible renvoi une",
        steps: [
          "Dans la une, champ **« Rattacher à un article »**.",
          "Choisissez l'article dans la **liste déroulante**.",
          "Au clic sur la une, le visiteur **arrive directement sur cet article**.",
          "Laissé vide → le clic ouvre la **page Actualités & alertes**.",
        ] },
      { q: "Grouper plusieurs photos sous une même une", kw: "photos en plus groupe lot plusieurs visuels info propre titre par photo",
        steps: [
          "Dans la une, section **« Photos en plus »** (jusqu'à 2, soit 3 au total).",
          "Chaque photo peut recevoir une **info propre** (titre + article) via le volet déroulant.",
          "Laissée vide, la photo **reprend le titre et le rattachement** de la une principale.",
        ] },
      { q: "Choisir le badge d'une une", kw: "badge categorie etiquette visite evenement projet alerte vignette",
        steps: [
          "Dans la une, champ **« Catégorie (badge) »** → liste déroulante.",
          "Le badge choisi est **traduit automatiquement** (FR/AR/EN) sur la slide.",
          "Vide = **aucun badge**.",
        ] },
    ],
  },
  {
    group: "Médiathèque & albums", icon: "Image",
    items: [
      { q: "Créer un album d'événement", kw: "album galerie dossier evenement forum photos videos couverture adresse",
        steps: [
          "**Albums (galeries) → Nouveau**.",
          "Titre (ex. « Forum 2026 ») et **couverture**. L'adresse de l'album est créée automatiquement à partir du titre.",
          "Statut = **Publié** → **Enregistrer**.",
          "L'album devient un **dossier cliquable** dans la médiathèque.",
        ] },
      { q: "Importer plusieurs photos d'un coup", kw: "import multiple dossier photos mediatheque medias verser lot",
        steps: [
          "**Médiathèque → Importer plusieurs**.",
          "Choisissez l'**album** de destination.",
          "Sélectionnez toutes les photos → **un média est créé par fichier**.",
        ] },
      { q: "Ajouter une vidéo", kw: "video youtube lien mediatheque media",
        steps: [
          "**Médiathèque → Nouveau**, Type = **Vidéo**.",
          "Collez le **lien YouTube** (ex. https://youtu.be/…).",
          "Rangez-la dans un **album** si besoin.",
        ] },
    ],
  },
  {
    group: "Marchés publics", icon: "Scale",
    items: [
      { q: "Publier un avis de marché avec son dossier", kw: "marche appel offre avis dossier cahier charges reglement pdf telechargement soumission reference date limite",
        steps: [
          "**Avis de marché → Nouveau** : objet, **référence**, type, dates, statut **Ouvert**.",
          "Dans **Dossier → Ajouter des documents** : les PDF, chacun **nommé**.",
          "**Pièces à fournir** (optionnel) → **Enregistrer**.",
          "L'avis obtient une **fiche** avec les boutons **Télécharger**.",
        ] },
      { q: "Clôturer ou attribuer un avis", kw: "cloturer attribuer statut clos ferme marche fin",
        steps: [
          "Ouvrez l'avis → champ **Statut**.",
          "Passez-le à **Clos** ou **Attribué**.",
          "**Enregistrer** — la fiche publique est mise à jour.",
        ] },
    ],
  },
  {
    group: "Pages institutionnelles", icon: "Landmark",
    items: [
      { q: "Modifier l'organigramme (gouvernance)", kw: "gouvernance organigramme direction responsable photo sigle role institutionnel",
        steps: [
          "**Gouvernance** → ouvrez une direction.",
          "Modifiez le **sigle**, le **responsable**, la **photo**, le **rôle**.",
          "**Enregistrer**.",
        ] },
      { q: "Modifier les missions et les valeurs (À propos)", kw: "mission valeur a propos about icone description institutionnel",
        steps: [
          "**Missions (À propos)** ou **Valeurs (À propos)** → ouvrez une entrée ou **Nouveau**.",
          "Titre + description + **icône**.",
          "**Enregistrer**.",
        ] },
      { q: "Mettre à jour l'historique et le mot du Directeur Général", kw: "historique recit mot discours directeur general dg a propos identite message",
        steps: [
          "**Réglages → Identité ONEAD** : champ **Historique** (récit affiché sur À propos).",
          "**Réglages → Direction Générale** : champ **Message du Directeur Général**.",
          "Laisser vide → le texte actuel est conservé. **Enregistrer**.",
        ] },
      { q: "Changer la photo, le nom ou le titre du Directeur Général", kw: "photo portrait directeur general dg nom titre initiales accueil gouvernance a propos",
        steps: [
          "**Réglages → Direction Générale** : champs **Directeur Général** et **Titre** (FR / EN / AR), et **Photo du Directeur Général**.",
          "Photo : portrait **carré** conseillé (au moins 300 × 300), affiché en rond.",
          "Visible sur l'**accueil** (bloc « À propos »), la page **Gouvernance** et la page **À propos**. Sans photo, les initiales s'affichent.",
          "**Enregistrer** : le site est à jour en moins d'une minute.",
        ] },
      { q: "Modifier le texte de présentation de l'accueil (bloc « À propos »)", kw: "accueil presentation a propos bloc texte identite reglages introduction page d'accueil epic mission",
        steps: [
          "**Réglages → Identité ONEAD** : champ **Présentation (accueil)**.",
          "Rédigez le texte du bloc **« À propos »** affiché sur la **page d'accueil** (distinct de l'Historique de la page À propos).",
          "Laisser vide → le texte par défaut est conservé. **Enregistrer**.",
        ] },
      { q: "Modifier le statut et le cadre légal (page Gouvernance)", kw: "gouvernance statut cadre legal creation loi decret organisation tutelle ministere epic",
        steps: [
          "**Réglages → Identité ONEAD** : champs **Statut juridique**, **Texte de création** et **Organisation (décret)**, en FR / EN / AR.",
          "**Réglages → Direction Générale** : champ **Tutelle**.",
          "Ces textes alimentent la page **Gouvernance** et sont repris sur **À propos** (et les **Mentions légales** pour le statut et la création).",
          "Laisser une langue vide → le texte par défaut est conservé. **Enregistrer**.",
        ] },
      { q: "Gérer les services", kw: "service prestation institutionnel icone description",
        steps: ["**Services** → ouvrez ou **Nouveau**.", "Titre + description + image/icône.", "**Enregistrer**."] },
      { q: "Gérer les projets", kw: "projet chantier financement periode zone phare institutionnel",
        steps: ["**Projets** → ouvrez ou **Nouveau**.", "Titre, description, **financement**, **période**, zone, statut.", "**Projet phare** pour le mettre en avant → **Enregistrer**."] },
      { q: "Modifier une page légale", kw: "mentions legales confidentialite cgu page legale contenu",
        steps: ["**Pages légales** → ouvrez la page (ex. « Mentions légales »).", "Modifiez le **contenu**.", "Statut **Publié** → **Enregistrer**."] },
    ],
  },
  {
    group: "Civique & publications", icon: "Droplet",
    items: [
      { q: "Ajouter un bon geste (économies d'eau)", kw: "bon geste economie eau civique conseil astuce",
        steps: ["**Bons gestes → Nouveau**.", "Titre + description + **économie** (ex. 12 L/min) + icône.", "**Enregistrer**."] },
      { q: "Ajouter une question fréquente (FAQ)", kw: "faq question reponse foire aux questions aide",
        steps: ["**Foire aux questions → Nouveau**.", "**Question** + **Réponse**.", "Statut **Publié** → **Enregistrer**."] },
      { q: "Publier une publication / un rapport", kw: "publication rapport document pdf theme annee lien",
        steps: ["**Publications → Nouveau**.", "Titre, **thème**, **année**, et un **PDF** (upload) ou un **lien**.", "**Enregistrer**."] },
      { q: "Mettre à jour une zone / agence", kw: "zone agence reseau abonnes statut carte",
        steps: ["**Zones & agences** → ouvrez ou **Nouveau**.", "Zone, agence, abonnés, **statut réseau**.", "**Enregistrer**."] },
    ],
  },
  {
    group: "Réglages du site", icon: "Settings",
    items: [
      { q: "Modifier les coordonnées (téléphone, e-mail, siège, urgence)", kw: "coordonnees contact telephone email siege identite reglages pied de page urgence coupure numero",
        steps: [
          "**Réglages → Identité ONEAD**.",
          "Modifiez l'**e-mail**, les **téléphones** (séparés par « ; »), le **siège**.",
          "**Téléphone d'urgence** : affiché dans les encarts « Une coupure imprévue ? » (Actualités → Info-Réseau et page Info-Réseau).",
          "**Enregistrer** → met à jour la page Contact, le pied de page et l'accueil.",
        ] },
      { q: "Changer un titre de section ou un libellé du menu", kw: "libelle titre menu accueil texte section renommer",
        steps: [
          "**Réglages → Libellés & titres**.",
          "Ouvrez l'entrée (ex. « Accueil — Titre Services »).",
          "Remplissez le **français** (et AR/EN si besoin) → **Enregistrer**.",
          "Laisser vide = le texte par défaut du site est conservé.",
        ] },
      { q: "Régler l'assistant NEA (nom, accueil, message « je ne sais pas »)", kw: "assistant nea chat discussion nom accueil message bulle aide activer desactiver repli saisie",
        steps: [
          "**Réglages → Assistant NEA — Réglages**.",
          "**Assistant affiché sur le site** : décochez pour retirer la bulle de NEA du site.",
          "Modifiez le **nom** (le même dans toutes les langues), la **ligne sous le nom**, le **message d'accueil**, le **message quand NEA ne sait pas répondre** et le **texte du champ de saisie**.",
          "Repères possibles dans les messages : **{telephone}**, **{email}**, **{siege}** (repris de la fiche Identité).",
          "**Enregistrer** → la fenêtre de discussion du site est mise à jour.",
        ] },
      { q: "Ajouter ou modifier une réponse de NEA", kw: "assistant nea reponse question ajouter nouvelle entree mots cles bouton rapide categorie lien",
        steps: [
          "**Civique → Assistant NEA — Réponses** → **Nouvelle réponse** (ou ouvrez une réponse existante).",
          "**Question type** : la question telle qu'un visiteur la poserait. **Catégorie** : le thème (facturation, coupures…).",
          "**Mots-clés et synonymes** : les mots que les visiteurs emploient, séparés par des virgules.",
          "**Réponse** : le texte de NEA. Utilisez **{telephone}**, **{email}**, **{siege}** plutôt que de recopier les coordonnées.",
          "Facultatif : un **bouton sous la réponse** (libellé + lien vers une page du site) et un **bouton rapide** en bas de la fenêtre.",
          "Passez la **Publication** sur **Publié** → **Enregistrer**. Une réponse en **Brouillon** n'est jamais utilisée par NEA.",
        ] },
      { q: "Bien choisir les mots-clés de NEA", kw: "mots cles synonymes nea assistant reconnaitre comprendre faute frappe racine",
        steps: [
          "Pensez aux **mots du visiteur**, pas au vocabulaire interne : « pas d'eau », « coupure », « plus d'eau ».",
          "Un **début de mot** suffit : « factur » couvre facture, factures, facturation.",
          "Une **expression** (« pas d'eau ») compte davantage qu'un mot seul.",
          "Les **fautes de frappe légères** sont tolérées sur les mots de 5 lettres ou plus.",
          "Évitez les mots trop courts ou trop généraux (« eau », « bonjour ») hors de la catégorie Conversation.",
          "Si deux réponses sont aussi proches l'une que l'autre, NEA propose au visiteur de choisir.",
        ] },
      { q: "Exploiter les questions posées à NEA", kw: "questions sans reponse nea assistant avis utile ameliorer journal rapport",
        steps: [
          "Menu de gauche → **Assistant NEA — Questions** (tous les comptes de la régie).",
          "**Questions sans réponse** : **Créer une réponse** (la question est pré-remplie) ou ajoutez des mots-clés à une réponse existante, puis **Traitée**.",
          "**Réponses les plus données** : le nombre d'avis **Utile / Pas utile**. Retravaillez une réponse jugée peu utile.",
          "Anonyme : aucun visiteur n'est identifié, les chiffres des questions (numéros d'abonné, téléphones) sont masqués. Le détail est conservé 90 jours.",
        ] },
      { q: "Modifier le bouton Espace Client et les raccourcis de l'accueil", kw: "espace client bouton lien adresse application mobile raccourci je souhaite abonnement fuite demande barre accueil",
        steps: [
          "**Réglages → Espace Client & raccourcis**.",
          "**Bouton Espace Client** : modifiez le texte du bouton et, si besoin, l'**adresse du lien** (commençant par https://). Le bouton s'ouvre alors dans un nouvel onglet, partout sur le site.",
          "**Raccourcis de l'accueil** : modifiez le titre de la barre (« Je souhaite… ») et le texte des 3 raccourcis. Le 1er raccourci (« Ouvrir un abonnement ») mène toujours à la page Contact.",
          "Raccourcis 2 et 3 : renseignez si besoin leur **adresse** (https://). Vide : le raccourci 2 mène à la page Contact, le raccourci 3 à l'espace client.",
          "**Enregistrer** → le site est mis à jour.",
        ] },
      { q: "Régler le référencement (SEO) de l'accueil", kw: "seo referencement titre meta description google accueil reglages site",
        steps: [
          "**Réglages → Réglages du site**.",
          "Renseignez le **Titre SEO** et la **Description SEO** de la page d'accueil.",
          "**Enregistrer**.",
        ] },
      { q: "Mettre à jour les chiffres clés du patrimoine", kw: "chiffres cles patrimoine stations reservoirs production reseau km",
        steps: ["**Réglages → Chiffres clés (patrimoine)**.", "Renseignez stations, réservoirs, production, km de réseau…", "**Enregistrer**."] },
      { q: "Consulter les statistiques de visite", kw: "statistiques visites visiteurs audience frequentation pages vues langues appareils provenance tableau",
        steps: [
          "Menu de gauche → **Statistiques de visite** (tous les comptes de la régie).",
          "Choisissez la période : **7**, **30** ou **90 jours**.",
          "Lisez les **visiteurs**, les **pages vues**, la courbe par jour (survolez une barre pour le détail), les **pages les plus vues**, la **provenance**, les **langues** et les **appareils**.",
          "Comptage **sans cookie** ni donnée personnelle ; les visites de la régie ne sont pas comptées.",
        ] },
      { q: "Afficher le nombre de visiteurs sur le site", kw: "compteur visiteurs nombre afficher pied de page seuil statistiques public",
        steps: [
          "**Réglages → Réglages du site**.",
          "Cochez **« Afficher le nombre de visiteurs (pied de page) »**.",
          "Réglez le **seuil minimal** : le nombre n'apparaît qu'à partir de ce total (ex. 1 000).",
          "**Enregistrer** → « X visiteurs » s'affiche en bas de toutes les pages, en FR / AR / EN (mis à jour toutes les heures).",
        ] },
      { q: "Régler les liens et contacts des marchés publics", kw: "marches email portail avis lien reglages abonnes actifs",
        steps: ["**Réglages → Réglages du site**.", "E-mail de contact marchés, lien Portail national, lien Avis ONEAD, **abonnés actifs**.", "**Enregistrer**."] },
    ],
  },
  {
    group: "Organiser & supprimer", icon: "Trash2",
    items: [
      { q: "Réordonner les éléments d'une liste", kw: "ordre reordonner fleches monter descendre trier position classement une galerie",
        steps: [
          "Dans la **liste** d'une rubrique (ex. Galerie à la une, Services), utilisez les **flèches ↑↓**.",
          "L'ordre est **enregistré automatiquement**.",
          "Les flèches apparaissent en vue **Actifs**, hors recherche/filtre.",
        ] },
      { q: "Supprimer un contenu (et pouvoir le récupérer)", kw: "supprimer corbeille recuperer restaurer effacer securite",
        steps: [
          "Cliquez sur l'icône **poubelle** → une **confirmation** s'affiche.",
          "L'élément part à la **corbeille** (il n'est pas perdu).",
          "Pour le récupérer : onglet **Corbeille → Restaurer**.",
        ] },
      { q: "Supprimer définitivement", kw: "suppression definitive irreversible corbeille purge",
        steps: [
          "Onglet **Corbeille** → poubelle de l'élément → **2ᵉ confirmation**.",
          "**Attention** — action **irréversible**. Impossible sans passer par la corbeille.",
        ] },
    ],
  },
  {
    group: "Mon compte", icon: "UserCog",
    items: [
      { q: "Mettre à jour ma photo / ma fiche", kw: "profil photo avatar fonction bio mon compte coordonnees",
        steps: ["En haut à droite → **Mon profil** (nom/photo).", "Bouton **Modifier** → photo, fonction, coordonnées.", "**Enregistrer**."] },
    ],
  },
  {
    group: "Gestion des comptes", icon: "ShieldCheck", superOnly: true,
    items: [
      { q: "Créer un compte agent", kw: "agent compte utilisateur creer nouveau role mot de passe temporaire super admin",
        steps: ["**Agents → Nouvel agent**.", "E-mail professionnel + **Rôle** (Éditeur ou Administrateur).", "**Créer** → un **mot de passe temporaire** s'affiche une seule fois.", "Copiez-le et transmettez-le par un **canal sûr**."] },
      { q: "Activer ou désactiver un compte", kw: "activer desactiver agent acces suspendre bannir statut",
        steps: ["**Désactiver** : le compte ne peut plus se connecter (puce rouge « Inactif »).", "**Activer** : réactive l'accès (puce verte « Actif »).", "Vous ne pouvez pas désactiver **votre propre** compte."] },
      { q: "Modifier ou supprimer un agent", kw: "modifier supprimer agent crayon corbeille role",
        steps: ["Icône **crayon** → changer le rôle, la fiche, la photo.", "Icône **corbeille** → suppression (avec confirmation).", "Conseil : préférez **Désactiver** (réversible) à supprimer."] },
    ],
  },
];

// Rend le **gras** d'une ligne.
function RichLine({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return <>{parts.map((p, i) => (p.startsWith("**") && p.endsWith("**")
    ? <strong key={i} className="font-bold text-onead-primary">{p.slice(2, -2)}</strong>
    : <span key={i}>{p}</span>))}</>;
}

// Version imprimable : page complète en HTML autonome.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const bold = (s: string) => esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
const HTML_CSS = `:root{--primary:#0877BE;--primary-dk:#065A91;--green:#55B72C;--green-dk:#367C1A;--ink:#0E2740;--soft:#3C566E;--muted:#6B829A;--bg:#F4F8FC;--surface:#fff;--border:#DCE7F1}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.6}
.wrap{max-width:820px;margin:0 auto;padding:0 20px 60px}
header{background:linear-gradient(135deg,var(--primary-dk),var(--primary) 48%,var(--green) 125%);color:#fff;padding:40px 20px}
header .in{max-width:820px;margin:0 auto}
.ey{display:inline-block;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);padding:5px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;margin-bottom:12px}
header h1{margin:0;font-size:30px;font-weight:800;letter-spacing:-.02em}
header p{margin:8px 0 0;color:rgba(255,255,255,.88);max-width:36em}
section{margin-top:32px}
h2{font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:var(--primary);margin:0 0 13px}
h2 .tag{background:#e7f5e0;color:var(--green-dk);font-size:10px;padding:2px 8px;border-radius:999px;letter-spacing:0;margin-left:6px}
.qa{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:15px 18px;margin-bottom:11px}
.qa h3{margin:0 0 10px;font-size:16px;font-weight:800;color:var(--primary)}
.qa ol{margin:0;padding:0;list-style:none;counter-reset:s;display:flex;flex-direction:column;gap:8px}
.qa li{counter-increment:s;position:relative;padding-left:30px;font-size:14.5px;color:var(--soft)}
.qa li::before{content:counter(s);position:absolute;left:0;top:0;width:21px;height:21px;border-radius:6px;background:#eef5fb;color:var(--primary);font-weight:800;font-size:12px;display:grid;place-items:center}
.qa strong{color:var(--ink)}
footer{margin-top:38px;padding-top:18px;border-top:1px solid var(--border);font-size:13px;color:var(--muted);text-align:center}
@media print{header{padding:24px 0}.qa{break-inside:avoid}body{background:#fff}}`;
function buildHtml(groups: Group[]) {
  const body = groups.map((g) => `<section><h2>${esc(g.group)}${g.superOnly ? '<span class="tag">Super-admin</span>' : ""}</h2>${g.items
    .map((it) => `<div class="qa"><h3>${esc(it.q)}</h3><ol>${it.steps.map((s) => `<li>${bold(s)}</li>`).join("")}</ol></div>`)
    .join("")}</section>`).join("");
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guide utilisateurs — ONEAD</title><style>${HTML_CSS}</style></head><body><header><div class="in"><span class="ey">Guide utilisateurs · ONEAD</span><h1>Comment faire… ?</h1><p>Tout se pilote depuis la régie de l'ONEAD. Document de référence.</p></div></header><main class="wrap">${body}</main><footer>Guide utilisateurs — ONEAD</footer></body></html>`;
}

export default function AdminGuide({ session }: { session: Session }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const query = q.trim().toLowerCase();

  const base = useMemo(() => GUIDE.filter((g) => !g.superOnly || session.isSuper), [session.isSuper]);
  const filtered = useMemo(() => {
    if (!query) return base;
    return base
      .map((g) => ({ ...g, items: g.items.filter((it) => (it.q + " " + it.kw + " " + it.steps.join(" ")).toLowerCase().includes(query)) }))
      .filter((g) => g.items.length);
  }, [base, query]);
  const total = filtered.reduce((n, g) => n + g.items.length, 0);

  const isOpen = (key: string) => !!query || open.has(key); // en recherche : tout est déplié
  const toggle = (key: string) => setOpen((s) => { const n = new Set(s); if (n.has(key)) n.delete(key); else n.add(key); return n; });

  // Nouvel onglet, imprimable ou enregistrable en PDF.
  const openHtml = () => {
    const url = URL.createObjectURL(new Blob([buildHtml(base)], { type: "text/html;charset=utf-8" }));
    window.open(url, "_blank");
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  // Fichier HTML consultable hors ligne.
  const downloadHtml = () => {
    const url = URL.createObjectURL(new Blob([buildHtml(base)], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "guide-utilisateurs-onead.html";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  return (
    <div className="admin-rise space-y-6 pb-16">
      {/* En-tête */}
      <div className="relative overflow-hidden rounded-3xl px-7 py-8 text-white" style={{ background: "linear-gradient(135deg,#065A91 0%,#0877BE 48%,#55B72C 125%)" }}>
        <div className="pointer-events-none absolute -right-10 -top-14 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
        <div className="relative">
          <div className="absolute right-0 top-0 flex flex-wrap items-center justify-end gap-2">
            <button type="button" onClick={openHtml} title="Ouvrir la version complète en HTML (imprimable / PDF)"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold ring-1 ring-white/25 transition hover:bg-white/25">
              <Icon name="FileText" size={14} /> Version imprimable
            </button>
            <button type="button" onClick={downloadHtml} title="Télécharger le guide en HTML — consultable hors ligne, sans connexion"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold ring-1 ring-white/25 transition hover:bg-white/25">
              <Icon name="Download" size={14} /> Télécharger (HTML)
            </button>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold ring-1 ring-white/25"><Icon name="HelpCircle" size={13} /> Guide utilisateurs</span>
          <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-[28px]">Comment faire… ?</h1>
          <p className="mt-1.5 max-w-xl text-sm text-white/85">Tout se pilote depuis la régie. Tapez votre question — les réponses se filtrent instantanément.</p>
        </div>
      </div>

      {/* Recherche */}
      <div className="sticky top-2 z-20">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-onead-primary"><Icon name="Search" size={18} /></span>
          <input
            value={q} onChange={(e) => setQ(e.target.value)} autoFocus
            placeholder="Comment faire… ?  (ex. publier une actualité, créer un album, appel d'offre)"
            className="w-full rounded-2xl border border-gray-200 bg-white py-3.5 pl-11 pr-11 text-sm shadow-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20"
          />
          {q ? <button type="button" onClick={() => setQ("")} aria-label="Effacer" className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-onead-danger"><Icon name="X" size={16} /></button> : null}
        </div>
        {query ? <p className="mt-2 px-1 text-xs font-semibold text-gray-500">{total} résultat{total > 1 ? "s" : ""} pour « {q} »</p> : null}
      </div>

      {/* Contenu */}
      {total === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 py-16 text-center">
          <Icon name="Search" size={26} className="mx-auto text-gray-300" />
          <p className="mt-3 text-sm font-bold text-onead-primary">Aucun résultat</p>
          <p className="text-sm text-gray-500">Essayez un autre mot (ex. « photo », « alerte », « dossier », « coordonnées »).</p>
        </div>
      ) : (
        <div className="space-y-7">
          {filtered.map((g) => (
            <div key={g.group}>
              <h2 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-onead-primary">
                <Icon name={g.icon} size={15} /> {g.group}
                {g.superOnly ? <span className="rounded-full bg-onead-green/15 px-2 py-0.5 text-[10px] font-bold text-onead-green-dark">Super-admin</span> : null}
              </h2>
              <div className="space-y-2.5">
                {g.items.map((it) => {
                  const key = g.group + "|" + it.q;
                  const o = isOpen(key);
                  return (
                    <div key={key} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                      <button type="button" onClick={() => toggle(key)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-gray-50">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-onead-primary/10 text-onead-primary"><Icon name="HelpCircle" size={16} /></span>
                        <span className="flex-1 text-sm font-bold text-onead-primary">{it.q}</span>
                        <Icon name="ChevronDown" size={16} className={`shrink-0 text-gray-400 transition-transform ${o ? "rotate-180" : ""}`} />
                      </button>
                      {o ? (
                        <div className="border-t border-gray-100 px-4 py-4">
                          <ol className="space-y-2.5">
                            {it.steps.map((s, i) => (
                              <li key={i} className="flex gap-3 text-sm text-gray-600">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-onead-secondary/12 text-[11px] font-black text-onead-secondary">{i + 1}</span>
                                <span className="leading-relaxed"><RichLine text={s} /></span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="pt-1 text-center text-xs text-gray-400">Guide utilisateurs — ONEAD</p>
    </div>
  );
}
