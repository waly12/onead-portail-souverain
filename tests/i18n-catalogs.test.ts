import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

// Cohérence des catalogues next-intl : FR est la source, AR et EN doivent avoir exactement les mêmes clés.

const load = (l: string) => JSON.parse(fs.readFileSync(path.resolve(__dirname, `../messages/${l}.json`), "utf8"));
const flat = (o: unknown, p = ""): string[] =>
  o && typeof o === "object"
    ? Object.entries(o as Record<string, unknown>).flatMap(([k, v]) =>
        v && typeof v === "object" ? flat(v, `${p}${k}.`) : [`${p}${k}`])
    : [];

const fr = load("fr"), ar = load("ar"), en = load("en");
const kFr = new Set(flat(fr)), kAr = new Set(flat(ar)), kEn = new Set(flat(en));

describe("Catalogues i18n — symétrie stricte FR/AR/EN", () => {
  it("AR couvre exactement les clés de FR", () => {
    expect([...kFr].filter((k) => !kAr.has(k))).toEqual([]);
    expect([...kAr].filter((k) => !kFr.has(k))).toEqual([]);
  });
  it("EN couvre exactement les clés de FR", () => {
    expect([...kFr].filter((k) => !kEn.has(k))).toEqual([]);
    expect([...kEn].filter((k) => !kFr.has(k))).toEqual([]);
  });
  it("aucune valeur vide dans les 3 catalogues", () => {
    for (const [lang, cat] of [["fr", fr], ["ar", ar], ["en", en]] as const) {
      const empties = flat(cat).filter((k) => {
        const v = k.split(".").reduce<unknown>((a, kk) => (a as Record<string, unknown>)?.[kk], cat);
        return v === "";
      });
      expect(empties, `valeurs vides en ${lang}`).toEqual([]);
    }
  });
});
