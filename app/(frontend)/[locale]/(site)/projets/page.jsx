import { setRequestLocale } from "next-intl/server";
import Projects from "@/views/public/Projects";
import { getProjets, getChiffres } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/projets", "ProjectsPage");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [projets, chiffres] = await Promise.all([
    getProjets(locale),
    getChiffres(locale),
  ]);
  return <Projects projets={projets} chiffres={chiffres} />;
}
