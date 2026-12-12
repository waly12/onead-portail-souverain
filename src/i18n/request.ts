import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";

import { routing } from "./routing";
import fr from "../../messages/fr.json";
import ar from "../../messages/ar.json";
import en from "../../messages/en.json";

const MESSAGES: Record<string, Record<string, unknown>> = { fr, ar, en };

/** Fusion profonde : `over` (traductions) écrase `base` (FR) ; clé manquante/vide → FR. */
function deepMerge(base: Record<string, unknown>, over: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(over || {})) {
    const ov = over[key];
    const bv = base[key];
    if (ov && typeof ov === "object" && !Array.isArray(ov) && bv && typeof bv === "object") {
      out[key] = deepMerge(bv as Record<string, unknown>, ov as Record<string, unknown>);
    } else if (ov !== undefined && ov !== "") {
      out[key] = ov;
    }
  }
  return out;
}

// Locale lue depuis l'URL (segment [locale]), sans cookie : le rendu statique reste possible.
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const messages = locale === routing.defaultLocale ? fr : deepMerge(fr, MESSAGES[locale]);
  return { locale, messages };
});
