"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Défilement doux vers les ancres de la page courante, puis retrait de l'ancre dans l'URL.
// Depuis une autre route (/#section), le défilement a lieu au chargement de la page d'arrivée.
export default function SmoothAnchors() {
  const pathname = usePathname();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!a) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.origin);
      } catch {
        return;
      }
      // Normalise le slash final : le préfixe de locale peut donner "/fr/" vs "/fr".
      const norm = (p: string) => (p.length > 1 && p.endsWith("/") ? p.slice(0, -1) : p);
      if (norm(url.pathname) !== norm(window.location.pathname)) return; // laisser Next gérer le cross-page
      const id = decodeURIComponent(url.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Au chargement avec un hash (arrivée depuis une autre page) : scroll puis nettoyage de l'URL.
  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = document.getElementById(id);
    if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, [pathname]);

  return null;
}
