import { setRequestLocale } from "next-intl/server";
import KitMedia from "@/views/public/KitMedia";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const titles = {
    fr: "Kit média & charte graphique — ONEAD",
    en: "Media kit & brand guidelines — ONEAD",
    ar: "الحقيبة الإعلامية والميثاق البصري — ONEAD",
  };
  const descs = {
    fr: "Logos officiels, palette de couleurs, typographie et règles d'usage de la marque ONEAD.",
    en: "Official logos, colour palette, typography and brand usage guidelines of ONEAD.",
    ar: "الشعارات الرسمية ولوحة الألوان والخطوط وقواعد استخدام علامة ONEAD.",
  };
  return { title: titles[locale] || titles.fr, description: descs[locale] || descs.fr };
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <KitMedia />;
}
