import { pageActualites, formatDate, type NewsItem, type PageResult } from "@/lib/actualites";
import { supabaseServer } from "@/lib/supabase/server";

// Actualités publiées (hors corbeille), localisées (repli FR), paginées et filtrables.
// Query : ?page ?limit ?q ?type ?zone ?locale. Base injoignable : liste vide.
const pick = (v: unknown, locale: string): string => {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, string>;
  return o[locale] || o.fr || "";
};

async function dbActualites(locale: string): Promise<NewsItem[] | null> {
  if (!supabaseServer) return null;
  const { data, error } = await supabaseServer.from("actualite").select("*").is("deleted_at", null).eq("statut", "publie");
  if (error || !data) return null;
  return data.map((r) => ({
    id: String(r.id),
    titre: pick(r.titre, locale),
    type: String(r.type ?? "projet"),
    // Sans date_publication, created_at est utilisé pour conserver un tri chronologique correct.
    date: formatDate((r.date_publication ?? r.created_at) as string),
    description: pick(r.description, locale),
    zone: String(r.zone ?? ""),
    image: String(r.image ?? ""),
  }));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.max(1, parseInt(searchParams.get("limit") || "6", 10) || 6);
  const q = (searchParams.get("q") || "").trim();
  const type = (searchParams.get("type") || "").trim();
  const zone = (searchParams.get("zone") || "").trim();
  const locale = (searchParams.get("locale") || "fr").trim();
  const src = await dbActualites(locale);
  return Response.json(pageActualites(q, type, zone, page, limit, src ?? []) satisfies PageResult);
}
