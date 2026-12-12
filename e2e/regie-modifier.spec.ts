import { test, expect } from "@playwright/test";

/* Le bouton « Modifier » ne doit pas soumettre le formulaire. Sans `key` distinctes sur les boutons
   de la barre d'action, React réutilise le nœud et le transforme en « Enregistrer » pendant le clic.
   Pour chaque rubrique : ouverture en consultation, clic sur « Modifier », vérification qu'aucun
   `submit` n'est émis et que l'édition est déverrouillée. Non destructif ; ignoré sans variables Supabase. */

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SRK = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const SLUG = process.env.ADMIN_PATH || "admin";

// Appels GoTrue/PostgREST en fetch direct : supabase-js n'est pas compatible avec le loader Playwright.
async function sb(path: string, init: RequestInit & { anon?: boolean } = {}): Promise<unknown> {
  const apikey = init.anon ? ANON : SRK;
  const res = await fetch(`${URL_}${path}`, {
    method: init.method || "GET",
    headers: { "Content-Type": "application/json", apikey, Authorization: `Bearer ${apikey}`, ...(init.headers || {}) },
    body: init.body,
  });
  if (!res.ok) throw new Error(`${path} → ${res.status} ${await res.text()}`);
  return res.json();
}

async function mintAdminSession(): Promise<{ key: string; value: string }> {
  const usersResp = (await sb(`/auth/v1/admin/users?page=1&per_page=200`)) as { users: Array<Record<string, any>> };
  const profiles = (await sb(`/rest/v1/profiles?select=user_id,role`)) as Array<{ user_id: string; role: string }>;
  const adminIds = new Set(profiles.filter((p) => p.role === "admin").map((p) => p.user_id));

  let email = "";
  for (const u of usersResp.users) {
    if (!adminIds.has(u.id) || u.user_metadata?.must_change_password) continue;
    const fr = (await sb(`/auth/v1/admin/users/${u.id}/factors`)) as any;
    const factors: Array<{ status: string }> = Array.isArray(fr) ? fr : fr?.factors || [];
    if (factors.some((x) => x.status === "verified")) continue; // compte MFA : session aal1 refusée
    email = u.email || "";
    if (email) break;
  }
  if (!email) throw new Error("aucun admin sans MFA disponible pour le test");

  const gl = (await sb(`/auth/v1/admin/generate_link`, { method: "POST", body: JSON.stringify({ type: "magiclink", email }) })) as { hashed_token: string };
  const session = await sb(`/auth/v1/verify`, { anon: true, method: "POST", body: JSON.stringify({ type: "magiclink", token_hash: gl.hashed_token }) });
  const ref = new URL(URL_).host.split(".")[0];
  return { key: `sb-${ref}-auth-token`, value: JSON.stringify(session) };
}

test("régie · « Modifier » ne soumet jamais le formulaire (toutes rubriques)", async ({ page }) => {
  test.skip(!URL_ || !ANON || !SRK, "env Supabase (NEXT_PUBLIC_* + SERVICE_ROLE_KEY) requis");
  test.setTimeout(180_000);

  const sess = await mintAdminSession();
  await page.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch { /* no-op */ } }, [sess.key, sess.value]);
  await page.goto(`/${SLUG}`);
  await expect(page.getByRole("button", { name: /tableau de bord/i })).toBeVisible({ timeout: 25_000 });

  // Compteur de submits sur le document, conservé entre les vues
  await page.evaluate(() => {
    const w = window as unknown as { __sub: number };
    w.__sub = 0;
    document.addEventListener("submit", () => { w.__sub += 1; }, true);
  });

  const labels = (await page.locator("aside nav button").allInnerTexts()).map((s) => s.trim()).filter(Boolean).slice(1);
  expect(labels.length, "la barre latérale doit lister des rubriques").toBeGreaterThan(5);

  for (let i = 0; i < labels.length; i++) {
    const label = labels[i];
    await page.locator("aside nav button").nth(i + 1).click();
    await page.waitForTimeout(400);

    const hasNouveau = await page.getByRole("button", { name: /Nouveau/ }).count();
    const hasModifier = await page.getByRole("button", { name: /^Modifier$/ }).count();

    if (hasNouveau && !hasModifier) {
      if (await page.locator(".admin-row").count() === 0) continue; // liste vide
      await page.locator(".admin-row").first().getByRole("button", { name: /Éditer/i }).click();
      await page.getByRole("button", { name: /^Modifier$/ }).waitFor({ timeout: 12_000 });
    } else if (await page.getByRole("button", { name: /^Modifier$/ }).count() === 0) {
      continue; // ni liste ni formulaire éditable
    }

    await page.evaluate(() => { (window as unknown as { __sub: number }).__sub = 0; });
    await page.getByRole("button", { name: /^Modifier$/ }).click();
    await page.waitForTimeout(400);

    const subs = await page.evaluate(() => (window as unknown as { __sub: number }).__sub);
    expect.soft(subs, `${label} : un submit parasite est parti au clic « Modifier »`).toBe(0);
    await expect.soft(page.getByRole("button", { name: /^Enregistrer/ }), `${label} : l'édition ne s'est pas déverrouillée`).toBeVisible();
  }
});
