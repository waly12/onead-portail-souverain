import { setRequestLocale } from "next-intl/server";
import Medias from "@/views/public/Medias";
import { getMedias, getAlbums } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return pageMetadata(locale, "/medias", "Media");
}

export default async function Page({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [items, albums] = await Promise.all([getMedias(locale), getAlbums(locale)]);
  return <Medias items={items} albums={albums} />;
}
