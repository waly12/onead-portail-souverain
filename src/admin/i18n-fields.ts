// Champ trilingue FR / AR / EN.
export type LocaleText = { fr: string; ar: string; en: string };

export function toLocale(v: unknown): LocaleText {
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return { fr: String(o.fr ?? ""), ar: String(o.ar ?? ""), en: String(o.en ?? "") };
  }
  return { fr: typeof v === "string" ? v : "", ar: "", en: "" };
}

