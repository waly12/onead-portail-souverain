import { setRequestLocale } from "next-intl/server";
import Faq from "@/views/public/Faq";
import { getFaq } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/faq", "Faq");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const items = await getFaq(locale);
  return <Faq items={items} />;
}
