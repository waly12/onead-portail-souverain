import { defineRouting } from "next-intl/routing";

// Routage i18n par préfixe d'URL (/fr, /ar, /en).
// localeDetection: false → « / » redirige toujours vers /fr, sans tenir compte de la langue du navigateur.
export const routing = defineRouting({
  locales: ["fr", "ar", "en"],
  defaultLocale: "fr",
  localePrefix: "always",
  localeDetection: false,
});
