// Correspondance registre (camelCase) ↔ base (snake_case), en un seul endroit.
// Module pur, sans dépendance client : importable par db.ts et par les tests Node.
import type { Row } from "./types";
import { byKey } from "./registry";

// Collection → table SQL
export const TABLE: Record<string, string> = {
  heroGalerie: "hero_galerie",
  albums: "album",
  actualites: "actualite", projets: "projet",
  bonsGestes: "bon_geste", services: "service", faq: "faq", publications: "publication",
  avisMarche: "avis_marche", assistantReponses: "assistant_reponse", messagesContact: "message_contact",
  zones: "zone", gouvernance: "direction", pagesLegales: "page_legale", medias: "media",
  missions: "mission", valeurs: "valeur", pageTexts: "page_text",
  identite: "identite", directionGenerale: "direction_generale", chiffresCles: "chiffres_cles",
  siteSettings: "site_settings",
  assistant: "site_settings", // singleton « Assistant NEA — Réglages » : colonnes assistant_* de site_settings
  espaceClient: "site_settings", // singleton « Espace Client & raccourcis » : colonnes espace_client_* / raccourci* de site_settings
};
// Champ « date » du registre : colonne propre à chaque collection.
export const DATE_COL: Record<string, string> = {
  actualites: "date_publication", projets: "date_periode", publications: "date_annee",
};

export const camelToSnake = (s: string) => s.replace(/[A-Z]/g, (m) => "_" + m.toLowerCase());
const snakeToCamel = (s: string) => s.replace(/_([a-z])/g, (_m, c: string) => c.toUpperCase());
const META = new Set(["id", "owner_id", "created_by", "updated_by", "created_at", "updated_at", "deleted_at"]);

// DB → Row (shape attendue par les composants)
export function rowFromDb(col: string, r: Record<string, unknown>): Row {
  const dateCol = DATE_COL[col];
  const out: Record<string, unknown> = {
    id: r.id,
    owner: r.owner_id ?? null,
    createdBy: r.created_by ?? null,
    updatedBy: r.updated_by ?? null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at ?? null,
  };
  for (const [k, v] of Object.entries(r)) {
    if (META.has(k)) continue;
    if (dateCol && k === dateCol) out.date = v;
    else out[snakeToCamel(k)] = v;
  }
  return out as Row;
}

// Row/form → colonnes DB (avec typage depuis le registre)
const IGNORED = new Set(["id", "owner", "createdBy", "updatedBy", "createdAt", "updatedAt", "deletedAt"]);
// Types dont un champ vidé est mis à null à l'UPDATE. number / select / boolean sont exclus :
// colonnes NOT NULL avec défaut ou CHECK (ordre, statut, criticite), toujours renseignées.
const CLEARABLE = new Set(["text", "textarea", "rich", "url", "date", "media", "docs"]);
export function toDbFields(
  col: string,
  data: Record<string, unknown>,
  mode: "insert" | "update" = "insert",
): Record<string, unknown> {
  const def = byKey(col);
  const typeOf = (key: string) => def?.fields.find((f) => f.key === key)?.type;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (IGNORED.has(k) || META.has(k)) continue;
    const column = k === "date" && DATE_COL[col] ? DATE_COL[col] : camelToSnake(k);
    if (v === "" || v == null) {
      // INSERT : champ omis, la colonne prend son défaut (statut='brouillon', ordre=0…).
      // UPDATE : null si le type est effaçable (jamais "", pour respecter les CHECK), sinon omis.
      if (mode === "update" && CLEARABLE.has(typeOf(k) ?? "")) out[column] = null;
      continue;
    }
    out[column] = typeOf(k) === "number" ? Number(v) : v;
  }
  return out;
}

export function singletonFromDb(r: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(r)) {
    if (k === "id" || k === "updated_at" || k === "updated_by") continue;
    out[snakeToCamel(k)] = v;
  }
  return out;
}
