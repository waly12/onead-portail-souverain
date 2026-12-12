import { setRequestLocale } from "next-intl/server";
import About from "@/views/public/About";
import { getIdentite, getStructure, getDgMessage, getHistorique, getMissions, getValeurs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/a-propos", "AboutPage");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [identite, structure, dgMessage, historique, missions, valeurs] = await Promise.all([
    getIdentite(locale),
    getStructure(locale),
    getDgMessage(locale),
    getHistorique(locale),
    getMissions(locale),
    getValeurs(locale),
  ]);
  return (
    <About
      identite={identite}
      structure={structure}
      dgMessage={dgMessage}
      historique={historique}
      missions={missions}
      valeurs={valeurs}
    />
  );
}
