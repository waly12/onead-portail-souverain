"use client";
import { useTranslations } from "next-intl";
import { useDir } from "@/i18n/useDir";
import { Link } from "@/i18n/navigation";
import { Images, ImageOff, FolderOpen, Palette, ArrowRight } from "lucide-react";
import MediaGallery from "@/components/MediaGallery";

// Médiathèque : albums (pages /medias/<slug>) puis médias sans album, affichés par MediaGallery.
export default function Medias({ items = [], albums = [] }) {
  const t = useTranslations("Media");
  const tk = useTranslations("KitMedia");
  const dir = useDir();
  const hasFlat = items.some((m) => m.type === "image" || m.type === "video");
  const hasAny = hasFlat || albums.length > 0;

  return (
    <div dir={dir("Media")}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-4 backdrop-blur-sm">
            <Images size={14} /> {t("badge")}
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-2xl text-lg">{t("heroSubtitle")}</p>
        </div>
      </section>

      {/* Kit média / Identité visuelle */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <Link
          href="/kit-media"
          className="group flex items-center gap-4 rounded-2xl border border-onead-secondary/40 bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_30%,#ffffff_80%,#f4fbff_100%)] p-5 shadow-sm hover-lift"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-onead-primary/10 text-onead-primary">
            <Palette size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-black text-onead-primary">{tk("cardTitle")}</p>
            <p className="text-sm text-gray-500">{tk("cardDesc")}</p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-onead-primary">
            {tk("cardCta")} <ArrowRight size={16} className="rtl:rotate-180 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!hasAny ? (
          <div className="text-center py-20 border border-dashed border-gray-200 rounded-3xl bg-gray-50/60">
            <div className="card-pop w-14 h-14 rounded-2xl bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 text-gray-400 flex items-center justify-center mx-auto mb-4">
              <ImageOff size={26} />
            </div>
            <h3 className="text-base font-bold text-onead-primary">{t("empty.title")}</h3>
            <p className="text-sm text-gray-500 mt-1">{t("empty.hint")}</p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Albums (dossiers) */}
            {albums.length > 0 ? (
              <div>
                <h2 className="mb-5 flex items-center gap-2 text-xl font-black text-onead-primary">
                  <FolderOpen size={20} /> {t("albumsHeading")}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {albums.map((a) => (
                    <Link
                      key={a.slug}
                      href={`/medias/${a.slug}`}
                      className="group overflow-hidden rounded-2xl border border-onead-secondary/40 bg-white shadow-sm hover-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary focus-visible:ring-offset-2"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                        {a.couverture ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={a.couverture} alt={a.titre} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-onead-primary/10 to-onead-secondary/10 text-onead-primary/60">
                            <FolderOpen size={34} />
                          </span>
                        )}
                        <span className="absolute end-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
                          <Images size={11} /> {a.count}
                        </span>
                      </div>
                      <div className="p-3">
                        <p className="truncate text-sm font-bold text-onead-primary">{a.titre}</p>
                        <p className="mt-0.5 text-xs text-gray-500">{a.date ? a.date : `${a.count} ${t("items")}`}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Médiathèque « vrac » (médias sans album) */}
            {hasFlat ? (
              <div>
                {albums.length > 0 ? (
                  <h2 className="mb-5 flex items-center gap-2 text-xl font-black text-onead-primary">
                    <Images size={20} /> {t("allMedia")}
                  </h2>
                ) : null}
                <MediaGallery items={items} showWip />
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
