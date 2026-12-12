"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { X, ChevronLeft, ChevronRight, Play } from "lucide-react";

// Extrait l'identifiant d'une vidéo YouTube depuis une URL (watch, youtu.be, embed, shorts) ou un ID brut.
function ytId(url) {
  const s = String(url ?? "").trim();
  const m = s.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{11}$/.test(s) ? s : "";
}

// Grille de médias : les photos s'ouvrent dans une visionneuse, les vidéos sur YouTube (nouvel onglet, sans intégration).
// `showWip` affiche la tuile « en cours ».
export default function MediaGallery({ items = [], showWip = false }) {
  const t = useTranslations("Media");
  const photos = items.filter((m) => m.type === "image");
  const videos = items
    .filter((m) => m.type === "video")
    .map((v) => ({ ...v, yt: ytId(v.src) }))
    .filter((v) => v.yt);
  const [broken, setBroken] = useState(() => new Set());
  const markBroken = (id) => setBroken((b) => (b.has(id) ? b : new Set(b).add(id)));
  const visible = photos.filter((m) => !broken.has(m.id));

  const [idx, setIdx] = useState(-1); // index ouvert dans la visionneuse (-1 = fermée)
  const close = () => setIdx(-1);
  const prev = () => setIdx((i) => (i - 1 + visible.length) % visible.length);
  const next = () => setIdx((i) => (i + 1) % visible.length);

  useEffect(() => {
    if (idx < 0) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, visible.length]);

  const shown = idx >= 0 ? visible[idx] : null;

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {visible.map((m, i) => (
          <button
            key={m.id}
            onClick={() => setIdx(i)}
            aria-label={m.alt || m.titre}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-onead-secondary/40 bg-gray-100 shadow-sm hover-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary focus-visible:ring-offset-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={m.src}
              alt={m.alt || m.titre}
              loading="lazy"
              decoding="async"
              onError={() => markBroken(m.id)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {(m.alt || m.titre) && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-3 text-start text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                {m.alt || m.titre}
              </span>
            )}
          </button>
        ))}
        {videos.map((v) => (
          <a
            key={v.id}
            href={`https://www.youtube.com/watch?v=${v.yt}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t("watch")} — ${v.alt || v.titre}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-onead-secondary/40 bg-gray-900 shadow-sm hover-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary focus-visible:ring-offset-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://img.youtube.com/vi/${v.yt}/hqdefault.jpg`} alt={v.alt || v.titre} loading="lazy" decoding="async" className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/55 text-white ring-2 ring-white/70 transition-transform group-hover:scale-110">
                <Play size={26} className="ms-1" fill="currentColor" />
              </span>
            </span>
            {(v.alt || v.titre) && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 text-start text-xs font-medium text-white">
                {v.alt || v.titre}
              </span>
            )}
          </a>
        ))}
        {showWip ? (
          <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-onead-primary/30 bg-onead-primary/[0.03] p-4 text-center">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-onead-primary/50" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-onead-primary" />
            </span>
            <span className="text-sm font-semibold text-onead-primary/80">{t("wip")}</span>
          </div>
        ) : null}
      </div>

      {/* Visionneuse (lightbox) */}
      {shown && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={t("viewerLabel")}
          onClick={close}
        >
          <button onClick={close} aria-label={t("close")} className="absolute top-4 end-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20">
            <X size={20} />
          </button>

          {visible.length > 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              aria-label={t("prev")}
              className="absolute start-3 sm:start-6 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          <figure onClick={(e) => e.stopPropagation()} className="flex max-h-[86vh] max-w-4xl flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shown.src} alt={shown.alt || shown.titre} className="max-h-[78vh] w-auto rounded-xl object-contain shadow-2xl" />
            {(shown.alt || shown.titre) && (
              <figcaption className="mt-3 max-w-2xl text-center text-sm text-white/80">{shown.alt || shown.titre}</figcaption>
            )}
            <span className="mt-1 text-xs text-white/40">{idx + 1} / {visible.length}</span>
          </figure>

          {visible.length > 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              aria-label={t("next")}
              className="absolute end-3 sm:end-6 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>
      )}
    </>
  );
}
