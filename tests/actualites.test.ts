import { describe, it, expect } from "vitest";
import { formatDate, frDateToTs } from "@/lib/actualites";

describe("formatDate (ISO → dd/MM/yyyy)", () => {
  it("formate une date ISO", () => {
    expect(formatDate("2025-06-15T00:00:00.000Z")).toBe("15/06/2025");
  });
  it("vide / invalide → chaîne vide", () => {
    expect(formatDate(null)).toBe("");
    expect(formatDate(undefined)).toBe("");
    expect(formatDate("pas-une-date")).toBe("");
  });
});

describe("frDateToTs (dd/MM/yyyy → horodatage)", () => {
  it("frDateToTs ordonne correctement", () => {
    expect(frDateToTs("05/01/2026")).toBeGreaterThan(frDateToTs("01/01/2026"));
  });
});
