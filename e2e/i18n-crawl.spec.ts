import { test, expect, type Page } from "@playwright/test";

// Parcours du site public et de la régie dans les trois langues : aucune erreur console,
// aucune clé i18n manquante, aucun débordement horizontal, aucun texte français sur /ar et /en.

const LOCALES = ["fr", "ar", "en"] as const;

const VITRINE = [
  "", "a-propos", "accessibilite", "actualites", "confidentialite", "contact", "faq",
  "gouvernance", "info-reseau", "marches-publics", "medias", "mentions-legales",
  "projets", "publications", "services",
];

// Libellés français qui ne doivent pas apparaître sur /ar ou /en (hors noms propres).
const FR_LEAKS = [
  "Déconnexion", "Rechercher une", "Télécharger", "Économisez", "Mot de passe",
  "Retour au Portail",
];

// Erreurs propres à l'environnement de développement (script analytics bloqué par la CSP, devtools, ressources statiques).
const BENIGN = /favicon|vercel-scripts|va\.vercel|Content Security Policy|Clipboard|writeText|next-devtools|net::ERR|Failed to load resource|preload|Download the React/i;

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" && !BENIGN.test(m.text())) errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(`PAGEERROR ${e.message}`));
  return errors;
}

async function auditPage(page: Page, url: string, locale: string) {
  const errors = watchErrors(page);
  await page.goto(url, { waitUntil: "load", timeout: 60_000 });
  await page.waitForTimeout(300);

  const text = await page.evaluate(() => document.body.innerText);

  expect(text, `MISSING_MESSAGE sur ${url}`).not.toContain("MISSING_MESSAGE");

  // Débordement horizontal, tolérance 2px
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `overflow horizontal ${overflow}px sur ${url}`).toBeLessThanOrEqual(2);

  if (locale !== "fr") {
    for (const w of FR_LEAKS) {
      expect(text.includes(w), `français « ${w} » détecté sur ${url}`).toBeFalsy();
    }
  }

  // Clic sur les boutons visibles
  const buttons = await page.locator("button:visible").all();
  for (const b of buttons.slice(0, 30)) {
    await b.click({ timeout: 1500 }).catch(() => { /* bouton masqué ou hors écran */ });
  }
  await page.waitForTimeout(200);

  expect(errors, `erreurs console sur ${url} :\n${errors.join("\n")}`).toEqual([]);
}

test.describe("Crawl vitrine (fr/ar/en)", () => {
  for (const locale of LOCALES) {
    for (const route of VITRINE) {
      test(`[${locale}] /${route}`, async ({ page }) => {
        await auditPage(page, `/${locale}${route ? "/" + route : ""}`, locale);
      });
    }
  }
});

test.describe("Crawl admin (fr — voix produit)", () => {
  // Admin servi via le slug secret ; /admin est renvoyé en 404 par le middleware.
  const ADMIN_PATH = process.env.ADMIN_PATH || "admin";
  // Identifiants de test lus dans l'environnement, jamais dans le dépôt.
  const demo = { email: process.env.E2E_ADMIN_EMAIL || "", pw: process.env.E2E_ADMIN_PW || "" };

  test("écran d'accès (+ dashboard si identifiants fournis)", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(`/${ADMIN_PATH}`, { waitUntil: "load", timeout: 60_000 });

    // Sans identifiants, seul l'écran de connexion est vérifié.
    if (demo.email && demo.pw) {
      await page.locator('input[type="email"]').first().fill(demo.email).catch(() => {});
      await page.locator('input[type="password"]').first().fill(demo.pw).catch(() => {});
      await page.getByRole("button", { name: /se connecter/i }).first().click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(1500);
    }

    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `overflow horizontal admin ${overflow}px`).toBeLessThanOrEqual(2);

    const buttons = await page.locator("button:visible").all();
    for (const b of buttons.slice(0, 30)) {
      await b.click({ timeout: 1500 }).catch(() => { /* */ });
    }
    await page.waitForTimeout(300);
    expect(errors, `erreurs console admin :\n${errors.join("\n")}`).toEqual([]);
  });
});
