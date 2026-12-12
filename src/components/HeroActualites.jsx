"use client";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

// Carrousel « à la une » du hero, alimenté par `hero_galerie` ; un clic ouvre la page du champ `lien`.
// Auto-défilement : pause au survol/focus, bouton pause, inactif si prefers-reduced-motion.

function Slide({ item, readMore, active }) {
  const [imgOk, setImgOk] = useState(true);
  return (
    <Link
      to={item.lien || "/actualites"}
      aria-hidden={active ? undefined : true}
      tabIndex={active ? 0 : -1}
      className={`absolute inset-0 block overflow-hidden bg-gradient-to-br from-onead-primary to-onead-secondary transition-opacity duration-700 ${
        active ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {item.image && imgOk && (
        <img src={item.image} alt="" loading="lazy" onError={() => setImgOk(false)} className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        {item.categorie && (
          <span className="inline-block rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-bold text-onead-primary">{item.categorie}</span>
        )}
        <h3 className="mt-3 line-clamp-2 text-lg font-black leading-snug text-white drop-shadow">{item.titre}</h3>
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-white/90">
          {readMore} <ArrowRight size={13} />
        </span>
      </div>
    </Link>
  );
}

export default function HeroActualites({ items = [], readMore = "Lire la suite", viewAll = "Voir toute l'actualité" }) {
  // L'entrée la plus récente passe en tête quel que soit son `ordre` et reste affichée plus longtemps.
  // Le max est calculé avant la limite à 6, sinon elle pourrait être écartée.
  const expanded = items.filter((a) => a && a.id && a.image);
  const newestTs = expanded.reduce((m, s) => (s.ts && s.ts > m ? s.ts : m), "");
  const slides = (newestTs
    ? [...expanded.filter((s) => s.ts === newestTs), ...expanded.filter((s) => s.ts !== newestTs)]
    : expanded
  ).slice(0, 6);
  const [rawIdx, setIdx] = useState(0);
  const idx = rawIdx > slides.length - 1 ? 0 : rawIdx; // reste valide si la liste change
  const [paused, setPaused] = useState(false);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current =
      typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (paused || reduced.current || slides.length < 2) return;
    const isNewest = !!newestTs && slides[idx]?.ts === newestTs;
    const delay = isNewest ? 9000 : 5500; // l'entrée la plus récente (par date) reste affichée plus longtemps
    const t = setTimeout(() => setIdx((i) => (i + 1) % slides.length), delay);
    return () => clearTimeout(t);
  }, [paused, slides.length, idx, newestTs]);

  if (!slides.length) return null;
  const go = (n) => setIdx((n + slides.length) % slides.length);

  return (
    <div className="w-full">
      <div
        className="relative h-[19rem] w-full overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-black/30 sm:h-[21rem] lg:h-[25rem]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        role="group"
        aria-roledescription="carrousel"
        aria-label="Actualités à la une"
      >
        {slides.map((it, i) => (
          <Slide key={it.id} item={it} readMore={readMore} active={i === idx} />
        ))}

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(idx - 1)}
              aria-label="Précédent"
              className="absolute start-3 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => go(idx + 1)}
              aria-label="Suivant"
              className="absolute end-3 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronRight size={18} />
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Lecture" : "Pause"}
              className="absolute end-4 top-4 z-20 grid h-8 w-8 place-items-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>

            <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Visuel ${i + 1}`}
                  aria-current={i === idx ? "true" : undefined}
                  className={`h-2 rounded-full transition-all ${i === idx ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="mt-3 text-end">
        <Link to="/actualites" className="inline-flex items-center gap-1.5 text-sm font-bold text-white/90 transition hover:text-white">
          {viewAll} <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
