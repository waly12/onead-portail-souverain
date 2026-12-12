"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Signale chaque page vue du site public (sans cookie) à /api/stats.
export default function VisitTracker() {
  const pathname = usePathname();
  const last = useRef(null);

  useEffect(() => {
    if (!pathname || last.current === pathname) return;
    const premiere = last.current === null; // l'origine externe ne compte qu'à l'arrivée
    last.current = pathname;
    const body = JSON.stringify({ chemin: pathname, origine: premiere ? document.referrer : "" });
    try {
      if (navigator.sendBeacon) navigator.sendBeacon("/api/stats", new Blob([body], { type: "application/json" }));
      else fetch("/api/stats", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
    } catch { /* sans incidence pour le visiteur */ }
  }, [pathname]);

  return null;
}
