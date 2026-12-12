// Ouvre une session admin sans mot de passe (magic-link via service role) pour un compte sans MFA.
// Appels fetch directs : supabase-js n'est pas compatible avec le loader Playwright.
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SRK = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const hasSupabaseEnv = Boolean(URL_ && ANON && SRK);
export const ADMIN_SLUG = process.env.ADMIN_PATH || "admin";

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

export async function mintAdminSession(): Promise<{ key: string; value: string }> {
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
