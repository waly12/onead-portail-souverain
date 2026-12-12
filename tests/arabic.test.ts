import { describe, it, expect } from "vitest";
import { toArabicDigits, localizeMonths, localizeUnits, L, localizeQuartier } from "../src/i18n/arabic";

// Localisation arabe (chiffres orientaux, unités, mois, quartiers) sans altérer les références légales ni les codes.

describe("toArabicDigits — chiffres arabo-indiens + protection des tokens latins", () => {
  it("convertit un nombre pur (année)", () => {
    expect(toArabicDigits("2006")).toBe("٢٠٠٦");
    expect(toArabicDigits(2035)).toBe("٢٠٣٥");
  });
  it("convertit une date DD/MM/YYYY (aucune lettre)", () => {
    expect(toArabicDigits("25/07/2026")).toBe("٢٥/٠٧/٢٠٢٦");
  });
  it("PROTÈGE les références légales et les codes (token contenant une lettre)", () => {
    expect(toArabicDigits("145/AN/06/5")).toBe("145/AN/06/5");
    expect(toArabicDigits("CPT-8821")).toBe("CPT-8821");
    expect(toArabicDigits("F2026010231")).toBe("F2026010231");
  });
  it("convertit les nombres mais garde le sigle devise DJF", () => {
    expect(toArabicDigits("4 200 DJF")).toBe("٤ ٢٠٠ DJF");
  });
});

describe("localizeMonths — mois FR → AR/EN (longest-first)", () => {
  it("traduit le mois abrégé, garde l'année", () => {
    expect(localizeMonths("Juin 2026", "ar")).toBe("يونيو 2026");
    expect(localizeMonths("Juin 2026", "en")).toBe("June 2026");
    expect(localizeMonths("Avr 2026", "ar")).toBe("أبريل 2026");
  });
  it("priorise le mois complet sur son abréviation", () => {
    expect(localizeMonths("Juillet", "ar")).toBe("يوليو");
    expect(localizeMonths("Juillet", "en")).toBe("July");
  });
});

describe("localizeUnits — unités d'affichage arabes", () => {
  it("localise m³ et km, garde les unités scientifiques", () => {
    expect(localizeUnits("18 m³")).toBe("18 م³");
    expect(localizeUnits("600 km")).toBe("600 كم");
    expect(localizeUnits("5 NTU")).toBe("5 NTU");
  });
});

describe("L — helper de rendu unique par locale", () => {
  it("fr : renvoie tel quel", () => {
    expect(L("2006", "fr")).toBe("2006");
    expect(L("Juin 2026", "fr")).toBe("Juin 2026");
  });
  it("en : traduit les mois, garde chiffres/unités occidentaux", () => {
    expect(L("Juin 2026", "en")).toBe("June 2026");
    expect(L("18 m³", "en")).toBe("18 m³");
  });
  it("ar : mois + unités + chiffres orientaux", () => {
    expect(L("Juin 2026", "ar")).toBe("يونيو ٢٠٢٦");
    expect(L("18 m³", "ar")).toBe("١٨ م³");
    expect(L("600+ km", "ar")).toBe("٦٠٠+ كم");
  });
  it("ar : protège le sigle et convertit les chiffres autour", () => {
    expect(L("TLS 1.3", "ar")).toBe("TLS ١.٣");
  });
});

describe("localizeQuartier — zone + mot « Quartier » + chiffres", () => {
  it("ar : remplace Quartier par الحي, convertit le numéro, plus aucun français", () => {
    const r = localizeQuartier("Balbala - Quartier 7", "ar");
    expect(r).toContain("الحي");
    expect(r).toContain("٧");
    expect(r).not.toContain("Quartier");
    expect(r).not.toContain("7");
  });
  it("en : remplace Quartier par District, garde le numéro", () => {
    const r = localizeQuartier("Balbala - Quartier 7", "en");
    expect(r).toContain("District");
    expect(r).toContain("7");
    expect(r).not.toContain("Quartier");
  });
  it("fr : inchangé", () => {
    expect(localizeQuartier("Balbala - Quartier 7", "fr")).toBe("Balbala - Quartier 7");
  });
});
