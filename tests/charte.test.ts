import { describe, it, expect } from "vitest";
import { audit } from "../scripts/verify-charte.mjs";

// Une règle de charte par test, d'après scripts/verify-charte.mjs (rapport : npm run charte).
// La vérification dans le navigateur est dans e2e/charte.spec.ts.

const { results } = audit();

describe("Charte graphique — garde strict (statique)", () => {
  for (const r of results) {
    it(`[${r.id}] ${r.label}`, () => {
      expect(r.violations, `\n${r.violations.join("\n")}\n`).toEqual([]);
    });
  }
});
