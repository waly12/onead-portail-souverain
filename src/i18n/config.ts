// Configuration i18n. Retirer une langue de `locales` suffit à la désactiver.
export const locales = ["fr", "ar", "en"] as const;
export type Locale = (typeof locales)[number];

// Locales en écriture droite-à-gauche.
export const rtlLocales: readonly Locale[] = ["ar"];

export const localeLabels: Record<Locale, string> = {
  fr: "Français",
  ar: "العربية",
  en: "English",
};

