import { setRequestLocale } from "next-intl/server";
import Contact from "@/views/public/Contact";
import { getIdentite, getZones } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/contact", "ContactPage");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const identite = await getIdentite(locale);
  const zones = await getZones(locale);
  return <Contact identite={identite} zones={zones} />;
}
