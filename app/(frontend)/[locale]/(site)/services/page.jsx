import { setRequestLocale } from "next-intl/server";
import Services from "@/views/public/Services";
import { getServices } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/services", "ServicesPage");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const services = await getServices(locale);
  return <Services services={services} />;
}
