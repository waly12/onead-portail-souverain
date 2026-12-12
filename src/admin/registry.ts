// Registre déclaratif : chaque entité du Portail et son schéma de champs.
// Pilote les listes et les formulaires génériques de la régie.
import type { Session } from "./types";
import { HERO_CATEGORIES } from "@/lib/hero-categories";

export type FieldType = "text" | "textarea" | "i18n" | "i18n-long" | "rich" | "number" | "select" | "boolean" | "date" | "url" | "media" | "media-multi" | "album-ref" | "actualite-ref" | "hero-photos" | "docs";

export type Option = { value: string; label: string };
export type FieldDef = {
  key: string;
  label: string;
  type: FieldType;
  options?: Option[];
  required?: boolean;
  help?: string;
  placeholder?: string;
  half?: boolean; // affichage 2 colonnes sur desktop
  default?: string; // valeur initiale d'un nouvel enregistrement ; "today" = date du jour (YYYY-MM-DD)
  max?: number; // media-multi : nombre maxi de visuels (défaut 3)
  hidden?: boolean; // conservé en base mais non affiché (ex. ordre, réglé par les flèches de la liste)
  readOnly?: boolean; // affiché mais non modifiable (ex. message reçu d'un visiteur)
};

export type CollectionDef = {
  key: string;
  label: string; // pluriel (nav/liste)
  singular: string; // singulier (bouton « Nouveau … »)
  icon: string; // clé lucide (cf. ICONS dans le dashboard/shell)
  group: string;
  titleField: string; // champ affiché comme titre dans la liste
  subtitleField?: string;
  statusField?: string; // champ « statut » pour le badge de la liste
  singleton?: boolean; // enregistrement unique (admin only)
  institutional?: boolean; // contenu institutionnel : édition réservée aux admins (éditeur en lecture seule), règle aussi appliquée par la RLS
  bulkMedia?: boolean; // liste : active l'« Importer plusieurs » (upload d'un dossier → 1 média/fichier)
  fixedRows?: boolean; // entrées fixes (créées par migration) : ni création ni suppression en régie
  noCreate?: boolean; // entrées créées par le site (ex. messages de contact) : pas de bouton « Nouveau »
  autoSlug?: string; // slug généré à la création depuis ce champ (titre FR) — jamais affiché en régie
  accent?: string; // couleur d'accent (hex)
  fields: FieldDef[];
};

const STATUT_PUB: Option[] = [
  { value: "brouillon", label: "Brouillon" },
  { value: "publie", label: "Publié" },
  { value: "archive", label: "Archivé" },
];

const ZONE_OPTS: Option[] = [
  "National", "Régions", "Djibouti-ville", "Balbala", "Douda", "Doraleh", "Arta", "Ali Sabieh", "Dikhil", "Tadjourah", "Obock",
].map((z) => ({ value: z, label: z }));

// Icônes des cartes Missions / Valeurs (clé stockée → composant lucide côté public, cf. About.jsx).
const ICON_OPTS: Option[] = [
  { value: "droplet", label: "Goutte" }, { value: "target", label: "Cible" },
  { value: "shield", label: "Bouclier" }, { value: "users", label: "Usagers" },
  { value: "building2", label: "Bâtiment" }, { value: "award", label: "Distinction" },
  { value: "globe", label: "Globe" }, { value: "zap", label: "Éclair" },
  { value: "waves", label: "Vagues" }, { value: "heart", label: "Cœur" },
  { value: "leaf", label: "Feuille" }, { value: "gauge", label: "Compteur" },
  { value: "sparkles", label: "Étincelles" }, { value: "flask", label: "Fiole" },
];

// Catégories des réponses de l'assistant NEA.
export const NEA_CATEGORIES: Option[] = [
  { value: "facturation", label: "Facturation et paiement" },
  { value: "compteur", label: "Compteur et relève" },
  { value: "coupures", label: "Coupures et pression" },
  { value: "qualite", label: "Qualité de l'eau et bons gestes" },
  { value: "urgence", label: "Urgences et fuites" },
  { value: "branchement", label: "Branchement" },
  { value: "abonnement", label: "Abonnement (déménagement, titulaire)" },
  { value: "assainissement", label: "Assainissement" },
  { value: "reclamation", label: "Réclamations et signalements" },
  { value: "agences", label: "Agences et horaires" },
  { value: "contact", label: "Contact" },
  { value: "services", label: "Services en ligne" },
  { value: "institution", label: "L'ONEAD (institution, emploi, marchés)" },
  { value: "conversation", label: "Conversation (bonjour, merci…)" },
];

export const GROUPS = ["Communication", "Institutionnel", "Performance", "Réseau", "Civique", "Réglages"] as const;

const COLLECTIONS: CollectionDef[] = [
  {
    key: "actualites",
    label: "Actualités & alertes",
    singular: "Actualité",
    icon: "Newspaper",
    group: "Communication",
    titleField: "titre",
    subtitleField: "zone",
    statusField: "statut",
    accent: "#0877BE",
    fields: [
      { key: "titre", label: "Titre", type: "i18n", required: true },
      { key: "type", label: "Type", type: "select", half: true, default: "actualite", options: [
        // Éditorial
        { value: "actualite", label: "Actualité" }, { value: "communique", label: "Communiqué" },
        // Événementiel
        { value: "evenement", label: "Événement" }, { value: "visite", label: "Visite" },
        { value: "inauguration", label: "Inauguration" }, { value: "forum", label: "Forum" },
        // Réseau
        { value: "projet", label: "Projet" }, { value: "qualite", label: "Qualité" },
        { value: "maintenance", label: "Maintenance" }, { value: "coupure", label: "Coupure" },
        { value: "alerte", label: "Alerte" },
        // Institutionnel
        { value: "institutionnel", label: "Institutionnel" }, { value: "recrutement", label: "Recrutement" },
        { value: "appel-offres", label: "Appel d'offres" },
      ] },
      { key: "zone", label: "Zone", type: "select", half: true, options: ZONE_OPTS },
      { key: "date", label: "Date", type: "date", half: true, default: "today" },
      { key: "criticite", label: "Criticité réseau", type: "select", half: true, help: "Pour les alertes/coupures", options: [
        { value: "normal", label: "Normal" }, { value: "perturbation", label: "Perturbation" },
        { value: "coupure", label: "Coupure" }, { value: "urgence", label: "Urgence" },
      ] },
      { key: "dateFin", label: "Fin de validité", type: "date", half: true, help: "Expiration auto du bandeau (alertes)" },
      { key: "description", label: "Contenu", type: "rich", required: true },
      { key: "image", label: "Image", type: "media", placeholder: "/news/xxx.webp" },
      { key: "statut", label: "Publication", type: "select", options: STATUT_PUB },
    ],
  },
  {
    key: "heroGalerie",
    label: "Galerie à la une",
    singular: "Visuel à la une",
    icon: "Image",
    group: "Communication",
    titleField: "titre",
    subtitleField: "categorie",
    statusField: "statut",
    accent: "#0EA5A5",
    fields: [
      { key: "titre", label: "Titre", type: "i18n", required: true },
      { key: "image", label: "Photo principale", type: "media", required: true, help: "Visuel principal du carousel (format paysage recommandé)" },
      { key: "images", label: "Photos en plus", type: "hero-photos", max: 2,
        help: "Jusqu'à 2 visuels en plus (total 3). Chaque photo peut porter SON titre/article propres ; laissée vide, elle reprend le titre et le rattachement de la UNE principale." },
      { key: "categorie", label: "Catégorie (badge)", type: "select", half: true,
        options: HERO_CATEGORIES.map((c) => ({ value: c.fr, label: c.fr })),
        help: "Badge affiché sur la slide (traduit FR/AR/EN à l'affichage). Vide = pas de badge." },
      { key: "lien", label: "Rattacher à un article", type: "actualite-ref", half: true,
        help: "Au clic, cette UNE ouvre l'article choisi. Vide = page Actualités & alertes (liste générale)." },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
      { key: "statut", label: "Publication", type: "select", options: STATUT_PUB },
    ],
  },
  {
    key: "projets",
    label: "Projets",
    singular: "Projet",
    icon: "Building2",
    group: "Institutionnel",
    institutional: true,
    titleField: "titre",
    subtitleField: "financement",
    statusField: "statut",
    accent: "#0EA5A5",
    fields: [
      { key: "titre", label: "Titre", type: "i18n", required: true },
      { key: "description", label: "Description", type: "rich", required: true },
      { key: "image", label: "Image / visuel", type: "media" },
      { key: "financement", label: "Financement", type: "text", half: true },
      { key: "date", label: "Période", type: "text", half: true, placeholder: "2024-2027" },
      { key: "statut", label: "Statut du projet", type: "select", half: true, options: [
        { value: "En cours", label: "En cours" }, { value: "Inaugurée", label: "Inaugurée" },
        { value: "Opérationnelle", label: "Opérationnelle" }, { value: "Planifié", label: "Planifié" },
      ] },
      { key: "zone", label: "Zone", type: "select", half: true, options: ZONE_OPTS },
      { key: "phare", label: "Projet phare", type: "boolean", half: true },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
    ],
  },
  {
    key: "bonsGestes",
    label: "Bons gestes",
    singular: "Bon geste",
    icon: "Droplet",
    group: "Civique",
    titleField: "titre",
    subtitleField: "economie",
    accent: "#10B981",
    fields: [
      { key: "titre", label: "Titre", type: "i18n", required: true },
      { key: "description", label: "Description", type: "rich", required: true },
      { key: "economie", label: "Économie", type: "text", half: true, placeholder: "12 L/min" },
      { key: "icone", label: "Icône", type: "select", half: true, options: [
        { value: "droplet", label: "Goutte" }, { value: "shower", label: "Douche" }, { value: "wrench", label: "Clé" },
        { value: "sun", label: "Soleil" }, { value: "bowl", label: "Récipient" }, { value: "gauge", label: "Compteur" },
      ] },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
    ],
  },
  {
    key: "services",
    label: "Services",
    singular: "Service",
    icon: "LayoutGrid",
    group: "Civique",
    institutional: true,
    titleField: "titre",
    accent: "#0877BE",
    fields: [
      { key: "titre", label: "Titre", type: "i18n", required: true },
      { key: "description", label: "Description", type: "rich", required: true },
      { key: "image", label: "Image / visuel", type: "media" },
      { key: "icone", label: "Icône", type: "text", half: true, placeholder: "droplet" },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
    ],
  },
  {
    key: "faq",
    label: "Foire aux questions",
    singular: "Question",
    icon: "HelpCircle",
    group: "Civique",
    titleField: "question",
    statusField: "statut",
    accent: "#7C3AED",
    fields: [
      { key: "question", label: "Question", type: "i18n", required: true },
      { key: "reponse", label: "Réponse", type: "rich", required: true },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
      { key: "statut", label: "Publication", type: "select", half: true, options: STATUT_PUB },
    ],
  },
  {
    key: "assistantReponses",
    label: "Assistant NEA — Réponses",
    singular: "Réponse",
    icon: "Sparkles",
    group: "Civique",
    titleField: "question",
    subtitleField: "categorie",
    statusField: "statut",
    accent: "#0877BE",
    fields: [
      { key: "question", label: "Question type", type: "i18n", required: true,
        help: "La question telle qu'un visiteur la poserait. Elle s'affiche aussi dans les suggestions de NEA." },
      { key: "categorie", label: "Catégorie", type: "select", half: true, default: "facturation", options: NEA_CATEGORIES,
        help: "Après une réponse, NEA propose d'autres questions de la même catégorie." },
      { key: "statut", label: "Publication", type: "select", half: true, options: STATUT_PUB },
      { key: "motsCles", label: "Mots-clés et synonymes", type: "i18n",
        help: "Séparés par des virgules. Mots que les visiteurs emploient : « facture, payer, paiement, montant ». Un début de mot suffit (« factur » couvre facture, facturation). Les fautes de frappe légères sont tolérées." },
      { key: "reponse", label: "Réponse", type: "i18n-long", required: true,
        help: "Texte de NEA. Repères remplacés automatiquement par la fiche Identité : {telephone}, {email}, {siege}." },
      { key: "lienLibelle", label: "Bouton sous la réponse — libellé", type: "i18n",
        help: "Facultatif. Ex. « Voir l'info-réseau ». Le bouton n'apparaît que si le lien est aussi renseigné." },
      { key: "lienUrl", label: "Bouton sous la réponse — lien", type: "text", placeholder: "/info-reseau",
        help: "Page du site (/info-reseau, /contact, /actualites…) ou adresse complète d'un autre site (https://…)." },
      { key: "rapide", label: "Proposer en bouton rapide", type: "boolean",
        help: "Bouton affiché en bas de la fenêtre de NEA. En garder 4 ou 5 au plus." },
      { key: "rapideLibelle", label: "Libellé du bouton rapide", type: "i18n",
        help: "Court (1 à 3 mots). Vide → la question type est reprise." },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
    ],
  },
  {
    key: "publications",
    label: "Publications",
    singular: "Publication",
    icon: "FileText",
    group: "Civique",
    titleField: "titre",
    subtitleField: "theme",
    accent: "#0EA5A5",
    fields: [
      { key: "titre", label: "Titre", type: "i18n", required: true },
      { key: "description", label: "Description", type: "i18n" },
      { key: "theme", label: "Thème", type: "select", half: true, options: [
        { value: "rapport", label: "Rapports" }, { value: "qualite", label: "Qualité" },
        { value: "marches", label: "Marchés" },
        { value: "pratiques", label: "Démarches pratiques" },
      ] },
      { key: "date", label: "Année", type: "text", half: true, placeholder: "2026" },
      { key: "lien", label: "Lien externe (optionnel)", type: "url" },
      { key: "fichier", label: "Fichier PDF (upload)", type: "media" },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
    ],
  },
  {
    key: "avisMarche",
    label: "Avis de marché",
    singular: "Avis",
    icon: "Scale",
    group: "Institutionnel",
    institutional: true,
    titleField: "objet",
    subtitleField: "financement",
    statusField: "statut",
    accent: "#F59E0B",
    fields: [
      { key: "objet", label: "Objet du marché", type: "i18n", required: true },
      { key: "reference", label: "Référence / N° de l'avis", type: "text", half: true, placeholder: "AO-2026-012" },
      { key: "typeMarche", label: "Type de marché", type: "select", half: true, options: [
        { value: "travaux", label: "Travaux" }, { value: "fournitures", label: "Fournitures" },
        { value: "services", label: "Services" }, { value: "intellectuelles", label: "Prestations intellectuelles" },
      ] },
      { key: "financement", label: "Financement", type: "text", half: true },
      { key: "datePublication", label: "Date de publication", type: "date", half: true },
      { key: "dateLimite", label: "Date limite de dépôt", type: "date", half: true },
      { key: "statut", label: "Statut", type: "select", half: true, options: [
        { value: "ouvert", label: "Ouvert" }, { value: "clos", label: "Clos" }, { value: "attribue", label: "Attribué" },
      ] },
      { key: "documents", label: "Dossier (cahier des charges, règlement, annexes…)", type: "docs",
        help: "Ajoutez les PDF du dossier, chacun avec un nom. C'est ce que le soumissionnaire télécharge depuis la fiche de l'avis." },
      { key: "pieces", label: "Pièces à fournir / instructions de dépôt", type: "i18n-long" },
      { key: "lien", label: "Lien externe (optionnel)", type: "url" },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
    ],
  },
  {
    key: "zones",
    label: "Zones & agences",
    singular: "Zone",
    icon: "MapPin",
    group: "Réseau",
    institutional: true,
    titleField: "nom",
    subtitleField: "agence",
    accent: "#0877BE",
    fields: [
      { key: "nom", label: "Zone", type: "i18n", required: true },
      { key: "agence", label: "Agence", type: "i18n" },
      { key: "abonnes", label: "Abonnés", type: "number", half: true },
      { key: "statut", label: "Statut réseau", type: "select", half: true, options: [
        { value: "nominal", label: "Nominal" }, { value: "perturbation", label: "Perturbation" }, { value: "coupure", label: "Coupure" },
      ] },
      { key: "lat", label: "Latitude", type: "number", half: true },
      { key: "lng", label: "Longitude", type: "number", half: true },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
    ],
  },
  {
    key: "gouvernance",
    label: "Gouvernance",
    singular: "Direction",
    icon: "Landmark",
    group: "Institutionnel",
    institutional: true,
    titleField: "nom",
    subtitleField: "sigle",
    accent: "#7C3AED",
    fields: [
      { key: "sigle", label: "Sigle", type: "text", required: true, half: true, placeholder: "DETE" },
      { key: "type", label: "Type", type: "select", half: true, default: "direction", options: [
        { value: "direction", label: "Direction" }, { value: "rattache", label: "Service rattaché à la Direction Générale" },
      ], help: "Les services rattachés s'affichent à part, sous le Directeur Général." },
      { key: "responsable", label: "Responsable", type: "text", half: true },
      { key: "photo", label: "Photo du responsable", type: "media" },
      { key: "nom", label: "Nom de la direction", type: "i18n", required: true },
      { key: "role", label: "Rôle", type: "rich" },
      { key: "services", label: "Services (organigramme)", type: "i18n-long",
        help: "Services de la direction, un par ligne. Affichés dans l'organigramme complet de la page Gouvernance." },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
    ],
  },
  {
    key: "pagesLegales",
    label: "Pages légales",
    singular: "Page",
    icon: "ScrollText",
    group: "Institutionnel",
    institutional: true,
    titleField: "titre",
    statusField: "statut",
    accent: "#64748B",
    autoSlug: "titre",
    fixedRows: true,
    fields: [
      { key: "visible", label: "Page visible sur le site", type: "boolean", half: true,
        help: "Décoché → la page et son lien en pied de page disparaissent du site." },
      { key: "statut", label: "Publication", type: "select", half: true, options: STATUT_PUB },
      { key: "badge", label: "Badge (au-dessus du titre)", type: "i18n" },
      { key: "titre", label: "Titre", type: "i18n", required: true,
        help: "Titre de la page, de l'onglet du navigateur et du lien en pied de page." },
      { key: "sousTitre", label: "Sous-titre", type: "i18n" },
      { key: "contenu", label: "Contenu", type: "rich", required: true,
        help: "Chaque partie commence par un intertitre (bouton « Titre » de l'éditeur), suivi de son texte." },
    ],
  },
  {
    key: "medias",
    label: "Médiathèque",
    singular: "Média",
    icon: "Image",
    group: "Communication",
    titleField: "titre",
    subtitleField: "type",
    bulkMedia: true,
    accent: "#0877BE",
    fields: [
      { key: "titre", label: "Titre", type: "text", required: true },
      { key: "type", label: "Type", type: "select", half: true, options: [
        { value: "image", label: "Image" }, { value: "pdf", label: "PDF" }, { value: "video", label: "Vidéo (YouTube)" },
      ] },
      { key: "albumId", label: "Album (optionnel)", type: "album-ref", half: true,
        help: "Ranger ce média dans un album (ex. Forum 2026). Vide = médiathèque générale." },
      { key: "chemin", label: "Fichier / URL", type: "media", placeholder: "/news/xxx.webp ou URL YouTube",
        help: "Image/PDF : uploadez le fichier (bouton) ou collez un chemin. Vidéo : collez l'URL YouTube (ex. https://youtu.be/ID)." },
      { key: "alt", label: "Texte alternatif", type: "i18n" },
    ],
  },
  // Albums : regroupent photos et vidéos d'un événement
  {
    key: "albums",
    label: "Albums (galeries)",
    singular: "Album",
    icon: "Image",
    group: "Communication",
    titleField: "titre",
    subtitleField: "dateAlbum",
    statusField: "statut",
    accent: "#0EA5A5",
    autoSlug: "titre",
    fields: [
      { key: "titre", label: "Titre de l'album", type: "i18n", required: true, help: "Ex. « Forum 2026 »." },
      { key: "dateAlbum", label: "Date de l'événement", type: "date", half: true },
      { key: "couverture", label: "Photo de couverture", type: "media", help: "Vignette du dossier dans la médiathèque." },
      { key: "description", label: "Description", type: "i18n-long" },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
      { key: "statut", label: "Publication", type: "select", half: true, options: STATUT_PUB },
    ],
  },
  // Page « À propos »
  {
    key: "missions",
    label: "Missions (À propos)",
    singular: "Mission",
    icon: "Target",
    group: "Institutionnel",
    institutional: true,
    titleField: "titre",
    accent: "#0EA5A5",
    fields: [
      { key: "titre", label: "Titre", type: "i18n", required: true },
      { key: "description", label: "Description", type: "rich", required: true },
      { key: "icone", label: "Icône", type: "select", half: true, options: ICON_OPTS },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
    ],
  },
  {
    key: "valeurs",
    label: "Valeurs (À propos)",
    singular: "Valeur",
    icon: "Star",
    group: "Institutionnel",
    institutional: true,
    titleField: "titre",
    accent: "#7C3AED",
    fields: [
      { key: "titre", label: "Titre", type: "i18n", required: true },
      { key: "description", label: "Description", type: "rich", required: true },
      { key: "icone", label: "Icône", type: "select", half: true, options: ICON_OPTS },
      { key: "ordre", label: "Ordre", hidden: true, type: "number", half: true },
    ],
  },
  // Libellés et titres éditables (overlay page_text) : une langue vide garde la traduction par défaut.
  {
    key: "pageTexts",
    label: "Libellés & titres",
    singular: "Libellé",
    icon: "Languages",
    group: "Réglages",
    institutional: true,
    titleField: "libelle",
    accent: "#64748B",
    fixedRows: true,
    fields: [
      { key: "valeur", label: "Texte affiché", type: "i18n",
        help: "Remplace le libellé par défaut du site. Laisser une langue vide → la traduction par défaut est conservée." },
    ],
  },
  {
    key: "messagesContact",
    label: "Messages reçus",
    singular: "Message",
    icon: "Inbox",
    group: "Communication",
    titleField: "nom",
    subtitleField: "sujet",
    statusField: "statut",
    noCreate: true,
    accent: "#0877BE",
    fields: [
      { key: "statut", label: "Suivi", type: "select", half: true, options: [
        { value: "nouveau", label: "Nouveau" }, { value: "traite", label: "Traité" }, { value: "archive", label: "Archivé" },
      ] },
      { key: "envoiEmail", label: "Transmis par e-mail", type: "select", half: true, readOnly: true, options: [
        { value: "oui", label: "Oui" }, { value: "non", label: "Non (SMTP non configuré)" }, { value: "echec", label: "Échec de l'envoi" },
      ] },
      { key: "nom", label: "Nom", type: "text", half: true, readOnly: true },
      { key: "email", label: "E-mail", type: "text", half: true, readOnly: true },
      { key: "telephone", label: "Téléphone", type: "text", half: true, readOnly: true },
      { key: "sujet", label: "Sujet", type: "text", half: true, readOnly: true },
      { key: "message", label: "Message", type: "textarea", readOnly: true },
      { key: "langue", label: "Langue du site", type: "text", half: true, readOnly: true },
      { key: "note", label: "Note interne (suivi)", type: "textarea",
        help: "Visible uniquement dans la régie (ex. « Rappelé le 12/12, dossier transmis au service clientèle »)." },
      { key: "ordre", label: "Ordre", hidden: true, type: "number" },
    ],
  },
];

// Singletons (réglages globaux, admin uniquement)
export const SINGLETONS: CollectionDef[] = [
  {
    key: "identite",
    label: "Identité ONEAD",
    singular: "Identité",
    icon: "Building",
    group: "Réglages",
    singleton: true,
    institutional: true,
    titleField: "nom",
    accent: "#0877BE",
    fields: [
      { key: "nom", label: "Nom complet", type: "i18n", required: true,
        help: "Affiché sur la page À propos (présentation et sous-titre)." },
      { key: "sigle", label: "Sigle", type: "i18n",
        help: "Affiché sur la page À propos." },
      { key: "statut", label: "Statut juridique", type: "i18n",
        help: "Carte « Statut » de la page Gouvernance ; repris sur À propos et dans les Mentions légales." },
      { key: "creation", label: "Texte de création", type: "i18n",
        help: "Carte « Création » de la page Gouvernance ; repris sur À propos et dans les Mentions légales." },
      { key: "organisation", label: "Organisation (décret)", type: "i18n",
        help: "Carte « Organisation » de la page Gouvernance." },
      { key: "historique", label: "Historique (récit)", type: "rich",
        help: "Récit détaillé de l'histoire de l'ONEAD, affiché sur la page À propos. Laisser vide → le texte actuel est conservé." },
      { key: "presentation", label: "Présentation (accueil)", type: "rich",
        help: "Texte du bloc « À propos » affiché sur la page d'accueil. Laisser vide → le texte par défaut est conservé." },
      { key: "siege", label: "Siège", type: "text" },
      { key: "telephones", label: "Téléphones (séparés par ;)", type: "text", half: true },
      { key: "telephoneCommunication", label: "Tél. communication", type: "text", half: true },
      { key: "telephoneUrgence", label: "Téléphone d'urgence", type: "text", half: true,
        help: "Affiché dans les encarts « Une coupure imprévue ? » (Actualités → Info-Réseau et page Info-Réseau). Vide → la ligne disparaît." },
      { key: "email", label: "E-mail", type: "text", half: true },
      { key: "site", label: "Site web", type: "text", half: true },
      { key: "appMobile", label: "Application mobile", type: "text" },
      { key: "plan", label: "Plan stratégique", type: "i18n",
        help: "Affiché sur la page À propos et dans la tuile « Plan » de l'accueil (l'année est reprise)." },
      { key: "piedDePage", label: "Texte du pied de page", type: "i18n-long",
        help: "Présentation affichée en bas de toutes les pages, sous le logo." },
      { key: "horaires", label: "Horaires d'ouverture", type: "i18n-long",
        help: "Page Contact, carte « Horaires ». Une ligne par créneau (ex. « Dim — Jeu : 7h30 — 14h30 »)." },
      { key: "contactDestinataire", label: "E-mail de réception du formulaire de contact", type: "text",
        help: "Adresse qui reçoit les messages de la page Contact. Vide → l'e-mail ci-dessus. Les messages restent aussi consultables dans « Messages reçus »." },
      { key: "reseauFacebook", label: "Lien Facebook", type: "url", half: true,
        help: "Adresse complète (https://…). Vide → l'icône disparaît du pied de page." },
      { key: "reseauLinkedin", label: "Lien LinkedIn", type: "url", half: true,
        help: "Adresse complète (https://…). Vide → l'icône disparaît du pied de page." },
      { key: "reseauX", label: "Lien X (Twitter)", type: "url", half: true,
        help: "Adresse complète (https://…). Vide → l'icône disparaît du pied de page." },
      { key: "reseauYoutube", label: "Lien YouTube", type: "url", half: true,
        help: "Adresse complète (https://…). Vide → l'icône disparaît du pied de page." },
    ],
  },
  {
    key: "directionGenerale",
    label: "Direction Générale",
    singular: "Direction Générale",
    icon: "UserCog",
    group: "Réglages",
    singleton: true,
    institutional: true,
    titleField: "directeur",
    accent: "#7C3AED",
    fields: [
      { key: "directeur", label: "Directeur Général", type: "i18n", required: true },
      { key: "titre", label: "Titre", type: "i18n" },
      { key: "photo", label: "Photo du Directeur Général", type: "media",
        help: "Portrait carré conseillé (au moins 300 × 300). Affiché en rond sur l'accueil, la Gouvernance et À propos. Vide → initiales." },
      { key: "tutelle", label: "Tutelle", type: "i18n-long",
        help: "Carte « Tutelle » de la page Gouvernance ; reprise sur la page À propos." },
      { key: "message", label: "Message du Directeur Général", type: "rich",
        help: "Discours / mot du DG affiché sur la page À propos. Laisser vide tant que le texte n'est pas fourni par l'ONEAD." },
    ],
  },
  {
    key: "chiffresCles",
    label: "Chiffres clés (patrimoine)",
    singular: "Chiffres clés",
    icon: "BarChart3",
    group: "Réglages",
    singleton: true,
    institutional: true,
    titleField: "productionJour",
    accent: "#0EA5A5",
    fields: [
      { key: "stationsPompage", label: "Stations de pompage", type: "number", half: true },
      { key: "reservoirsReprise", label: "Réservoirs de reprise", type: "number", half: true },
      { key: "chateauxEau", label: "Châteaux d'eau", type: "number", half: true },
      { key: "reservoirsStockage", label: "Réservoirs de stockage", type: "number", half: true },
      { key: "reseauEauKm", label: "Réseau eau (km)", type: "number", half: true },
      { key: "reseauAssainKm", label: "Réseau assainissement (km)", type: "number", half: true },
      { key: "productionJour", label: "Production/jour (capitale)", type: "text", half: true },
      { key: "productionRegions", label: "Production/jour (régions)", type: "text", half: true },
      { key: "besoinEstime", label: "Besoin estimé", type: "text", half: true },
      { key: "dessalementDoraleh", label: "Dessalement Doraleh", type: "text", half: true },
      { key: "stationEpurationDouda", label: "Épuration Douda", type: "text", half: true },
    ],
  },
  {
    key: "siteSettings",
    label: "Réglages du site",
    singular: "Réglages",
    icon: "Settings",
    group: "Réglages",
    singleton: true,
    institutional: true,
    titleField: "metaTitle",
    accent: "#64748B",
    fields: [
      { key: "metaTitle", label: "Titre SEO (accueil)", type: "text" },
      { key: "metaDescription", label: "Description SEO", type: "textarea" },
      { key: "abonnesActifs", label: "Abonnés actifs (couverture)", type: "number", half: true },
      { key: "meteoRessource", label: "Afficher le bandeau « Météo de la Ressource » (Actualités)", type: "boolean",
        help: "Bandeau « Niveau Alerte Modérée / Plan d'Économie Actif » en haut de la page Actualités & alertes. Masqué tant qu'il n'est pas relié au service de suivi de la ressource." },
      { key: "rechercheTravaux", label: "Afficher la recherche « Y a-t-il des travaux dans ma rue ? » (Actualités → Info-Réseau)", type: "boolean",
        help: "Recherche par quartier ou ville dans l'onglet Info-Réseau. À activer quand les coupures et travaux sont renseignés par zone." },
      { key: "compteurVisiteurs", label: "Afficher le nombre de visiteurs (pied de page)", type: "boolean", half: true,
        help: "Affiche « X visiteurs » en bas de toutes les pages du site." },
      { key: "compteurSeuil", label: "Seuil minimal d'affichage", type: "number", half: true,
        help: "Le nombre ne s'affiche qu'à partir de ce total de visiteurs (vide = dès le premier)." },
      { key: "marchesEmail", label: "Marchés — e-mail de contact", type: "text", half: true, placeholder: "achat@onead.dj",
        help: "Adresse affichée dans « Ressources officielles » de la page Marchés publics." },
      { key: "marchesPortailUrl", label: "Marchés — lien Portail national", type: "text", half: true, placeholder: "https://marchespublics.gouv.dj" },
      { key: "marchesAvisUrl", label: "Marchés — lien Avis ONEAD", type: "text", half: true, placeholder: "https://www.onead.dj/appel-doffres" },
    ],
  },
];

// Assistant NEA : réglages (stockés dans site_settings).
SINGLETONS.push({
  key: "assistant",
  label: "Assistant NEA — Réglages",
  singular: "Assistant NEA — Réglages",
  icon: "Sparkles",
  group: "Réglages",
  singleton: true,
  institutional: true,
  titleField: "assistantNom",
  accent: "#0877BE",
  fields: [
    { key: "assistantActif", label: "Assistant affiché sur le site", type: "boolean",
      help: "Décoché → la bulle de NEA disparaît du site." },
    { key: "assistantNom", label: "Nom de l'assistant", type: "text", required: true,
      help: "Affiché en haut de la fenêtre de discussion, dans toutes les langues." },
    { key: "assistantStatut", label: "Ligne sous le nom", type: "i18n",
      help: "Petite ligne affichée sous le nom (ex. « Assistant ONEAD · En ligne »)." },
    { key: "assistantAccueil", label: "Message d'accueil", type: "i18n-long",
      help: "Premier message de l'assistant à l'ouverture. Pensez à y reprendre le nom de l'assistant." },
    { key: "assistantRepli", label: "Message quand NEA ne sait pas répondre", type: "i18n-long",
      help: "Repères possibles : {telephone}, {email}, {siege}. La question est notée dans « Assistant NEA — Questions » pour compléter les réponses." },
    { key: "assistantSaisie", label: "Texte du champ de saisie", type: "i18n",
      help: "Texte grisé dans la zone où le visiteur écrit (ex. « Votre question… »)." },
  ],
});

// Espace Client & raccourcis de l'accueil : une seule page (stockés dans site_settings).
SINGLETONS.push({
  key: "espaceClient",
  label: "Espace Client & raccourcis",
  singular: "Espace Client & raccourcis",
  icon: "Link2",
  group: "Réglages",
  singleton: true,
  institutional: true,
  titleField: "espaceClientUrl",
  accent: "#0877BE",
  fields: [
    { key: "espaceClientLibelle", label: "Bouton « Espace Client » — texte du bouton", type: "i18n",
      help: "Affiché sur tous les boutons Espace Client du site (en-tête, accueil, Services, actualités)." },
    { key: "espaceClientUrl", label: "Bouton « Espace Client » — adresse du lien", type: "url", placeholder: "https://…",
      help: "Adresse de l'espace client ONEAD (https://…), ouverte dans un nouvel onglet. Laissée vide, les boutons Espace Client sont masqués." },
    { key: "raccourcisTitre", label: "Accueil, barre de raccourcis — titre", type: "i18n",
      help: "Titre de la barre de raccourcis de la page d'accueil (ex. « Je souhaite… »)." },
    { key: "raccourci1Libelle", label: "Raccourci 1 — texte", type: "i18n",
      help: "Ex. « Ouvrir un abonnement ». Ce raccourci mène toujours à la page Contact du portail." },
    { key: "raccourci2Libelle", label: "Raccourci 2 — texte", type: "i18n", help: "Ex. « Signaler une fuite »." },
    { key: "raccourci2Url", label: "Raccourci 2 — adresse du lien", type: "url", placeholder: "https://…",
      help: "Adresse https://, ouverte dans un nouvel onglet. Laissée vide, le raccourci mène à la page Contact." },
    { key: "raccourci3Libelle", label: "Raccourci 3 — texte", type: "i18n", help: "Ex. « Suivre une demande »." },
    { key: "raccourci3Url", label: "Raccourci 3 — adresse du lien", type: "url", placeholder: "https://…",
      help: "Adresse https://, ouverte dans un nouvel onglet. Laissée vide, le raccourci mène à l'espace client." },
  ],
});

export const ALL_COLLECTIONS: CollectionDef[] = [...COLLECTIONS];
export const ALL_ENTITIES: CollectionDef[] = [...ALL_COLLECTIONS, ...SINGLETONS];

export const byKey = (key: string): CollectionDef | undefined => ALL_ENTITIES.find((c) => c.key === key);

// Droit d'édition par collection (UI) : un éditeur (role='editor', non super) est en lecture seule
// sur l'institutionnel et n'édite ailleurs que ses propres lignes (cf. canEditRow). La RLS applique les mêmes règles.
export const canEdit = (def: CollectionDef, session: Session): boolean =>
  session.role === "admin" || !!session.isSuper || !def.institutional;
