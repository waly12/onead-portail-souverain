import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SITE_URL } from "./site";

const LOCALES = ["fr", "ar", "en"] as const;

export function alternatesFor(locale: string, path: string) {
  const rel = path === "/" ? "" : path;
  const languages: Record<string, string> = { "x-default": `${SITE_URL}/fr${rel}` };
  for (const l of LOCALES) languages[l] = `${SITE_URL}/${l}${rel}`;
  return { canonical: `${SITE_URL}/${locale}${rel}`, languages };
}

// Page statique : titre repris du heroTitle traduit, + canonical et hreflang.
export async function pageMetadata(locale: string, path: string, namespace: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace });
  const hero = t.has("heroTitle") ? t("heroTitle") : "";
  const title = hero ? `${hero} · ONEAD` : undefined;
  // Sous-titre en description, sauf s'il contient une variable : description du site par défaut.
  let description: string | undefined;
  if (t.has("heroSubtitle")) {
    const raw = t.raw("heroSubtitle");
    if (typeof raw === "string" && raw.trim() && !raw.includes("{")) description = t("heroSubtitle");
  }
  const alternates = alternatesFor(locale, path);
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates,
    openGraph: { ...(title ? { title } : {}), ...(description ? { description } : {}), url: alternates.canonical },
  };
}

// Fiche dynamique : contenu déjà résolu et localisé.
export function detailMetadata(locale: string, path: string, data: { title: string; description?: string; image?: string | null }): Metadata {
  const full = `${data.title} · ONEAD`;
  const alternates = alternatesFor(locale, path);
  return {
    title: full,
    ...(data.description ? { description: data.description } : {}),
    alternates,
    openGraph: { title: full, ...(data.description ? { description: data.description } : {}), url: alternates.canonical, ...(data.image ? { images: [{ url: data.image }] } : {}) },
  };
}
