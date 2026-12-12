import { test, expect, type Page } from "@playwright/test";

// Charte graphique vérifiée sur les styles calculés dans le navigateur (complète tests/charte.test.ts) :
// pas de texte gray-900, titres de section en bleu ONEAD.

const GRAY900 = "rgb(17, 24, 39)"; // text-gray-900, interdit
const NAVY = "rgb(0, 91, 187)"; // onead-primary #005BBB

// Éléments dont le texte propre est rendu en gray-900.
async function blackTextOffenders(page: Page): Promise<string[]> {
  return page.$$eval(
    "body *",
    (els, gray) => {
      const bad: string[] = [];
      for (const el of els) {
        const ownText = Array.from(el.childNodes).some(
          (n) => n.nodeType === 3 && (n.textContent || "").trim().length > 0,
        );
        if (!ownText) continue;
        if (getComputedStyle(el as Element).color === gray) {
          const cls = typeof el.className === "string" ? el.className : "";
          bad.push(`${el.tagName.toLowerCase()}.${cls.slice(0, 60)}`);
        }
      }
      return bad;
    },
    GRAY900,
  );
}

for (const pageInfo of [
  { name: "accueil", url: "/fr" },
  { name: "à propos", url: "/fr/a-propos" },
]) {
  test(`charte: ${pageInfo.name} — ZÉRO texte noir (gray-900)`, async ({ page }) => {
    await page.goto(pageInfo.url);
    await page.waitForTimeout(1500);
    const bad = await blackTextOffenders(page);
    expect(bad, `Texte noir (gray-900) détecté : ${bad.join(" | ")}`).toEqual([]);
  });
}

test("charte: les grands titres de section sont en navy (#005BBB)", async ({ page }) => {
  await page.goto("/fr/a-propos");
  await page.waitForTimeout(1500);
  const colors = await page.$$eval("h2", (els) => els.map((e) => getComputedStyle(e).color));
  expect(colors.length, "au moins un titre de section").toBeGreaterThan(0);
  expect(
    colors.some((c) => c === NAVY),
    `Aucun grand titre navy trouvé. Couleurs h2 : ${colors.join(", ")}`,
  ).toBeTruthy();
});
