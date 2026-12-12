// Localisation des nombres, unités et mois (FR = source).
// /ar utilise les chiffres arabo-indiens (٠١٢٣) ; le CSS ne les convertit pas, d'où la conversion JS.
// L(valeur, locale) : fr → inchangé ; en → mois seulement ; ar → mois + unités + chiffres.
// Les tokens contenant une lettre latine (« 145/AN/06 », « CPT-8821 », DJF…) ne sont pas convertis.

import { localizeLieu } from "../data/stats.ar";
import type { Locale } from "./config";

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Chiffres occidentaux → arabo-indiens, en préservant les tokens alphanumériques latins. */
export function toArabicDigits(input: string | number): string {
  return String(input)
    .split(/(\s+)/)
    .map((tok) => (/[A-Za-z]/.test(tok) ? tok : tok.replace(/[0-9]/g, (d) => AR_DIGITS[+d])))
    .join("");
}

/** Unités d'affichage courantes → arabe (les unités scientifiques pH/NTU/mg/L restent). */
const AR_UNITS: [RegExp, string][] = [
  [/m³\/mois/g, "م³/شهر"],
  [/m³\/jour/g, "م³/يوم"],
  [/m³\/j\b/g, "م³/ي"],
  [/\bm³/g, "م³"],
  [/\bkm\b/g, "كم"],
  [/\blitres\b/g, "لتر"],
];
export function localizeUnits(s: string): string {
  return AR_UNITS.reduce((acc, [re, rep]) => acc.replace(re, rep), s);
}

/** Mois français (complets + abrégés) → { ar, en }. L'arabe n'abrège pas les mois. */
const MONTHS: Record<string, { ar: string; en: string }> = {
  Janvier: { ar: "يناير", en: "January" }, Février: { ar: "فبراير", en: "February" },
  Mars: { ar: "مارس", en: "March" }, Avril: { ar: "أبريل", en: "April" },
  Mai: { ar: "مايو", en: "May" }, Juin: { ar: "يونيو", en: "June" },
  Juillet: { ar: "يوليو", en: "July" }, Août: { ar: "أغسطس", en: "August" },
  Septembre: { ar: "سبتمبر", en: "September" }, Octobre: { ar: "أكتوبر", en: "October" },
  Novembre: { ar: "نوفمبر", en: "November" }, Décembre: { ar: "ديسمبر", en: "December" },
  Jan: { ar: "يناير", en: "Jan" }, Fév: { ar: "فبراير", en: "Feb" }, Mar: { ar: "مارس", en: "Mar" },
  Avr: { ar: "أبريل", en: "Apr" }, Juil: { ar: "يوليو", en: "Jul" }, Aoû: { ar: "أغسطس", en: "Aug" },
  Sep: { ar: "سبتمبر", en: "Sep" }, Oct: { ar: "أكتوبر", en: "Oct" }, Nov: { ar: "نوفمبر", en: "Nov" },
  Déc: { ar: "ديسمبر", en: "Dec" },
};
// Remplacement longest-first (Juillet avant Juil, Février avant Fév) sur mot entier.
const MONTH_KEYS = Object.keys(MONTHS).sort((a, b) => b.length - a.length);
export function localizeMonths(s: string, locale: "ar" | "en"): string {
  let out = s;
  for (const fr of MONTH_KEYS) {
    out = out.replace(new RegExp(`(^|[^\\p{L}])${fr}(?![\\p{L}])`, "gu"), (_m, pre) => `${pre}${MONTHS[fr][locale]}`);
  }
  return out;
}

/** Helper de rendu unique : localise nombres + unités + mois d'une chaîne selon la locale. */
export function L(s: string | number, locale: string): string {
  const str = String(s);
  if (locale === "fr") return str;
  if (locale === "en") return localizeMonths(str, "en");
  // ar : mois → unités → chiffres (l'ordre importe : convertir les chiffres en dernier)
  return toArabicDigits(localizeUnits(localizeMonths(str, "ar")));
}

/** Quartier « Balbala - Quartier 7 » → localise la zone (localizeLieu) + le mot « Quartier » + chiffres. */
export function localizeQuartier(q: string, locale: string): string {
  if (locale === "fr") return q;
  const [zone, ...rest] = q.split(" - ");
  const zoneL = localizeLieu(zone, locale as Locale);
  const restL = rest.join(" - ").replace(/Quartier/g, locale === "ar" ? "الحي" : "District");
  const joined = restL ? `${zoneL} - ${restL}` : zoneL;
  return locale === "ar" ? toArabicDigits(joined) : joined;
}
