import { test, expect, type Page } from "@playwright/test";
import { mintAdminSession, hasSupabaseEnv, ADMIN_SLUG } from "./_session";

/* Page « À propos » : CRUD des missions et des textes de page depuis la régie,
   avec vérification sur /fr/a-propos. Les données créées sont supprimées ou restaurées en fin de test. */

const TAG = `[E2E ${Date.now()}]`;

async function loginRegie(page: Page) {
  const s = await mintAdminSession();
  await page.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch { /* no-op */ } }, [s.key, s.value]);
  await page.goto(`/${ADMIN_SLUG}`);
  await expect(page.getByRole("button", { name: /tableau de bord/i })).toBeVisible({ timeout: 25_000 });
}

// Valeur FR d'un champ i18n : premier <input> ou premier <textarea> du fieldset.
const titreFr = (page: Page) => page.locator("fieldset input").first();
const longFr = (page: Page) => page.locator("fieldset textarea").first();

test("missions · CRUD complet + reflet sur /a-propos (création → édition → suppression)", async ({ page }) => {
  test.skip(!hasSupabaseEnv, "env Supabase (service role) requis");
  test.setTimeout(180_000);
  await loginRegie(page);

  const title = `${TAG} Mission pilote`;
  const titleEdit = `${title} — éditée`;

  // Création
  await page.getByRole("button", { name: /Missions \(À propos\)/ }).first().click();
  await expect(page.getByRole("heading", { name: /Missions \(À propos\)/ })).toBeVisible();
  await page.getByRole("button", { name: /Nouveau/ }).first().click();
  await titreFr(page).fill(title);
  await longFr(page).fill(`${TAG} description de la mission pilote`);
  await page.getByRole("button", { name: /^Enregistrer/ }).click();
  await expect(page.getByText(title, { exact: false })).toBeVisible({ timeout: 15_000 });

  // Affichage public après création
  await page.goto("/fr/a-propos");
  await expect(page.getByText(title, { exact: false })).toBeVisible({ timeout: 15_000 });

  // Édition
  await page.getByRole("button", { name: /Missions \(À propos\)/ }).first().click();
  await page.locator(".admin-row", { hasText: title }).getByRole("button", { name: /Éditer/i }).click();
  await page.getByRole("button", { name: /^Modifier$/ }).click();
  await titreFr(page).fill(titleEdit);
  await page.getByRole("button", { name: /^Enregistrer/ }).click();
  await expect(page.getByText(titleEdit, { exact: false })).toBeVisible({ timeout: 15_000 });

  // Affichage public après édition
  await page.goto("/fr/a-propos");
  await expect(page.getByText(titleEdit, { exact: false })).toBeVisible({ timeout: 15_000 });

  // Suppression : corbeille puis suppression définitive
  await page.getByRole("button", { name: /Missions \(À propos\)/ }).first().click();
  await page.locator(".admin-row", { hasText: titleEdit }).getByRole("button", { name: /Supprimer/i }).click();
  await page.getByRole("button", { name: /Mettre à la corbeille/i }).click();
  await page.getByRole("button", { name: /^Corbeille/ }).click();
  await page.locator(".admin-row", { hasText: titleEdit }).getByRole("button", { name: /Supprimer définitivement/i }).click();
  await page.getByRole("button", { name: /Supprimer définitivement/i }).last().click();
  await expect(page.getByText(titleEdit, { exact: false })).toHaveCount(0, { timeout: 15_000 });

  // Affichage public après suppression
  await page.goto("/fr/a-propos");
  await expect(page.getByText(titleEdit, { exact: false })).toHaveCount(0, { timeout: 15_000 });
});

test("textes de page · overlay édité se reflète sur /a-propos puis est restauré", async ({ page }) => {
  test.skip(!hasSupabaseEnv, "env Supabase (service role) requis");
  test.setTimeout(150_000);
  await loginRegie(page);

  const custom = `${TAG} Nos missions`;
  const ROW = /Nos missions »/; // libellé de la ligne « Titre Nos missions »

  async function setMissionsTitleFr(value: string) {
    await page.getByRole("button", { name: /Textes de page/ }).first().click();
    await expect(page.getByRole("heading", { name: /Textes de page/ })).toBeVisible();
    await page.locator(".admin-row", { hasText: ROW }).getByRole("button", { name: /Éditer/i }).click();
    await page.getByRole("button", { name: /^Modifier$/ }).click();
    await longFr(page).fill(value); // premier textarea = valeur FR
    await page.getByRole("button", { name: /^Enregistrer/ }).click();
    await expect(page.getByRole("heading", { name: /Textes de page/ })).toBeVisible({ timeout: 15_000 });
  }

  // Modification du texte et vérification publique
  await setMissionsTitleFr(custom);
  await page.goto("/fr/a-propos");
  await expect(page.getByRole("heading", { name: custom })).toBeVisible({ timeout: 15_000 });

  // Restauration de la valeur d'origine
  await setMissionsTitleFr("Nos missions");
  await page.goto("/fr/a-propos");
  await expect(page.getByRole("heading", { name: "Nos missions" })).toBeVisible({ timeout: 15_000 });
});
