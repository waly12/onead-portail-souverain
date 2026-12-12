// Données de référence ONEAD (français, source unique des traductions stats.ar / stats.en).
// Sources : gouv.dj, pseau.org, veolia.com, afd.fr, lanation.dj, onead.app

// Direction générale
export const directionGenerale = {
  directeur: "Mohamed Fouad Abdo",
  titre: "Directeur Général",
  tutelle: "Ministère de l'Agriculture, de l'Eau, de la Pêche et de l'Élevage (MAEM)",
};

// Identité
export const identite = {
  nom: "Office National de l'Eau et de l'Assainissement de Djibouti",
  sigle: "ONEAD",
  statut: "Établissement Public à caractère Industriel et Commercial (EPIC)",
  creation: "Loi n°145/AN/06/5ème L du 1er juin 2006",
  siege: "Boulevard de la République, BP 1914 — Djibouti",
  telephones: ["+253 21 35 31 07", "+253 21 35 51 14"],
  telephoneCommunication: "+253 21 35 31 07",
  telephoneUrgence: "21 35 31 07",
  email: "oneadinfo@onead.dj",
  site: "www.onead.dj",
  appMobile: "ONEAD Mobile (Play Store & App Store)",
  plan: "ONEAD 2035 — Plan de transformation stratégique",
};

// Structure organisationnelle
export const structure: { direction: string; nom: string; responsable: string | null; role: string }[] = [
  { direction: "DG", nom: "Direction Générale", responsable: "Mohamed Fouad Abdo", role: "Coordination globale, stratégie, communication" },
  { direction: "DETE", nom: "Direction de l'Exploitation Technique de l'Eau", responsable: null, role: "Exploitation et maintenance des réseaux d'eau potable" },
  { direction: "DETA", nom: "Direction de l'Exploitation Technique de l'Assainissement", responsable: null, role: "Exploitation des réseaux et stations d'assainissement" },
  { direction: "DEP", nom: "Direction des Études et des Projets", responsable: null, role: "Études techniques, projets d'infrastructure" },
  { direction: "DC", nom: "Direction Commerciale", responsable: null, role: "Gestion clients, facturation, recouvrement" },
  { direction: "DRH", nom: "Direction des Ressources Humaines", responsable: null, role: "Gestion du personnel, formation" },
  { direction: "AC", nom: "Agence Comptable", responsable: null, role: "Gestion financière et comptable" },
];

// Patrimoine et infrastructures
export const patrimoine = {
  stationsPompage: 11,
  abonnesActifs: 57083,
  reservoirsReprise: 15,
  chateauxEau: 3,
  reservoirsStockage: 32,
  reseauEauKm: 600,      // réseau eau potable > 600 km
  reseauAssainKm: 38,     // réseau assainissement historique ~38 km + extensions
  productionJour: "52 250",  // m³/jour pour la capitale
  productionRegions: "7 000", // m³/jour pour les 5 régions
  besoinEstime: "60 000 à 100 000 m³/jour", // besoin Djibouti-ville
  dessalementDoraleh: "45 000 m³/jour (capacité finale)",
  stationEpurationDouda: "80 000 éq.-habitants",
};

// Zones et agences : repli si la table `zone` est vide ou injoignable (cf. getZones).
// statut réseau : "normal" | "perturbation" | "coupure".
export const zones = [
  { nom: "Djibouti-ville", abonnes: 22000, agence: "Agence Centrale", lat: 11.5886, lng: 43.1456, statut: "normal" },
  { nom: "Balbala", abonnes: 14500, agence: "Agence Balbala", lat: 11.5600, lng: 43.1300, statut: "perturbation" },
  { nom: "Arta", abonnes: 3800, agence: "Agence Arta", lat: 11.5218, lng: 42.8474, statut: "coupure" },
  { nom: "Ali Sabieh", abonnes: 2800, agence: "Agence Ali Sabieh", lat: 11.1553, lng: 42.7128, statut: "normal" },
  { nom: "Dikhil", abonnes: 2100, agence: "Agence Dikhil", lat: 11.1092, lng: 42.3706, statut: "normal" },
  { nom: "Tadjourah", abonnes: 1600, agence: "Agence Tadjourah", lat: 11.7831, lng: 42.8828, statut: "normal" },
  { nom: "Obock", abonnes: 1200, agence: "Agence Obock", lat: 11.9681, lng: 43.2903, statut: "normal" },
];

// Projets structurants 2024-2026 (sources : onead.dj, afd.fr, espelia.fr)
export const projets = [
  {
    id: 1,
    titre: "Programme PROSPERO — Appui stratégique à l'ONEAD",
    description: "Programme global financé par l'AFD et l'UE visant la transformation de l'ONEAD en entreprise publique de référence. Inclut le contrat AEX (Seureca/Veolia, OIEau, Insuco), le renforcement institutionnel (Espelia/Artelia), et le Contrat d'Objectifs et de Performance (COP) avec l'État.",
    financement: "AFD / Union Européenne",
    statut: "En cours",
    date: "2020-2029",
    zone: "National",
    phare: true,
  },
  {
    id: 2,
    titre: "Contrat AEX — Transformation opérationnelle ONEAD",
    description: "Contrat d'Assistant à l'Exploitant (5 ans, démarré oct. 2024). Groupement Seureca/Veolia + OIEau + Insuco. Rémunération indexée sur 7 critères de performance (techniques, financiers, sociaux, environnementaux). Objectifs : réduire les pertes réseau, digitaliser la gestion, moderniser la maintenance.",
    financement: "AFD / UE",
    statut: "En cours",
    date: "Oct. 2024 — 2029",
    zone: "National",
  },
  {
    id: 3,
    titre: "PERRAD II — Extension assainissement Djibouti-ville",
    description: "Pose de 20 km de conduites d'assainissement collectif pour les quartiers 5, 6, 7, 7-bis et Cité Stade (Boulaos). Raccordement de 30 000 personnes au réseau collectif.",
    financement: "AFD / Union Européenne",
    statut: "En cours",
    date: "2025-2027",
    zone: "Djibouti-ville",
  },
  {
    id: 4,
    titre: "Projet FADES — Phase III",
    description: "Troisième phase de réhabilitation et d'extension du système d'alimentation en eau potable de la ville de Djibouti. Renforcement des infrastructures de captage, stockage et distribution.",
    financement: "Fonds Arabe (FADES) / État",
    statut: "En cours",
    date: "2024-2027",
    zone: "Djibouti-ville",
  },
  {
    id: 5,
    titre: "Station d'épuration de Douda — Phase 2",
    description: "Doublement de la capacité de traitement : 80 000 équivalents-habitants. Réutilisation des eaux traitées pour l'irrigation de 400+ hectares agricoles.",
    financement: "AFD / UE / Stéréau",
    statut: "Inaugurée",
    date: "Juin 2025",
    zone: "Douda",
  },
  {
    id: 6,
    titre: "STEP de Balbala — 30 000 EH",
    description: "Station opérationnelle desservant Hodan 1 et 2, cités Luxembourg et Cheikh Osman. Capacité de 30 000 équivalents-habitants. Amélioration de la couverture assainissement de Balbala.",
    financement: "État / AFD",
    statut: "Opérationnelle",
    date: "Juillet 2024",
    zone: "Balbala",
  },
  {
    id: 7,
    titre: "Usine de dessalement de Doraleh — Phase 2",
    description: "Extension à 45 000 m³/jour de capacité de production d'eau potable par dessalement. Conduite de raccordement de 8,5 km (Ø700mm) + réservoir 5 000 m³.",
    financement: "UE / État / Eiffage",
    statut: "En cours",
    date: "2024-2027",
    zone: "Doraleh",
  },
  {
    id: 8,
    titre: "Projet PEPER — Performance eau potable en régions",
    description: "Amélioration de l'accès à l'eau potable dans les 5 régions de l'intérieur : réhabilitation des forages, extension des réseaux ruraux, renforcement des capacités de stockage.",
    financement: "AFD / UE",
    statut: "En cours",
    date: "2024-2028",
    zone: "Régions",
  },
  {
    id: 9,
    titre: "Mini STEP — 10 000 EH",
    description: "Mini station d'épuration des eaux usées d'une capacité de 10 000 équivalents-habitants pour les zones à urbanisation progressive.",
    financement: "État",
    statut: "Planifié",
    date: "2026-2028",
    zone: "Djibouti-ville",
  },
  {
    id: 10,
    titre: "Collecteur eaux usées — Balbala Sud",
    description: "Réalisation d'un collecteur principal d'eaux usées pour le secteur sud de Balbala. Raccordement au réseau d'assainissement collectif pour améliorer les conditions sanitaires.",
    financement: "État / AFD",
    statut: "Planifié",
    date: "2026-2029",
    zone: "Balbala",
  },
];

// Actualités et alertes (données statiques de repli)
export interface Actualite {
  id: number;
  titre: string;
  type: string;
  date: string;
  description: string;
  zone: string;
}

export const actualites: Actualite[] = [
  { id: 1, titre: "Inauguration Phase 2 — Station d'épuration de Douda", type: "projet", date: "15/06/2025", description: "La deuxième phase de la station d'épuration de Douda a été inaugurée, doublant la capacité à 80 000 éq.-habitants. Réutilisation des eaux traitées pour l'irrigation de 400 hectares.", zone: "Douda" },
  { id: 2, titre: "Lancement des travaux PERRAD — Quartiers 5, 6 et 7", type: "projet", date: "10/06/2025", description: "20 km de nouvelles conduites d'assainissement pour connecter 30 000 personnes au réseau collectif dans les quartiers de Boulaos.", zone: "Djibouti-ville" },
  { id: 3, titre: "Programme PROSPERO — Un nouveau souffle pour l'ONEAD", type: "projet", date: "01/01/2025", description: "Le programme PROSPERO, financé par l'AFD et l'UE, accompagne la transformation de l'ONEAD avec le contrat AEX (Veolia/Seureca), le renforcement institutionnel (Espelia) et 7 KPIs de performance.", zone: "National" },
  { id: 4, titre: "Station d'épuration de Balbala — Opérationnelle", type: "projet", date: "01/07/2024", description: "La nouvelle station de Balbala est désormais opérationnelle, desservant les quartiers Hodan 1 et 2, cités Luxembourg et Cheikh Osman.", zone: "Balbala" },
  { id: 5, titre: "Contrat AEX — Transformation ONEAD", type: "projet", date: "15/12/2024", description: "Démarrage du programme quinquennal d'accompagnement par Seureca/Veolia pour la modernisation de l'ONEAD. Objectif : améliorer la performance globale et digitaliser le service.", zone: "National" },
  { id: 6, titre: "DG Mohamed Fouad Abdo — Commandeur de l'Ordre du 27 Juin", type: "institutionnel", date: "01/07/2025", description: "Le Directeur Général de l'ONEAD, M. Mohamed Fouad Abdo, a été élevé au grade de Commandeur dans l'Ordre National du 27 Juin en reconnaissance de son engagement.", zone: "National" },
  { id: 7, titre: "Usine de dessalement Doraleh — Extension en cours", type: "projet", date: "01/03/2025", description: "La phase 2 de l'usine de dessalement vise une capacité finale de 45 000 m³/jour pour renforcer l'indépendance hydrique du pays.", zone: "Doraleh" },
  { id: 8, titre: "Maintenance réseau — Balbala Q7", type: "maintenance", date: "28/06/2026", description: "Travaux de maintenance préventive sur le réseau de distribution d'eau potable du quartier 7 de Balbala. Coupure d'eau prévue de 6h à 12h.", zone: "Balbala" },
  { id: 9, titre: "Coupure programmée — Secteur Arta", type: "coupure", date: "30/06/2026", description: "Coupure d'eau programmée pour raccordement de nouvelles conduites. Durée estimée : 8h. Camions-citernes mis à disposition.", zone: "Arta" },
  { id: 10, titre: "Qualité de l'eau — Rapport Juin 2026", type: "qualite", date: "25/06/2026", description: "Les résultats des analyses bactériologiques et physicochimiques confirment la conformité aux normes OMS pour l'ensemble du réseau de Djibouti-ville.", zone: "Djibouti-ville" },
  { id: 11, titre: "Alerte sécheresse — Plan d'économie d'eau activé", type: "alerte", date: "10/07/2026", description: "Face à la baisse du niveau des nappes, l'ONEAD active son plan d'économie. Usage responsable recommandé ; des restrictions ponctuelles en journée sont possibles sur certains secteurs.", zone: "National" },
];

export const actualiteTypeColors: Record<string, string> = {
  // Éditorial : couleurs de la charte uniquement ; rouge/orange réservés aux natures réseau ci-dessous.
  actualite: "bg-blue-100 text-blue-700",      // bleu (onead-primary)
  visite: "bg-sky-100 text-sky-700",           // azur (onead-secondary)
  inauguration: "bg-emerald-100 text-emerald-700", // vert (onead-green)
  forum: "bg-blue-50 text-blue-700",           // bleu clair
  maintenance: "bg-amber-100 text-amber-700",
  coupure: "bg-red-100 text-red-700",
  projet: "bg-blue-100 text-blue-700",
  qualite: "bg-emerald-100 text-emerald-700",
  institutionnel: "bg-purple-100 text-purple-700",
  alerte: "bg-rose-100 text-rose-700",
  evenement: "bg-indigo-100 text-indigo-700",
  communique: "bg-slate-100 text-slate-700",
  recrutement: "bg-teal-100 text-teal-700",
  "appel-offres": "bg-orange-100 text-orange-700",
};


// Bons gestes (source : onead.dj/les-bonnes-gestes)
export const bonsGestes = [
  { id: 1, titre: "Fermez le robinet", desc: "Ne laissez pas couler l'eau pendant le brossage des dents ou le savonnage. Économie : jusqu'à 12 litres/minute.", economie: "12 L/min", icone: "droplet" },
  { id: 2, titre: "Douche plutôt que bain", desc: "Une douche de 5 minutes consomme 60 litres, un bain 150 à 200 litres.", economie: "100 L", icone: "shower" },
  { id: 3, titre: "Réparez les fuites", desc: "Un robinet qui goutte gaspille jusqu'à 120 litres par jour, soit 43 m³ par an.", economie: "43 m³/an", icone: "wrench" },
  { id: 4, titre: "Arrosez intelligemment", desc: "Arrosez le soir ou tôt le matin pour réduire l'évaporation. Utilisez un système goutte-à-goutte.", economie: "50%", icone: "sun" },
  { id: 5, titre: "Utilisez un récipient", desc: "Pour laver fruits et légumes, utilisez une bassine plutôt que l'eau courante.", economie: "10 L", icone: "bowl" },
  { id: 6, titre: "Vérifiez votre compteur", desc: "Relevez votre compteur le soir et le matin. Si le chiffre change sans consommation, vous avez une fuite.", economie: "Détection", icone: "gauge" },
];
