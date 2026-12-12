// Couche contenu de la vitrine : lecture Supabase, repli statique (stats.*) ou messages i18n.
// Les fonctions ne lèvent jamais d'erreur : la vitrine reste affichable même base injoignable.
import { getMessages } from "next-intl/server";
import type { Reponse } from "@/lib/assistant/moteur";

import {
  projets as projetsFr,
  patrimoine,
  bonsGestes as bonsGestesFr,
  identite as identiteFr,
  directionGenerale as dgFr,
  structure as structureFr,
  zones as zonesStatic,
} from "@/data/stats";
import { bonsGestesEn } from "@/data/stats.en";
import {
  type Locale,
  tr,
  withAr,
  merge,
  localizeLieu,
  localizeAgence,
  projetsAr,
  statutsAr,
  financementsAr,
  bonsGestesAr,
  identiteAr,
  directionGeneraleAr,
  structureAr,
  patrimoineAr,
} from "@/data/stats.ar";
import { supabaseServer } from "@/lib/supabase/server";
import { localizeCategorie } from "@/lib/hero-categories";
import { formatDate, type NewsItem } from "@/lib/actualites";

// Valeur multilingue → texte de la langue, repli FR.
type LT = Record<string, unknown> | null | undefined;
const pick = (v: LT, locale: Locale): string => {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, string>;
  return o[locale] || o.fr || "";
};
// Date ISO → dd/MM/yyyy (format des vues) ; sinon valeur brute.
const fmtDate = (v: unknown): string => {
  const s = String(v ?? "");
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : s;
};
async function sbRows(table: string, opts: { published?: boolean; order?: string; asc?: boolean } = {}): Promise<Record<string, unknown>[] | null> {
  if (!supabaseServer) return null;
  let q = supabaseServer.from(table).select("*").is("deleted_at", null);
  if (opts.published) q = q.eq("statut", "publie");
  q = q.order(opts.order ?? "ordre", { ascending: opts.asc ?? true });
  const { data, error } = await q;
  if (error || !data) return null;
  return data as Record<string, unknown>[];
}

// Zones & agences
// nom/agence : texte FR (localisé via dictionnaires) ou JSONB {fr,en,ar}. Repli statique si base vide.
// cle = nom FR de la zone (clé stable, comparée à la zone des coupures/maintenances).
export type ZoneVM = { cle: string; nom: string; agence: string; abonnes: number; statut: string; lat: number | null; lng: number | null };

// Coordonnée GPS valide ou null (champ vide en régie).
const coord = (v: unknown, max: number): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && Math.abs(n) <= max ? n : null;
};

const locZoneNom = (v: unknown, frKey: string, locale: Locale): string =>
  v && typeof v === "object" ? pick(v as LT, locale) : localizeLieu(String(v ?? frKey), locale);
const locZoneAgence = (v: unknown, frKey: string, frAgence: string, locale: Locale): string =>
  v && typeof v === "object" ? pick(v as LT, locale) : localizeAgence(frKey, String(v ?? frAgence), locale);

export async function getZones(locale: Locale): Promise<ZoneVM[]> {
  const rows = await sbRows("zone");
  const src = rows && rows.length
    ? rows.map((r) => ({
        nom: r.nom, agence: r.agence,
        frKey: typeof r.nom === "string" ? r.nom : String((r.nom as Record<string, unknown> | null)?.fr ?? ""),
        frAgence: typeof r.agence === "string" ? r.agence : "",
        abonnes: Number(r.abonnes ?? 0), statut: String(r.statut ?? "nominal"),
        lat: coord(r.lat, 90), lng: coord(r.lng, 180),
      }))
    : zonesStatic.map((z) => ({ nom: z.nom, agence: z.agence, frKey: z.nom, frAgence: z.agence, abonnes: z.abonnes, statut: z.statut, lat: z.lat, lng: z.lng }));
  return src.map((z) => ({
    cle: z.frKey,
    nom: locZoneNom(z.nom, z.frKey, locale),
    agence: locZoneAgence(z.agence, z.frKey, z.frAgence, locale),
    abonnes: z.abonnes,
    statut: z.statut,
    lat: z.lat,
    lng: z.lng,
  }));
}

// Médiathèque
// Pas de repli statique : galerie vide si la base est vide ou injoignable.
export type MediaVM = { id: string; titre: string; type: string; src: string; alt: string };

export async function getMedias(locale: Locale): Promise<MediaVM[]> {
  const rows = await sbRows("media", { order: "created_at", asc: false });
  if (!rows) return [];
  return rows
    // Uniquement les médias hors album (les autres s'affichent dans leur album).
    .filter((r) => String(r.chemin ?? "").trim() !== "" && r.album_id == null)
    .map((r) => ({
      id: String(r.id),
      titre: String(r.titre ?? ""),
      type: String(r.type ?? "image"),
      src: String(r.chemin ?? ""),
      alt: pick(r.alt as LT, locale) || String(r.titre ?? ""),
    }));
}

// Albums : photos et vidéos d'un événement, chacun avec sa page /medias/<slug>.
export type AlbumVM = { id: string; slug: string; titre: string; description: string; couverture: string; date: string; count: number };

export async function getAlbums(locale: Locale): Promise<AlbumVM[]> {
  const rows = await sbRows("album", { published: true, order: "ordre" });
  if (!rows) return [];
  // Nombre de médias par album, en une seule requête.
  const counts = new Map<string, number>();
  if (supabaseServer) {
    const { data } = await supabaseServer.from("media").select("album_id").is("deleted_at", null);
    for (const m of data ?? []) {
      const a = m.album_id ? String(m.album_id) : "";
      if (a) counts.set(a, (counts.get(a) ?? 0) + 1);
    }
  }
  return rows
    .filter((r) => String(r.slug ?? "").trim() !== "")
    .map((r) => ({
      id: String(r.id),
      slug: String(r.slug ?? ""),
      titre: pick(r.titre as LT, locale),
      description: pick(r.description as LT, locale),
      couverture: String(r.couverture ?? ""),
      date: fmtDate(r.date_album),
      count: counts.get(String(r.id)) ?? 0,
    }));
}

export async function getAlbum(slug: string, locale: Locale): Promise<{ album: AlbumVM; items: MediaVM[] } | null> {
  if (!supabaseServer) return null;
  const { data: a } = await supabaseServer.from("album").select("*").eq("slug", slug).is("deleted_at", null).eq("statut", "publie").maybeSingle();
  if (!a) return null;
  const { data: m } = await supabaseServer.from("media").select("*").eq("album_id", a.id).is("deleted_at", null).order("created_at", { ascending: false });
  const items: MediaVM[] = (m ?? [])
    .filter((r) => String(r.chemin ?? "").trim() !== "")
    .map((r) => ({
      id: String(r.id),
      titre: String(r.titre ?? ""),
      type: String(r.type ?? "image"),
      src: String(r.chemin ?? ""),
      alt: pick(r.alt as LT, locale) || String(r.titre ?? ""),
    }));
  return {
    album: {
      id: String(a.id),
      slug: String(a.slug ?? ""),
      titre: pick(a.titre as LT, locale),
      description: pick(a.description as LT, locale),
      couverture: String(a.couverture ?? ""),
      date: fmtDate(a.date_album),
      count: items.length,
    },
    items,
  };
}

// Galerie « À la une » (hero). Les alertes et coupures restent dans le bandeau défilant.
export type GalerieVM = { id: string; image: string; titre: string; lien: string; categorie: string; ts: string };

export async function getHeroGalerie(locale: Locale): Promise<GalerieVM[]> {
  const rows = await sbRows("hero_galerie", { published: true });
  if (!rows) return [];
  // Entrée multi-photos : un slide par visuel, titre/lien/badge partagés par défaut.
  const out: GalerieVM[] = [];
  for (const r of rows) {
    const entryTitre = pick(r.titre as LT, locale);
    const entryLien = String(r.lien ?? "") || "/actualites";
    const categorie = localizeCategorie(String(r.categorie ?? ""), locale); // valeur libre → affichée telle quelle
    const ts = String(r.created_at ?? ""); // le lot le plus récent démarre et reste affiché plus longtemps

    // Une photo peut avoir son propre titre/lien, sinon elle hérite de l'entrée ;
    // une photo stockée comme simple URL (string) hérite de tout.
    type Photo = { image: string; titre: string; lien: string };
    const photos: Photo[] = [];
    const main = String(r.image ?? "").trim();
    if (main) photos.push({ image: main, titre: entryTitre, lien: entryLien });
    const extra = Array.isArray(r.images) ? (r.images as unknown[]) : [];
    for (const x of extra) {
      if (typeof x === "string") {
        const img = x.trim();
        if (img) photos.push({ image: img, titre: entryTitre, lien: entryLien });
      } else if (x && typeof x === "object") {
        const o = x as { image?: unknown; titre?: unknown; lien?: unknown };
        const img = String(o.image ?? "").trim();
        if (!img) continue;
        const t = pick(o.titre as LT, locale);
        const l = String(o.lien ?? "").trim();
        photos.push({ image: img, titre: t || entryTitre, lien: l || entryLien });
      }
    }

    // Dédoublonnage par URL : la première occurrence est conservée.
    const seen = new Set<string>();
    let i = 0;
    for (const p of photos) {
      if (seen.has(p.image)) continue;
      seen.add(p.image);
      out.push({ id: `${r.id}-${i++}`, image: p.image, titre: p.titre, lien: p.lien, categorie, ts });
    }
  }
  return out;
}

// Mot du Directeur Général (singleton). Vide → section masquée.
export async function getDgMessage(locale: Locale): Promise<string> {
  if (!supabaseServer) return "";
  const { data } = await supabaseServer.from("direction_generale").select("message").eq("id", 1).maybeSingle();
  return pick(data?.message as LT, locale);
}

// Historique (singleton identite). Vide → texte par défaut de la page À propos.
export async function getHistorique(locale: Locale): Promise<string> {
  if (!supabaseServer) return "";
  const { data } = await supabaseServer.from("identite").select("historique").eq("id", 1).maybeSingle();
  return pick(data?.historique as LT, locale);
}

// Présentation (bloc « À propos » de l'accueil). Vide → texte par défaut.
export async function getPresentation(locale: Locale): Promise<string> {
  if (!supabaseServer) return "";
  const { data } = await supabaseServer.from("identite").select("presentation").eq("id", 1).maybeSingle();
  return pick(data?.presentation as LT, locale);
}

// Projets
export type ProjetVM = {
  id: number | string;
  titre: string;
  description: string;
  image: string;
  financement: string;
  statut: string; // libellé FR (clé couleurs/icônes de la vue)
  statutLabel: string; // libellé localisé (texte affiché)
  date: string;
  zone: string; // lieu localisé
  phare: boolean;
};

export async function getProjets(locale: Locale): Promise<ProjetVM[]> {
  const rows = await sbRows("projet");
  if (rows) {
    return rows.map((r) => {
      const statut = String(r.statut ?? "");
      return {
        id: String(r.id),
        titre: pick(r.titre as LT, locale),
        description: pick(r.description as LT, locale),
        image: String(r.image ?? ""),
        financement: tr(financementsAr, String(r.financement ?? ""), locale),
        statut,
        statutLabel: tr(statutsAr, statut, locale),
        date: String(r.date_periode ?? ""),
        zone: localizeLieu(String(r.zone ?? ""), locale),
        phare: Boolean(r.phare),
      };
    });
  }
  // Repli statique si base injoignable.
  return withAr(projetsFr, projetsAr, locale).map((p) => ({
    id: p.id,
    titre: p.titre,
    description: p.description,
    image: "",
    financement: tr(financementsAr, p.financement, locale),
    statut: p.statut,
    statutLabel: tr(statutsAr, p.statut, locale),
    date: p.date,
    zone: localizeLieu(p.zone, locale),
    phare: Boolean(p.phare),
  }));
}

// Bons gestes
export type BonGesteVM = { id: number | string; titre: string; desc: string; economie: string; icone: string };

// Économie FR → { ar, en }, appariée par valeur : la colonne `economie` est un texte FR
// non traduit et les ids en base diffèrent des ids statiques.
const ECONOMIE_L: Record<string, { ar: string; en: string }> = Object.fromEntries(
  bonsGestesFr
    .map((b) => [b.economie, { ar: bonsGestesAr[b.id]?.economie ?? b.economie, en: bonsGestesEn[b.id]?.economie ?? b.economie }])
    .filter(([, v]) => v),
);
const localizeEconomie = (fr: string, locale: Locale): string =>
  locale === "fr" ? fr : ECONOMIE_L[fr]?.[locale] ?? fr;

export async function getBonsGestes(locale: Locale): Promise<BonGesteVM[]> {
  const rows = await sbRows("bon_geste");
  if (rows) {
    return rows.map((r) => ({
      id: String(r.id),
      titre: pick(r.titre as LT, locale),
      desc: pick(r.description as LT, locale),
      economie: localizeEconomie(String(r.economie ?? ""), locale),
      icone: String(r.icone ?? ""),
    }));
  }
  return withAr(bonsGestesFr, bonsGestesAr, locale).map((b) => {
    const t = bonsGestesAr[b.id];
    return {
      id: b.id,
      titre: b.titre,
      desc: b.desc,
      economie: locale !== "fr" && t?.economie ? t.economie : b.economie,
      icone: b.icone,
    };
  });
}

// Identité + Direction générale
// Réseaux sociaux : liens par défaut si les colonnes reseau_* sont absentes de la base.
export type ReseauxVM = { facebook: string; x: string; youtube: string; linkedin: string };
const RESEAUX_DEFAUT: ReseauxVM = {
  facebook: "https://www.facebook.com/ONEAD.DJIBOUTI",
  x: "https://twitter.com/ONEAD_Djibouti",
  youtube: "https://www.youtube.com/@ONEADDjibouti",
  linkedin: "",
};
// Lien web valide ou vide.
const lienWeb = (v: unknown): string => {
  const s = String(v ?? "").trim();
  return /^https?:\/\/\S+$/i.test(s) ? s : "";
};

export type IdentiteVM = typeof identiteFr & {
  organisation: string | null; dg: typeof dgFr & { photo: string }; reseaux: ReseauxVM;
  piedDePage: string; // vide → texte par défaut du site
  horaires: string[]; // une ligne par créneau ; vide → horaires par défaut du site
};

// Champ multilingue {fr,en,ar} → texte de la langue, sinon repli.
// Une valeur en texte simple n'est utilisée que pour le FR.
function i18nText(v: unknown, locale: Locale, fb: string): string {
  if (typeof v === "string") return locale === "fr" && v.trim() ? v.trim() : fb;
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const s = String(o[locale] ?? "").trim();
  return s || fb;
}

export async function getIdentite(locale: Locale): Promise<IdentiteVM> {
  const base = merge(identiteFr, identiteAr, locale);
  const dg = { ...merge(dgFr, directionGeneraleAr, locale), photo: "" };
  let organisation: string | null = null;
  let reseaux: ReseauxVM = { ...RESEAUX_DEFAUT };
  let piedDePage = "";
  let horaires: string[] = [];
  // Coordonnées lues depuis le singleton « identite » si renseignées, sinon repli statique.
  if (supabaseServer) {
    const { data } = await supabaseServer.from("identite").select("siege, email, telephones, telephone_communication, site, app_mobile").eq("id", 1).maybeSingle();
    if (data) {
      const s = (v: unknown, fb: string) => (v == null || String(v).trim() === "" ? fb : String(v).trim());
      base.siege = s(data.siege, base.siege);
      base.email = s(data.email, base.email);
      base.telephoneCommunication = s(data.telephone_communication, base.telephoneCommunication);
      base.site = s(data.site, base.site);
      base.appMobile = s(data.app_mobile, base.appMobile);
      // Colonne `telephones` : chaîne « a ; b » → tableau.
      const tel = String(data.telephones ?? "").trim();
      if (tel) base.telephones = tel.split(/\s*;\s*/).map((x) => x.trim()).filter(Boolean);
    }
    // Requêtes séparées : une colonne absente ne prive pas le site des coordonnées ci-dessus.
    const { data: urgence } = await supabaseServer.from("identite").select("telephone_urgence").eq("id", 1).maybeSingle();
    if (urgence) base.telephoneUrgence = String(urgence.telephone_urgence ?? "").trim();
    const { data: noms } = await supabaseServer.from("identite").select("nom, sigle, plan").eq("id", 1).maybeSingle();
    if (noms) {
      base.nom = i18nText(noms.nom, locale, base.nom);
      base.sigle = i18nText(noms.sigle, locale, base.sigle);
      base.plan = i18nText(noms.plan, locale, base.plan);
    }
    const { data: textes } = await supabaseServer.from("identite").select("pied_de_page, horaires").eq("id", 1).maybeSingle();
    if (textes) {
      piedDePage = i18nText(textes.pied_de_page, locale, "");
      horaires = i18nText(textes.horaires, locale, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    }
    const { data: rs } = await supabaseServer.from("identite").select("reseau_facebook, reseau_x, reseau_youtube, reseau_linkedin").eq("id", 1).maybeSingle();
    if (rs) {
      reseaux = {
        facebook: lienWeb(rs.reseau_facebook),
        x: lienWeb(rs.reseau_x),
        youtube: lienWeb(rs.reseau_youtube),
        linkedin: lienWeb(rs.reseau_linkedin),
      };
    }
    const { data: legal } = await supabaseServer.from("identite").select("statut, creation, organisation").eq("id", 1).maybeSingle();
    if (legal) {
      base.statut = i18nText(legal.statut, locale, base.statut);
      base.creation = i18nText(legal.creation, locale, base.creation);
      organisation = i18nText(legal.organisation, locale, "") || null;
    }
    const { data: dgRow } = await supabaseServer.from("direction_generale").select("directeur, titre, tutelle, photo").eq("id", 1).maybeSingle();
    if (dgRow) {
      dg.directeur = i18nText(dgRow.directeur, locale, dg.directeur);
      dg.titre = i18nText(dgRow.titre, locale, dg.titre);
      dg.tutelle = i18nText(dgRow.tutelle, locale, dg.tutelle);
      dg.photo = String(dgRow.photo ?? "").trim();
    }
  }
  return { ...base, organisation, dg, reseaux, piedDePage, horaires };
}

// Chiffres clés
export type ChiffresVM = typeof patrimoine;

// Singleton `chiffres_cles` si renseigné, repli statique champ par champ.
export async function getChiffres(locale: Locale): Promise<ChiffresVM> {
  const base = { ...patrimoine };
  if (supabaseServer) {
    const { data } = await supabaseServer.from("chiffres_cles").select("*").eq("id", 1).maybeSingle();
    if (data) {
      const n = (v: unknown, fb: number) => (v == null || v === "" ? fb : Number(v));
      const s = (v: unknown, fb: string) => (v == null || String(v) === "" ? fb : String(v));
      base.stationsPompage = n(data.stations_pompage, patrimoine.stationsPompage);
      base.reservoirsReprise = n(data.reservoirs_reprise, patrimoine.reservoirsReprise);
      base.chateauxEau = n(data.chateaux_eau, patrimoine.chateauxEau);
      base.reservoirsStockage = n(data.reservoirs_stockage, patrimoine.reservoirsStockage);
      base.reseauEauKm = n(data.reseau_eau_km, patrimoine.reseauEauKm);
      base.reseauAssainKm = n(data.reseau_assain_km, patrimoine.reseauAssainKm);
      base.productionJour = s(data.production_jour, patrimoine.productionJour);
      base.productionRegions = s(data.production_regions, patrimoine.productionRegions);
      base.besoinEstime = s(data.besoin_estime, patrimoine.besoinEstime);
      base.dessalementDoraleh = s(data.dessalement_doraleh, patrimoine.dessalementDoraleh);
      base.stationEpurationDouda = s(data.station_epuration_douda, patrimoine.stationEpurationDouda);
    }
    // Abonnés actifs : réglage site_settings, repli statique.
    const { data: ss } = await supabaseServer.from("site_settings").select("abonnes_actifs").eq("id", 1).maybeSingle();
    if (ss?.abonnes_actifs != null && String(ss.abonnes_actifs).trim() !== "") base.abonnesActifs = Number(ss.abonnes_actifs);
  }
  const out = merge(base, patrimoineAr, locale);
  // Chiffres de production / capacité volontairement non exposés (ni affichés, ni transmis au client).
  out.productionJour = ""; out.productionRegions = ""; out.besoinEstime = ""; out.dessalementDoraleh = "";
  return out;
}

// Gouvernance (directions)
// type : « direction » ou « rattache » (service rattaché à la DG) ; services : un par ligne en régie.
export type DirectionVM = { direction: string; nom: string; role: string; responsable: string | null; photo: string; type: string; services: string[] };
const lignes = (v: string): string[] => v.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

export async function getStructure(locale: Locale): Promise<DirectionVM[]> {
  const rows = await sbRows("direction");
  if (rows) {
    return rows.map((r) => ({
      direction: String(r.sigle ?? ""),
      nom: pick(r.nom as LT, locale),
      role: pick(r.role as LT, locale),
      responsable: r.responsable ? String(r.responsable) : null,
      photo: String(r.photo ?? ""),
      type: r.type === "rattache" ? "rattache" : "direction",
      services: lignes(pick(r.services as LT, locale)),
    }));
  }
  return structureFr.map((s) => {
    const t = structureAr[s.direction];
    return {
      direction: s.direction,
      nom: locale !== "fr" && t?.nom ? t.nom : s.nom,
      role: locale !== "fr" && t?.role ? t.role : s.role,
      responsable: s.responsable,
      photo: "",
      type: "direction",
      services: [],
    };
  });
}

// Domaines dont le repli provient des messages i18n
type Msgs = Record<string, unknown>;
const asObj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const asArr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const S = (v: unknown): string => (v == null ? "" : String(v));

// Services
const SERVICES_FALLBACK = [
  { key: "eau", icone: "droplet" },
  { key: "assainissement", icone: "waves" },
  { key: "branchements", icone: "user-plus" },
  { key: "controle", icone: "flask" },
  { key: "facturation", icone: "credit-card" },
  { key: "maintenance", icone: "wrench" },
  { key: "client", icone: "headset" },
];
export type ServiceVM = { titre: string; description: string; icone: string; image: string };
export async function getServices(locale: Locale): Promise<ServiceVM[]> {
  const rows = await sbRows("service");
  if (rows) {
    return rows.map((r) => ({
      titre: pick(r.titre as LT, locale),
      description: pick(r.description as LT, locale),
      icone: String(r.icone ?? ""),
      image: String(r.image ?? ""),
    }));
  }
  const msgs = (await getMessages({ locale })) as Msgs;
  const items = asObj(asObj(msgs.ServicesPage).items);
  return SERVICES_FALLBACK.map((s) => {
    const it = asObj(items[s.key]);
    return { titre: S(it.title), description: S(it.desc), icone: s.icone, image: "" };
  });
}

// FAQ
export type FaqVM = { question: string; reponse: string };
export async function getFaq(locale: Locale): Promise<FaqVM[]> {
  const rows = await sbRows("faq", { published: true });
  if (rows) {
    return rows.map((r) => ({ question: pick(r.question as LT, locale), reponse: pick(r.reponse as LT, locale) }));
  }
  const msgs = (await getMessages({ locale })) as Msgs;
  return asArr(asObj(msgs.Faq).items).map((it) => {
    const o = asObj(it);
    return { question: S(o.q), reponse: S(o.a) };
  });
}

// Publications (par thème)
export type PubDoc = { title: string; desc: string; type: string; date: string; href?: string; exemple: boolean };
export type PubTheme = { key: string; title: string; docs: PubDoc[] };
const PUB_THEME_ORDER = ["rapport", "qualite", "marches", "pratiques"];
const THEME_MSG: Record<string, string> = { rapport: "rapports", qualite: "qualite", marches: "marches", pratiques: "pratiques" };
export async function getPublications(locale: Locale): Promise<PubTheme[]> {
  const msgs = (await getMessages({ locale })) as Msgs;
  const themesMsg = asObj(asObj(msgs.Publications).themes);
  const rows = await sbRows("publication");
  if (rows) {
    const byTheme = new Map<string, PubDoc[]>();
    for (const r of rows) {
      const theme = String(r.theme ?? "");
      const href = r.fichier ? String(r.fichier) : r.lien ? String(r.lien) : undefined;
      const doc: PubDoc = { title: pick(r.titre as LT, locale), desc: pick(r.description as LT, locale), type: "PDF", date: String(r.date_annee ?? ""), href, exemple: !href };
      if (!byTheme.has(theme)) byTheme.set(theme, []);
      byTheme.get(theme)!.push(doc);
    }
    return PUB_THEME_ORDER.filter((k) => byTheme.has(k)).map((k) => {
      const mk = THEME_MSG[k];
      return { key: mk, title: S(asObj(themesMsg[mk]).title), docs: byTheme.get(k)! };
    });
  }
  return Object.keys(themesMsg).map((k) => {
    const th = asObj(themesMsg[k]);
    return {
      key: k,
      title: S(th.title),
      docs: asArr(th.docs).map((dd) => {
        const o = asObj(dd);
        return { title: S(o.title), desc: S(o.desc), type: S(o.type), date: S(o.date), href: o.href ? S(o.href) : undefined, exemple: !o.href };
      }),
    };
  });
}

// Avis de marché
export type AvisDoc = { nom: string; url: string };
export type AvisVM = {
  id: string; objet: string; reference: string; typeMarche: string;
  financement: string; datePublication: string; dateLimite: string; statut: string;
  documents: AvisDoc[]; pieces: string; lien?: string;
};

// Ligne avis_marche vers AvisVM : `documents` (jsonb [{nom,url}]) forme le dossier,
// précédé du PDF de la colonne `fichier` s'il est renseigné.
function toAvis(r: Record<string, unknown>, locale: Locale): AvisVM {
  const docs: AvisDoc[] = Array.isArray(r.documents)
    ? (r.documents as unknown[]).map((d) => {
        const o = (d && typeof d === "object" ? d : {}) as { nom?: string; url?: string };
        return { nom: String(o.nom ?? ""), url: String(o.url ?? "") };
      }).filter((d) => d.url)
    : [];
  if (r.fichier && String(r.fichier).trim()) docs.unshift({ nom: "Dossier (PDF)", url: String(r.fichier) });
  return {
    id: String(r.id),
    objet: pick(r.objet as LT, locale),
    reference: String(r.reference ?? ""),
    typeMarche: String(r.type_marche ?? ""),
    financement: String(r.financement ?? ""),
    datePublication: fmtDate(r.date_publication),
    dateLimite: fmtDate(r.date_limite),
    statut: String(r.statut ?? "") || "ouvert",
    documents: docs,
    pieces: pick(r.pieces as LT, locale),
    lien: r.lien ? String(r.lien) : undefined,
  };
}

export async function getAvisMarche(locale: Locale): Promise<AvisVM[]> {
  const rows = await sbRows("avis_marche");
  if (rows) return rows.map((r) => toAvis(r, locale));
  const msgs = (await getMessages({ locale })) as Msgs;
  return asArr(asObj(msgs.MarchesPublics).avis).map((a, i) => {
    const o = asObj(a);
    return {
      id: String(i + 1), objet: S(o.objet), reference: "", typeMarche: "", financement: S(o.financement),
      datePublication: "", dateLimite: S(o.dateLimite), statut: S(o.statut) || "ouvert",
      documents: [], pieces: "", lien: o.lien ? S(o.lien) : undefined,
    };
  });
}

// Avis unique (fiche détail /marches-publics/[id]).
export async function getAvis(id: string, locale: Locale): Promise<AvisVM | null> {
  if (!supabaseServer) return null;
  const { data } = await supabaseServer.from("avis_marche").select("*").eq("id", id).is("deleted_at", null).maybeSingle();
  return data ? toAvis(data as Record<string, unknown>, locale) : null;
}

// Pages légales
export type PageVM = { badge: string; titre: string; sousTitre: string; contenu: string } | null;
// Page légale publiée et visible (Mentions légales, Confidentialité, Accessibilité) ; sinon null.
export async function getPage(slug: string, locale: Locale): Promise<PageVM> {
  if (!supabaseServer) return null;
  const { data } = await supabaseServer.from("page_legale").select("badge, titre, sous_titre, contenu, visible")
    .eq("slug", slug).is("deleted_at", null).eq("statut", "publie").maybeSingle();
  if (!data || data.visible === false) return null;
  return {
    badge: pick(data.badge as LT, locale),
    titre: pick(data.titre as LT, locale),
    sousTitre: pick(data.sous_titre as LT, locale),
    contenu: pick(data.contenu as LT, locale),
  };
}

// Pages légales visibles, pour les liens du pied de page.
export async function getLiensLegaux(locale: Locale): Promise<{ href: string; label: string }[]> {
  if (!supabaseServer) return [];
  const { data } = await supabaseServer.from("page_legale").select("slug, titre, visible")
    .is("deleted_at", null).eq("statut", "publie");
  const ordre = ["mentions-legales", "confidentialite", "accessibilite"];
  return (data ?? [])
    .filter((r) => r.visible !== false && ordre.includes(String(r.slug)))
    .sort((a, b) => ordre.indexOf(String(a.slug)) - ordre.indexOf(String(b.slug)))
    .map((r) => ({ href: "/" + r.slug, label: pick(r.titre as LT, locale) }));
}

// À propos — missions
const MISSIONS_FALLBACK = [
  { key: "production", icone: "droplet" }, { key: "distribution", icone: "target" }, { key: "qualite", icone: "shield" },
  { key: "clientele", icone: "users" }, { key: "assainissement", icone: "building2" }, { key: "modernisation", icone: "award" },
];
export type CardVM = { titre: string; description: string; icone: string };
export async function getMissions(locale: Locale): Promise<CardVM[]> {
  const rows = await sbRows("mission");
  if (rows) return rows.map((r) => ({ titre: pick(r.titre as LT, locale), description: pick(r.description as LT, locale), icone: String(r.icone ?? "") }));
  const msgs = (await getMessages({ locale })) as Msgs;
  const m = asObj(asObj(msgs.AboutPage).missions);
  return MISSIONS_FALLBACK.map((x) => { const it = asObj(m[x.key]); return { titre: S(it.title), description: S(it.desc), icone: x.icone }; });
}

// À propos — valeurs
const VALEURS_FALLBACK = [
  { key: "servicePublic", icone: "droplet" }, { key: "transparence", icone: "shield" },
  { key: "durabilite", icone: "globe" }, { key: "innovation", icone: "zap" },
];
export async function getValeurs(locale: Locale): Promise<CardVM[]> {
  const rows = await sbRows("valeur");
  if (rows) return rows.map((r) => ({ titre: pick(r.titre as LT, locale), description: pick(r.description as LT, locale), icone: String(r.icone ?? "") }));
  const msgs = (await getMessages({ locale })) as Msgs;
  const v = asObj(asObj(msgs.AboutPage).values);
  return VALEURS_FALLBACK.map((x) => { const it = asObj(v[x.key]); return { titre: S(it.title), description: S(it.desc), icone: x.icone }; });
}

// Textes de page saisis en régie, prioritaires sur les libellés i18n.
// Une valeur vide dans la langue courante est omise : la vue garde sa traduction (pas de FR sur /en ou /ar).
export async function getPageTexts(locale: Locale, groupe?: string): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const rows = await sbRows("page_text");
  if (!rows) return out;
  for (const r of rows) {
    if (groupe && String(r.groupe ?? "") !== groupe) continue;
    const o = (r.valeur && typeof r.valeur === "object" ? r.valeur : {}) as Record<string, string>;
    const s = o[locale] || "";
    if (s) out[String(r.cle)] = s;
  }
  return out;
}

// Assistant NEA : réglages (site_settings) et réponses publiées (assistant_reponse).
// Les repères {telephone}, {email} et {siege} sont remplacés par les coordonnées de la fiche Identité.
export type AssistantVM = {
  actif: boolean;
  nom: string | null;
  statut: string | null;
  accueil: string | null;
  repli: string | null;
  saisie: string | null;
  reponses: Reponse[];
};
export async function getAssistant(locale: Locale, identite: Pick<IdentiteVM, "telephones" | "email" | "siege">): Promise<AssistantVM> {
  const vide: AssistantVM = { actif: false, nom: null, statut: null, accueil: null, repli: null, saisie: null, reponses: [] };
  if (!supabaseServer) return vide;
  const reperes: Record<string, string> = {
    telephone: identite.telephones[0] ?? "",
    email: identite.email,
    siege: identite.siege,
  };
  const remplir = (s: string) => s.replace(/{(telephone|email|siege)}/g, (_m, k: string) => reperes[k] ?? "");
  const loc = (v: unknown) => remplir(pick(v as LT, locale).trim()) || null;

  const [{ data: reglages }, { data: lignes }] = await Promise.all([
    supabaseServer.from("site_settings")
      .select("assistant_actif, assistant_nom, assistant_statut, assistant_accueil, assistant_repli, assistant_saisie")
      .eq("id", 1).maybeSingle(),
    supabaseServer.from("assistant_reponse")
      .select("id, categorie, question, mots_cles, reponse, lien_libelle, lien_url, rapide, rapide_libelle")
      .eq("statut", "publie").is("deleted_at", null)
      .order("ordre", { ascending: true }),
  ]);
  if (!reglages) return vide;

  const reponses: Reponse[] = (lignes ?? []).map((r) => {
    const url = String(r.lien_url ?? "").trim();
    const libelle = loc(r.lien_libelle);
    return {
      id: String(r.id),
      categorie: String(r.categorie ?? ""),
      question: loc(r.question) ?? "",
      motsCles: pick(r.mots_cles as LT, locale).split(",").map((m) => m.trim()).filter(Boolean),
      reponse: loc(r.reponse) ?? "",
      lien: url && libelle ? { label: libelle, href: url } : null,
      rapide: r.rapide ? loc(r.rapide_libelle) ?? loc(r.question) : null,
    };
  }).filter((r) => r.question && r.reponse);

  return {
    actif: reglages.assistant_actif !== false,
    nom: String(reglages.assistant_nom ?? "").trim() || null,
    statut: loc(reglages.assistant_statut),
    accueil: loc(reglages.assistant_accueil),
    repli: loc(reglages.assistant_repli),
    saisie: loc(reglages.assistant_saisie),
    reponses,
  };
}

// Espace Client et raccourcis de l'accueil (site_settings). Libellé vide → null (traduction par défaut).
// Seules les URL https valides sont acceptées (bloque javascript:, http:…), sinon comportement par défaut.
export type LienVM = { label: string | null; url: string | null };
export type EspaceClientVM = { cta: LienVM; raccourcis: { titre: string | null; items: LienVM[] } };
const safeHttps = (v: unknown): string | null => {
  const s = String(v ?? "").trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    return u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
};
export async function getEspaceClient(locale: Locale): Promise<EspaceClientVM> {
  const none: LienVM = { label: null, url: null };
  const empty: EspaceClientVM = { cta: none, raccourcis: { titre: null, items: [none, none, none] } };
  if (!supabaseServer) return empty;
  const { data } = await supabaseServer.from("site_settings").select(
    "espace_client_libelle, espace_client_url, raccourcis_titre, raccourci1_libelle, raccourci1_url, raccourci2_libelle, raccourci2_url, raccourci3_libelle, raccourci3_url",
  ).eq("id", 1).maybeSingle();
  if (!data) return empty;
  const r = data as Record<string, unknown>;
  const loc = (v: unknown) => {
    const o = (v && typeof v === "object" ? v : {}) as Record<string, string>;
    return String(o[locale] ?? "").trim() || null;
  };
  return {
    cta: { label: loc(r.espace_client_libelle), url: safeHttps(r.espace_client_url) },
    raccourcis: {
      titre: loc(r.raccourcis_titre),
      items: [1, 2, 3].map((i) => ({ label: loc(r[`raccourci${i}_libelle`]), url: safeHttps(r[`raccourci${i}_url`]) })),
    },
  };
}

// Actualités publiées (hors corbeille), les plus récentes d'abord. Aucun contenu de repli :
// sans actualité en base, la liste est vide.
export async function getActualites(locale: Locale, opts: { limit?: number; types?: string[] } = {}): Promise<NewsItem[]> {
  if (!supabaseServer) return [];
  let q = supabaseServer.from("actualite").select("*").is("deleted_at", null).eq("statut", "publie");
  if (opts.types?.length) q = q.in("type", opts.types);
  const { data, error } = await q
    .order("date_publication", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(opts.limit ?? 100);
  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    titre: pick(r.titre as LT, locale),
    type: String(r.type ?? "actualite"),
    date: formatDate((r.date_publication ?? r.created_at) as string),
    description: pick(r.description as LT, locale),
    zone: String(r.zone ?? ""),
    image: String(r.image ?? ""),
  }));
}

// Compteur public de visiteurs (pied de page) : null si désactivé en régie ou sous le seuil.
// Le total est recalculé au plus une fois par heure.
export type CompteurVM = { total: number; depuis: string };
let compteurCache: { at: number; v: CompteurVM | null } | null = null;

// Blocs optionnels de la page Actualités, affichés seulement si activés en régie.
export async function getBlocsActualites(): Promise<{ meteo: boolean; rechercheTravaux: boolean }> {
  if (!supabaseServer) return { meteo: false, rechercheTravaux: false };
  const { data } = await supabaseServer.from("site_settings").select("meteo_ressource, recherche_travaux").eq("id", 1).maybeSingle();
  return { meteo: data?.meteo_ressource === true, rechercheTravaux: data?.recherche_travaux === true };
}

export async function getCompteurVisiteurs(): Promise<CompteurVM | null> {
  if (!supabaseServer) return null;
  const { data: st } = await supabaseServer.from("site_settings").select("compteur_visiteurs, compteur_seuil").eq("id", 1).maybeSingle();
  if (!st?.compteur_visiteurs) return null;
  if (!compteurCache || Date.now() - compteurCache.at > 3_600_000) {
    const { data } = await supabaseServer.rpc("total_visiteurs");
    const d = asObj(data);
    compteurCache = { at: Date.now(), v: d.depuis ? { total: Number(d.total) || 0, depuis: String(d.depuis) } : null };
  }
  const v = compteurCache.v;
  return v && v.total >= Number(st.compteur_seuil ?? 0) ? v : null;
}

// Métadonnées SEO du site (singleton site_settings), repli sur des valeurs institutionnelles.
export async function getSiteMeta(): Promise<{ title: string; description: string }> {
  const fb = {
    title: "ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti",
    description: "Portail officiel de l'ONEAD : eau potable, assainissement, services aux abonnés, actualités et qualité de l'eau en République de Djibouti.",
  };
  if (!supabaseServer) return fb;
  const { data } = await supabaseServer.from("site_settings").select("meta_title, meta_description").eq("id", 1).maybeSingle();
  return {
    title: data?.meta_title ? String(data.meta_title) : fb.title,
    description: data?.meta_description ? String(data.meta_description) : fb.description,
  };
}

// Contact « Marchés publics » (site_settings), repli si non renseigné ou base injoignable.
export async function getMarchesContact(): Promise<{ email: string; portailUrl: string; avisUrl: string }> {
  const fb = { email: "achat@onead.dj", portailUrl: "https://marchespublics.gouv.dj", avisUrl: "https://www.onead.dj/appel-doffres" };
  if (!supabaseServer) return fb;
  const { data } = await supabaseServer.from("site_settings").select("marches_email, marches_portail_url, marches_avis_url").eq("id", 1).maybeSingle();
  const pick = (v: unknown, f: string) => (v && String(v).trim() ? String(v).trim() : f);
  return {
    email: pick(data?.marches_email, fb.email),
    portailUrl: pick(data?.marches_portail_url, fb.portailUrl),
    avisUrl: pick(data?.marches_avis_url, fb.avisUrl),
  };
}
