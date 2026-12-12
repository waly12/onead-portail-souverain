import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, Images, Calendar } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { sectionDir } from "@/i18n/dir";
import { supabaseServer } from "@/lib/supabase/server";
import { getAlbum } from "@/lib/content";
import { excerpt } from "@/components/RichText";
import { detailMetadata } from "@/lib/seo";
import MediaGallery from "@/components/MediaGallery";

// Page d'un album (galerie-dossier) : photos + vidéos de l'événement. ISR 60 s + rendu à
// la demande pour les nouveaux albums (dynamicParams) ; invalidation immédiate via /api/revalidate.
export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  if (supabaseServer) {
    const { data } = await supabaseServer.from("album").select("slug").is("deleted_at", null).eq("statut", "publie");
    if (data) return routing.locales.flatMap((locale) => data.filter((r) => r.slug).map((r) => ({ locale, slug: String(r.slug) })));
  }
  return [];
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const data = await getAlbum(slug, locale);
  if (!data) return {};
  const { album } = data;
  return detailMetadata(locale, "/medias/" + slug, { title: album.titre, description: album.description ? excerpt(album.description) : undefined, image: album.couverture });
}

export default async function AlbumPage({ params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const data = await getAlbum(slug, locale);
  if (!data) notFound();
  const { album, items } = data;
  const t = await getTranslations("Media");
  const dir = sectionDir(locale, "Media");

  return (
    <div dir={dir}>
      {/* Hero album */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/medias" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded">
            <ArrowLeft size={16} /> {t("backToMedia")}
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-4 backdrop-blur-sm">
            <Images size={14} /> {album.count} {t("items")}
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-3">{album.titre}</h1>
          {album.date ? (
            <p className="inline-flex items-center gap-1.5 text-white/75"><Calendar size={14} /> {album.date}</p>
          ) : null}
          {album.description ? (
            <p className="text-white/70 max-w-2xl text-lg mt-3 whitespace-pre-line">{album.description}</p>
          ) : null}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {items.length ? (
          <MediaGallery items={items} />
        ) : (
          <p className="text-center text-gray-500 py-16">{t("empty.hint")}</p>
        )}
      </section>
    </div>
  );
}
