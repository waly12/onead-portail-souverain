import { setRequestLocale } from "next-intl/server";
import Publications from "@/views/public/Publications";
import { getPublications } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/publications", "Publications");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const themes = await getPublications(locale);
  return <Publications themes={themes} />;
}
