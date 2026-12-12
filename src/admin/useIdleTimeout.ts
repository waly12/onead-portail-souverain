"use client";
import { useEffect, useRef } from "react";

// Déconnexion automatique après N minutes d'inactivité (souris, clavier, tactile, défilement).
// Toute activité réarme le minuteur ; à expiration, onIdle() est appelé.
export function useIdleTimeout(onIdle: () => void, minutes = 30) {
  const cb = useRef(onIdle);
  useEffect(() => { cb.current = onIdle; });

  useEffect(() => {
    const ms = Math.max(1, minutes) * 60_000;
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => { clearTimeout(timer); timer = setTimeout(() => cb.current(), ms); };
    const events = ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "wheel"] as const;
    for (const e of events) window.addEventListener(e, reset, { passive: true });
    reset();
    return () => {
      clearTimeout(timer);
      for (const e of events) window.removeEventListener(e, reset);
    };
  }, [minutes]);
}
