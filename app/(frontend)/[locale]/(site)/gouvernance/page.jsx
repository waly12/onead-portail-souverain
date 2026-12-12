import { setRequestLocale } from "next-intl/server";
import Gouvernance from "@/views/public/Gouvernance";
import { getIdentite, getStructure } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/gouvernance", "Gouvernance");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [identite, structure] = await Promise.all([getIdentite(locale), getStructure(locale)]);
  return <Gouvernance identite={identite} structure={structure} />;
}
