import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import LegalCms from "@/components/public/LegalCms";
import { getPage } from "@/lib/content";
import { alternatesFor } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const page = await getPage("accessibilite", locale);
  if (!page) return {};
  return { title: `${page.titre} · ONEAD`, description: page.sousTitre || undefined, alternates: alternatesFor(locale, "/accessibilite") };
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const page = await getPage("accessibilite", locale);
  if (!page) notFound();
  return <LegalCms slug="accessibilite" page={page} />;
}
