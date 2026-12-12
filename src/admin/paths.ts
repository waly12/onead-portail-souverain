"use client";
// Préfixe du chemin admin déduit de l'URL courante (ex. "votre-slug"), car /admin est
// bloqué par le middleware quand un chemin personnalisé (ADMIN_PATH) est configuré.
// Le slug n'est pas codé en dur : il n'apparaît pas dans le bundle client et les liens de
// réinitialisation suivent ADMIN_PATH.
function adminBase(): string {
  if (typeof window === "undefined") return "admin";
  return window.location.pathname.split("/").filter(Boolean)[0] || "admin";
}

export function adminHref(sub = ""): string {
  return `/${adminBase()}${sub}`;
}
