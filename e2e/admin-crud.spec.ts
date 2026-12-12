import { test, expect, type Page } from "@playwright/test";
import { createHmac } from "node:crypto";
import { ALL_COLLECTIONS, SINGLETONS } from "../src/admin/registry";

/* Tests de la régie par l'interface : connexion (avec MFA), navigation, formulaires,
   cycle de publication et cloisonnement des rôles. Le CRUD data-level est couvert par `npm run test:admin`.

   Variables (.env.local, non versionné) : E2E_ADMIN_EMAIL/E2E_ADMIN_PW, E2E_ED1_EMAIL/E2E_ED1_PW,
   ADMIN_PATH, et E2E_ADMIN_TOTP/E2E_ED1_TOTP si la 2FA est activée. Sans elles, les tests sont ignorés.
   Chaque ligne créée porte un marqueur unique et est supprimée définitivement en fin de test. */

const ADMIN_PATH = process.env.ADMIN_PATH || "admin";
const ADMIN = { email: process.env.E2E_ADMIN_EMAIL || "", pw: process.env.E2E_ADMIN_PW || "", totp: process.env.E2E_ADMIN_TOTP || "" };
const ED1 = { email: process.env.E2E_ED1_EMAIL || "", pw: process.env.E2E_ED1_PW || "", totp: process.env.E2E_ED1_TOTP || "" };

const TAG = `[E2E-UI ${process.env.E2E_RUN_ID || "run"}]`; // marqueur des lignes créées par ce run

// Calcul TOTP (RFC 6238) pour l'étape 2FA.
function totp(secretBase32: string): string {
  const b32 = secretBase32.replace(/=+$/,"").toUpperCase().replace(/\s/g,"");
  const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const c of b32) { const v = alpha.indexOf(c); if (v < 0) continue; bits += v.toString(2).padStart(5, "0"); }
  const bytes = Buffer.from((bits.match(/.{8}/g) || []).map((b) => parseInt(b, 2)));
  const counter = Math.floor(Date.now() / 1000 / 30);
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac("sha1", bytes).update(msg).digest();
  const off = hmac[hmac.length - 1] & 0xf;
  const code = ((hmac[off] & 0x7f) << 24) | (hmac[off + 1] << 16) | (hmac[off + 2] << 8) | hmac[off + 3];
  return (code % 1_000_000).toString().padStart(6, "0");
}

// Connexion, avec l'étape MFA si le compte l'a activée.
async function login(page: Page, acc: { email: string; pw: string; totp: string }) {
  await page.goto(`/${ADMIN_PATH}`);
  await page.locator('input[type="email"]').fill(acc.email);
  await page.locator('input[type="password"]').fill(acc.pw);
  await page.getByRole("button", { name: /se connecter/i }).click();

  const mfaInput = page.locator('input[inputmode="numeric"]');
  if (await mfaInput.isVisible({ timeout: 3000 }).catch(() => false)) {
    if (!acc.totp) throw new Error(`2FA active sur ${acc.email} → définir le secret TOTP (E2E_*_TOTP) dans .env.local`);
    await mfaInput.fill(totp(acc.totp));
    await page.getByRole("button", { name: /valider/i }).click();
  }
  // L'interface est chargée quand « Tableau de bord » est visible.
  await expect(page.getByRole("button", { name: /tableau de bord/i })).toBeVisible({ timeout: 20_000 });
}

async function logout(page: Page) {
  await page.getByRole("button", { name: /se déconnecter/i }).click();
  await expect(page.locator('input[type="email"]')).toBeVisible({ timeout: 15_000 });
}

async function openCollection(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: false }).first().click();
  await expect(page.getByRole("heading", { name: label })).toBeVisible({ timeout: 15_000 });
}

const skipIf = (cond: boolean, msg: string) => test.skip(cond, msg);

// Pour chaque collection, la liste et le formulaire de création s'ouvrent (non destructif).
test("admin · smoke toutes collections (liste + formulaire Nouveau s'ouvrent)", async ({ page }) => {
  skipIf(!ADMIN.email || !ADMIN.pw, "E2E_ADMIN_* absents de .env.local");
  test.setTimeout(180_000);
  await login(page, ADMIN);

  for (const def of ALL_COLLECTIONS) {
    await openCollection(page, def.label);
    await page.getByRole("button", { name: /Nouveau/ }).first().click();
    await expect(page.getByRole("heading", { name: new RegExp(`Nouveau.*${def.singular}`) })).toBeVisible({ timeout: 15_000 });
    // Retour à la liste
    await page.getByRole("button", { name: /ArrowLeft|retour/i }).first().click().catch(async () => {
      await page.goBack();
    });
  }
});

// Cycle complet sur une actualité : création, publication, édition, corbeille, restauration, suppression.
test("admin · CRUD complet sur une actualité (create→publish→edit→trash→restore→delete)", async ({ page }) => {
  skipIf(!ADMIN.email || !ADMIN.pw, "E2E_ADMIN_* absents de .env.local");
  test.setTimeout(120_000);
  const def = ALL_COLLECTIONS.find((c) => c.key === "actualites")!;
  const title = `${TAG} Actu ${Date.now()}`;

  await login(page, ADMIN);
  await openCollection(page, def.label);

  // Création : le titre FR est le premier champ du fieldset.
  await page.getByRole("button", { name: /Nouveau/ }).first().click();
  await expect(page.getByRole("heading", { name: /Nouveau/ })).toBeVisible();
  await page.locator("fieldset input, fieldset textarea").first().fill(title);
  const statut = page.locator("select").filter({ has: page.locator('option', { hasText: "Publié" }) }).first();
  if (await statut.count()) await statut.selectOption({ label: "Publié" });
  await page.getByRole("button", { name: /^Enregistrer/ }).click();

  await expect(page.getByText(title, { exact: false })).toBeVisible({ timeout: 15_000 });

  // Édition : la fiche s'ouvre en consultation, « Modifier » la déverrouille.
  const row = page.locator(".admin-row", { hasText: title });
  await row.getByRole("button", { name: /Éditer/i }).click();
  await page.getByRole("button", { name: /^Modifier/ }).click();
  const newTitle = `${title} — modifié`;
  await page.locator("fieldset input, fieldset textarea").first().fill(newTitle);
  await page.getByRole("button", { name: /^Enregistrer/ }).click();
  await expect(page.getByText(newTitle, { exact: false })).toBeVisible({ timeout: 15_000 });

  // Mise à la corbeille (suppression logique)
  const row2 = page.locator(".admin-row", { hasText: newTitle });
  await row2.getByRole("button", { name: /Supprimer/i }).click();
  await page.getByRole("button", { name: /Mettre à la corbeille/i }).click();

  await page.getByRole("button", { name: /^Corbeille/ }).click();
  await expect(page.getByText(newTitle, { exact: false })).toBeVisible({ timeout: 15_000 });

  await page.locator(".admin-row", { hasText: newTitle }).getByRole("button", { name: /Restaurer/i }).click();
  await page.getByRole("button", { name: /^Actifs/ }).click();
  await expect(page.getByText(newTitle, { exact: false })).toBeVisible({ timeout: 15_000 });

  // Nettoyage : corbeille puis suppression définitive.
  await page.locator(".admin-row", { hasText: newTitle }).getByRole("button", { name: /Supprimer/i }).click();
  await page.getByRole("button", { name: /Mettre à la corbeille/i }).click();
  await page.getByRole("button", { name: /^Corbeille/ }).click();
  await page.locator(".admin-row", { hasText: newTitle }).getByRole("button", { name: /Supprimer définitivement/i }).click();
  await page.getByRole("button", { name: /Supprimer définitivement/i }).last().click();
  await expect(page.getByText(newTitle, { exact: false })).toHaveCount(0, { timeout: 15_000 });
});

// L'éditeur modifie ses propres lignes et voit les autres en lecture seule (RLS).
test("éditeur · crée sa ligne, la retrouve éditable, puis nettoyage", async ({ page }) => {
  skipIf(!ED1.email || !ED1.pw, "E2E_ED1_* absents de .env.local");
  test.setTimeout(120_000);
  const def = ALL_COLLECTIONS.find((c) => c.key === "actualites")!;
  const title = `${TAG} Actu éditeur ${Date.now()}`;

  await login(page, ED1);
  await openCollection(page, def.label);

  await page.getByRole("button", { name: /Nouveau/ }).first().click();
  await page.locator("fieldset input, fieldset textarea").first().fill(title);
  await page.getByRole("button", { name: /^Enregistrer/ }).click();
  await expect(page.getByText(title, { exact: false })).toBeVisible({ timeout: 15_000 });

  const row = page.locator(".admin-row", { hasText: title });
  await expect(row.getByRole("button", { name: /Éditer/i })).toBeVisible();

  // Nettoyage
  await row.getByRole("button", { name: /Supprimer/i }).click();
  await page.getByRole("button", { name: /Mettre à la corbeille/i }).click();
  await page.getByRole("button", { name: /^Corbeille/ }).click();
  await page.locator(".admin-row", { hasText: title }).getByRole("button", { name: /Supprimer définitivement/i }).click();
  await page.getByRole("button", { name: /Supprimer définitivement/i }).last().click();
  await expect(page.getByText(title, { exact: false })).toHaveCount(0, { timeout: 15_000 });
});

// Réglages globaux : accès en écriture pour l'admin, lecture seule pour l'éditeur (sans enregistrement).
test("singletons · admin accède en écriture, éditeur en lecture seule", async ({ page }) => {
  skipIf(!ADMIN.email || !ADMIN.pw || !ED1.email || !ED1.pw, "comptes E2E incomplets");
  test.setTimeout(120_000);
  const sing = SINGLETONS[0];

  await login(page, ADMIN);
  await openCollection(page, sing.label);
  // Pas de bandeau lecture seule pour l'admin.
  await expect(page.getByText(/réservé au super-administrateur/i)).toHaveCount(0);
  await logout(page);

  await login(page, ED1);
  await openCollection(page, sing.label);
  await expect(page.getByText(/réservé au super-administrateur|lecture seule/i)).toBeVisible({ timeout: 15_000 });
});
