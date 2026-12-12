// Contenu initial du store local (repli hors ligne) ; owner null = contenu système.
// Champs traduisibles { fr, ar, en } : FR renseigné, AR/EN vides (traduits ensuite).
import type { Db, Row } from "./types";
import {
  actualites, projets, bonsGestes, zones,
  structure, identite, directionGenerale, patrimoine,
} from "@/data/stats";

const L = (fr: unknown) => ({ fr: String(fr ?? ""), ar: "", en: "" });
let _n = 0;
const sid = () => `seed-${(_n++).toString(36).padStart(3, "0")}`;

function rows(items: Record<string, unknown>[]): Row[] {
  const ts = "2026-01-01T00:00:00.000Z";
  return items.map((it) => ({
    ...it, id: sid(), owner: null, createdBy: null, updatedBy: null, createdAt: ts, updatedAt: ts, deletedAt: null,
  }));
}

const criticiteOf = (type: string) =>
  type === "coupure" ? "coupure" : type === "alerte" ? "urgence" : type === "maintenance" ? "perturbation" : "normal";

const SERVICES = [
  { titre: L("Eau potable"), description: L("Production, traitement et distribution d'eau potable sur tout le territoire national."), icone: "droplet", ordre: 1 },
  { titre: L("Assainissement"), description: L("Collecte et traitement des eaux usées, réseaux collectifs et stations d'épuration."), icone: "waves", ordre: 2 },
  { titre: L("Branchements"), description: L("Demande de raccordement au réseau d'eau potable, en ligne ou en agence."), icone: "user-plus", ordre: 3 },
  { titre: L("Contrôle qualité"), description: L("Analyses bactériologiques et physicochimiques conformes aux normes OMS."), icone: "flask", ordre: 4 },
  { titre: L("Facturation"), description: L("Relevé des compteurs, facturation mensuelle et règlement en agence."), icone: "credit-card", ordre: 5 },
  { titre: L("Service client"), description: L("Assistance téléphonique, formulaire de contact en ligne et 7 agences régionales."), icone: "headset", ordre: 6 },
];

const FAQ = [
  { question: L("Comment demander un branchement ?"), reponse: L("Rendez-vous dans l'une de nos agences régionales avec une pièce d'identité et un justificatif de propriété ou de location. Une étude technique et un devis précèdent la réalisation."), ordre: 1, statut: "publie" },
  { question: L("Comment payer ma facture ?"), reponse: L("Le règlement s'effectue dans l'une de nos agences. Votre compte abonné est accessible depuis l'espace client ONEAD."), ordre: 2, statut: "publie" },
  { question: L("Que faire en cas de fuite ?"), reponse: L("Fermez le compteur et contactez le service client. Une intervention est planifiée selon l'urgence."), ordre: 3, statut: "publie" },
  { question: L("L'eau du robinet est-elle potable ?"), reponse: L("Oui. La qualité est contrôlée en continu ; les résultats sont publiés dans la rubrique Qualité de l'eau."), ordre: 4, statut: "publie" },
];

const PUBLICATIONS = [
  { titre: L("Rapport d'activité 2025"), description: L("Bilan annuel de l'Office."), theme: "rapport", date: "2025", lien: "", ordre: 1 },
  { titre: L("Bulletin qualité de l'eau — T2 2026"), description: L("Synthèse des analyses trimestrielles."), theme: "qualite", date: "2026", lien: "", ordre: 2 },
];

const AVIS = [
  { objet: L("Fournitures & équipements — Usine de dessalement de Doraleh (Phase 2)"), financement: "UE / État", dateLimite: "2026-09-30", statut: "ouvert", lien: "", ordre: 1 },
  { objet: L("Travaux de pose de conduites — PERRAD II"), financement: "AFD / UE", dateLimite: "2026-08-15", statut: "ouvert", lien: "", ordre: 2 },
];

const PAGES = [
  { slug: "mentions-legales", titre: L("Mentions légales"), contenu: L("Ce site est édité par l'Office National de l'Eau et de l'Assainissement de Djibouti (ONEAD)."), statut: "publie" },
  { slug: "confidentialite", titre: L("Politique de confidentialité"), contenu: L("Nous traitons vos données dans le respect de la réglementation en vigueur."), statut: "publie" },
  { slug: "accessibilite", titre: L("Accessibilité numérique"), contenu: L("L'ONEAD s'engage pour un site accessible au plus grand nombre (WCAG 2.2 AA)."), statut: "publie" },
];

const MEDIAS = [
  { titre: "Station d'épuration de Douda", type: "image", chemin: "/news/douda.webp", alt: L("Station d'épuration de Douda") },
  { titre: "Usine de dessalement Doraleh", type: "image", chemin: "/news/doraleh.webp", alt: L("Usine de dessalement de Doraleh") },
  { titre: "Réseau de Balbala", type: "image", chemin: "/news/balbala.webp", alt: L("Travaux de réseau à Balbala") },
];

// Page « À propos » : missions, valeurs, textes de page
const MISSIONS = [
  { titre: L("Production d'eau potable"), description: L("Exploitation de 11 stations de pompage, 3 châteaux d'eau et de l'usine de dessalement de Doraleh (45 000 m³/jour)."), icone: "droplet", ordre: 1 },
  { titre: L("Distribution réseau"), description: L("Gestion de plus de 600 km de réseau de distribution pour acheminer l'eau potable dans les 7 régions du pays."), icone: "target", ordre: 2 },
  { titre: L("Qualité & Conformité OMS"), description: L("Analyses bactériologiques et physicochimiques régulières. Conformité aux normes internationales de l'OMS."), icone: "shield", ordre: 3 },
  { titre: L("Gestion clientèle"), description: L("Service commercial, facturation, recouvrement et gestion des contrats pour environ 57 083 abonnés."), icone: "users", ordre: 4 },
  { titre: L("Assainissement"), description: L("Collecte et traitement des eaux usées via les stations d'épuration de Douda (80 000 éq.-hab.) et Balbala."), icone: "building2", ordre: 5 },
  { titre: L("Modernisation (ONEAD 2035)"), description: L("Transformation stratégique avec Veolia/Seureca : digitalisation, réduction des pertes, renforcement des capacités."), icone: "award", ordre: 6 },
];

const VALEURS = [
  { titre: L("Service public"), description: L("L'eau est un droit fondamental pour chaque citoyen djiboutien."), icone: "droplet", ordre: 1 },
  { titre: L("Transparence"), description: L("Facturation claire, données accessibles, relation de confiance."), icone: "shield", ordre: 2 },
  { titre: L("Durabilité"), description: L("Dessalement, réutilisation des eaux, protection de l'environnement."), icone: "globe", ordre: 3 },
  { titre: L("Innovation"), description: L("ONEAD Mobile, digitalisation, contrat AEX avec Veolia."), icone: "zap", ordre: 4 },
];

const PAGE_TEXTS = [
  { cle: "about.hero.title", libelle: "À propos — Titre (hero)", groupe: "apropos", valeur: L("À propos de l'ONEAD"), ordre: 1 },
  { cle: "about.hero.subtitle", libelle: "À propos — Sous-titre (hero)", groupe: "apropos", valeur: L("{nom} — Au service des citoyens djiboutiens depuis 2006."), ordre: 2 },
  { cle: "about.history.title", libelle: "À propos — Titre « Notre histoire »", groupe: "apropos", valeur: L("Notre histoire"), ordre: 3 },
  { cle: "about.cards.siege", libelle: "À propos — Libellé « Siège »", groupe: "apropos", valeur: L("Siège social"), ordre: 4 },
  { cle: "about.cards.statut", libelle: "À propos — Libellé « Statut »", groupe: "apropos", valeur: L("Statut juridique"), ordre: 5 },
  { cle: "about.cards.direction", libelle: "À propos — Libellé « Direction »", groupe: "apropos", valeur: L("Direction Générale"), ordre: 6 },
  { cle: "about.cards.tutelle", libelle: "À propos — Libellé « Tutelle »", groupe: "apropos", valeur: L("Tutelle"), ordre: 7 },
  { cle: "about.cards.app", libelle: "À propos — Libellé « App »", groupe: "apropos", valeur: L("App Mobile"), ordre: 8 },
  { cle: "about.dgMessage.title", libelle: "À propos — Titre « Mot du DG »", groupe: "apropos", valeur: L("Le Mot du Directeur Général"), ordre: 9 },
  { cle: "about.structure.title", libelle: "À propos — Titre « Structure »", groupe: "apropos", valeur: L("Structure organisationnelle"), ordre: 10 },
  { cle: "about.missions.title", libelle: "À propos — Titre « Nos missions »", groupe: "apropos", valeur: L("Nos missions"), ordre: 11 },
  { cle: "about.values.title", libelle: "À propos — Titre « Nos valeurs »", groupe: "apropos", valeur: L("Nos valeurs"), ordre: 12 },
];

export function seedDb(): Db {
  return {
    actualites: rows((actualites as unknown as Record<string, unknown>[]).map((a) => ({
      titre: L(a.titre), description: L(a.description), type: a.type, zone: a.zone, date: a.date,
      criticite: criticiteOf(String(a.type)), dateFin: "", image: "", statut: "publie",
    }))),
    projets: rows((projets as unknown as Record<string, unknown>[]).map((p, i) => ({
      titre: L(p.titre), description: L(p.description), financement: p.financement, statut: p.statut,
      date: p.date, zone: p.zone, phare: !!p.phare, ordre: i + 1,
    }))),
    bonsGestes: rows((bonsGestes as unknown as Record<string, unknown>[]).map((b, i) => ({
      titre: L(b.titre), description: L(b.desc), economie: b.economie, icone: b.icone, ordre: i + 1,
    }))),
    services: rows(SERVICES),
    faq: rows(FAQ),
    publications: rows(PUBLICATIONS),
    avisMarche: rows(AVIS),
    zones: rows((zones as unknown as Record<string, unknown>[]).map((z, i) => ({
      nom: z.nom, agence: z.agence, abonnes: z.abonnes, lat: z.lat, lng: z.lng, statut: "nominal", ordre: i + 1,
    }))),
    gouvernance: rows((structure as unknown as Record<string, unknown>[]).map((s, i) => ({
      sigle: s.direction, nom: L(s.nom), responsable: s.responsable ?? "", role: L(s.role), ordre: i + 1,
    }))),
    pagesLegales: rows(PAGES),
    medias: rows(MEDIAS),
    missions: rows(MISSIONS),
    valeurs: rows(VALEURS),
    pageTexts: rows(PAGE_TEXTS),
  };
}

export function seedSingletons(): Record<string, Record<string, unknown>> {
  return {
    identite: { ...identite, telephones: (identite.telephones || []).join(" ; ") },
    directionGenerale: { ...directionGenerale },
    chiffresCles: { ...patrimoine },
    siteSettings: {
      metaTitle: "ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti",
      metaDescription: "Portail officiel de l'ONEAD : eau potable, assainissement, actualités et services aux usagers.",
      abonnesActifs: 48000,
    },
  };
}
