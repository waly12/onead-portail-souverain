import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { supabaseServer } from "@/lib/supabase/server";

// /sitemap.xml : pages statiques × 3 langues + fiches publiées (actualités, marchés, médias), avec hreflang.
// Les erreurs de base sont ignorées pour ne jamais casser le build.
const LOCALES = ["fr", "ar", "en"] as const;
const ROUTES = [
  "", "a-propos", "services", "projets", "actualites", "info-reseau",
  "marches-publics", "publications", "gouvernance", "medias", "kit-media", "faq",
  "contact", "accessibilite", "mentions-legales", "confidentialite",
] as const;

const urlFor = (locale: string, route: string) => `${SITE_URL}/${locale}${route ? `/${route}` : ""}`;
const altLanguages = (route: string) => Object.fromEntries(LOCALES.map((l) => [l, urlFor(l, route)]));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [];
  for (const route of ROUTES) {
    for (const locale of LOCALES) {
      entries.push({
        url: urlFor(locale, route),
        lastModified,
        changeFrequency: route === "" ? "daily" : "weekly",
        priority: route === "" ? 1 : 0.7,
        alternates: { languages: altLanguages(route) },
      });
    }
  }

  // Fiches dynamiques publiées.
  if (supabaseServer) {
    try {
      const { data } = await supabaseServer.from("actualite").select("id,updated_at").is("deleted_at", null).eq("statut", "publie");
      for (const r of data ?? []) {
        const route = `actualites/${r.id}`;
        const lm = r.updated_at ? new Date(r.updated_at) : lastModified;
        for (const locale of LOCALES) {
          entries.push({ url: urlFor(locale, route), lastModified: lm, changeFrequency: "weekly", priority: 0.6, alternates: { languages: altLanguages(route) } });
        }
      }
    } catch { /* base injoignable */ }

    try {
      const { data } = await supabaseServer.from("avis_marche").select("id").is("deleted_at", null);
      for (const r of data ?? []) {
        const route = `marches-publics/${r.id}`;
        for (const locale of LOCALES) {
          entries.push({ url: urlFor(locale, route), lastModified, changeFrequency: "weekly", priority: 0.6, alternates: { languages: altLanguages(route) } });
        }
      }
    } catch { /* base injoignable */ }

    try {
      const { data } = await supabaseServer.from("album").select("slug").is("deleted_at", null).eq("statut", "publie");
      for (const r of data ?? []) {
        if (!r.slug) continue;
        const route = `medias/${r.slug}`;
        for (const locale of LOCALES) {
          entries.push({ url: urlFor(locale, route), lastModified, changeFrequency: "weekly", priority: 0.6, alternates: { languages: altLanguages(route) } });
        }
      }
    } catch { /* base injoignable */ }
  }

  return entries;
}
