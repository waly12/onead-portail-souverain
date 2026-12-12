import { test, expect } from "@playwright/test";

// "/" redirige vers "/fr" ; les cartes d'actualité sont des liens <a href="/fr/actualites/[id]">.

test("(a) l'accueil charge (via redirection / → /fr)", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/fr$/);
  await expect(page.locator("header")).toBeVisible();
  await expect(page.getByText("ONEAD").first()).toBeVisible();
});

test("(b) /actualites : liste + pagination page 2 + recherche 'Balbala'", async ({ page }) => {
  const cards = page.locator('main a[href*="/actualites/"]');
  await page.goto("/fr/actualites");

  await expect(cards.first()).toBeVisible({ timeout: 20_000 });

  // Page 2 si la pagination est active
  const next = page.getByRole("button", { name: /Page suivante/i });
  if (await next.isEnabled()) {
    await next.click();
    await expect(page.locator('nav[aria-label="Pagination"] [aria-current="page"]')).toHaveText("2");
  }

  await page.goto("/fr/actualites");
  await page.locator("#actu-search").fill("Balbala");
  await page.waitForTimeout(900); // délai de saisie (~300 ms) et requête
  const texts = await cards.allTextContents();
  expect(texts.length).toBeGreaterThan(0);
  expect(texts.every((c) => /balbala/i.test(c))).toBeTruthy();
});
