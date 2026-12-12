import { supabaseServer } from "@/lib/supabase/server";

/**
 * Bandeau défilant : actualités publiées, localisées, avec un niveau de gravité
 * dérivé du type et de la criticité, qui détermine la couleur du chip :
 *   info (vert) · perturbation (ambre) · coupure (orange) · urgence (rouge).
 * Base injoignable : liste vide. Réponse : { items: [{ id, titre, zone, severity }] }. Query : ?locale
 */
type Severity = "info" | "perturbation" | "coupure" | "urgence";
type TickerItem = { id: number | string; titre: string; zone?: string; severity: Severity };

function severityOf(type?: string | null, criticite?: string | null): Severity {
  const t = String(type ?? ""), c = String(criticite ?? "");
  if (c === "urgence" || t === "alerte") return "urgence";
  if (c === "coupure" || t === "coupure") return "coupure";
  if (c === "perturbation" || t === "maintenance") return "perturbation";
  return "info";
}
const pick = (v: unknown, locale: string): string => {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, string>;
  return o[locale] || o.fr || "";
};

async function dbActualites(locale: string): Promise<TickerItem[] | null> {
  if (!supabaseServer) return null;
  const { data, error } = await supabaseServer
    .from("actualite")
    .select("*")
    .is("deleted_at", null)
    .eq("statut", "publie")
    .order("date_publication", { ascending: false })
    .limit(5);
  if (error || !data) return null;
  return data.map((r) => ({
    id: String(r.id),
    titre: pick(r.titre, locale),
    zone: String(r.zone ?? ""),
    severity: severityOf(r.type, r.criticite),
  }));
}

export async function GET(request: Request) {
  const locale = (new URL(request.url).searchParams.get("locale") || "fr").trim();
  const items = await dbActualites(locale);
  return Response.json({ items: items ?? [] });
}
