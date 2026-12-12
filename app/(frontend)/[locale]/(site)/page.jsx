import { setRequestLocale } from "next-intl/server";
import Homepage from "@/views/public/Homepage";
import { getActualites, getChiffres, getBonsGestes, getIdentite, getServices, getHeroGalerie, getSiteMeta, getPresentation, getZones } from "@/lib/content";
import { alternatesFor } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const m = await getSiteMeta();
  return { title: m.title, description: m.description, alternates: alternatesFor(locale, "/"), openGraph: { title: m.title, description: m.description, url: alternatesFor(locale, "/").canonical } };
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [actualites, chiffres, bonsGestes, identite, services, galerie, presentation, zones] = await Promise.all([
    getActualites(locale, { limit: 6 }),
    getChiffres(locale),
    getBonsGestes(locale),
    getIdentite(locale),
    getServices(locale),
    getHeroGalerie(locale),
    getPresentation(locale),
    getZones(locale),
  ]);
  return <Homepage actualites={actualites} chiffres={chiffres} bonsGestes={bonsGestes} identite={identite} services={services} galerie={galerie} presentation={presentation} nbZones={zones.length} />;
}
