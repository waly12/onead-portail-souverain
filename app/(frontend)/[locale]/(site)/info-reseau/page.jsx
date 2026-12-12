import { setRequestLocale } from "next-intl/server";
import InfoReseau from "@/views/public/InfoReseau";
import { pageMetadata } from "@/lib/seo";
import { getActualites, getIdentite, getZones } from "@/lib/content";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/info-reseau", "InfoReseau");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [interventions, identite, zones] = await Promise.all([
    getActualites(locale, { types: ["coupure", "maintenance"] }),
    getIdentite(locale),
    getZones(locale),
  ]);
  return <InfoReseau interventions={interventions} urgence={identite.telephoneUrgence} zones={zones} />;
}
