import { setRequestLocale } from "next-intl/server";
import MarchesPublics from "@/views/public/MarchesPublics";
import { getAvisMarche, getMarchesContact } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/marches-publics", "MarchesPublics");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [avis, contact] = await Promise.all([getAvisMarche(locale), getMarchesContact()]);
  return <MarchesPublics avis={avis} contact={contact} />;
}
