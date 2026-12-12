import { setRequestLocale } from "next-intl/server";
import News from "@/views/public/News";
import { pageMetadata } from "@/lib/seo";
import { getActualites, getIdentite, getBlocsActualites } from "@/lib/content";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/actualites", "News");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [interventions, identite, blocs] = await Promise.all([
    getActualites(locale, { types: ["coupure", "maintenance"] }),
    getIdentite(locale),
    getBlocsActualites(),
  ]);
  return <News interventions={interventions} urgence={identite.telephoneUrgence} meteo={blocs.meteo} rechercheTravaux={blocs.rechercheTravaux} />;
}
