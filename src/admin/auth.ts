"use client";
// Authentification de la régie (Supabase Auth + double authentification).
import { createClient } from "@supabase/supabase-js";
import { supabase, hasSupabase, supabaseUrl, supabaseAnonKey } from "@/lib/supabase/client";
import { adminHref } from "./paths";
import type { Role, Session } from "./types";

const SESSION_KEY = "onead:admin:session";

async function roleOf(userId: string): Promise<{ role: Role; name: string | null; avatarUrl: string | null; isSuper: boolean }> {
  if (!supabase) return { role: "editor", name: null, avatarUrl: null, isSuper: false };
  // select("*") : tolère l'absence de colonnes optionnelles (ex. avatar_url).
  const { data } = await supabase.from("profiles").select("*").eq("user_id", userId).maybeSingle();
  return {
    role: data?.role === "admin" ? "admin" : "editor",
    name: (data?.display_name as string) ?? null,
    avatarUrl: (data?.avatar_url as string) ?? null,
    isSuper: data?.is_super === true,
  };
}

// Résultat de connexion : succès direct, ou 2ᵉ facteur (MFA TOTP) requis, ou échec.
export type LoginResult =
  | { status: "ok"; session: Session }
  | { status: "mfa"; factorId: string; challengeId: string }
  | { status: "fail" };

export async function login(id: string, pw: string): Promise<LoginResult> {
  const email = id.trim();
  if (hasSupabase && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: pw });
    if (error || !data.user) return { status: "fail" };
    // MFA activée : facteur TOTP vérifié, niveau aal2 attendu.
    try {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const totp = factors?.totp?.[0];
        if (totp) {
          const { data: ch, error: chErr } = await supabase.auth.mfa.challenge({ factorId: totp.id });
          if (!chErr && ch) return { status: "mfa", factorId: totp.id, challengeId: ch.id };
        }
      }
    } catch { /* MFA indisponible : connexion sans 2ᵉ facteur */ }
    const { role, name, avatarUrl, isSuper } = await roleOf(data.user.id);
    const mustChange = !!data.user.user_metadata?.must_change_password;
    return { status: "ok", session: { userId: data.user.id, role, name: name || data.user.email || "Utilisateur", ts: Date.now(), mustChange, avatarUrl, isSuper } };
  }
  return { status: "fail" };
}

// Vérifie le code TOTP (6 chiffres), élève la session en aal2 et renvoie la session applicative.
export async function verifyMfa(factorId: string, challengeId: string, code: string): Promise<{ ok: boolean; session?: Session; error?: string }> {
  if (!supabase) return { ok: false, error: "Service indisponible." };
  const { error } = await supabase.auth.mfa.verify({ factorId, challengeId, code: code.trim() });
  if (error) return { ok: false, error: "Code incorrect ou expiré." };
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return { ok: false, error: "Session expirée — reconnectez-vous." };
  const { role, name, avatarUrl, isSuper } = await roleOf(u.user.id);
  const mustChange = !!u.user.user_metadata?.must_change_password;
  return { ok: true, session: { userId: u.user.id, role, name: name || u.user.email || "Utilisateur", ts: Date.now(), mustChange, avatarUrl, isSuper } };
}

export async function getSession(): Promise<Session | null> {
  if (hasSupabase && supabase) {
    const { data } = await supabase.auth.getSession();
    const u = data.session?.user;
    if (!u) return null;
    // 2ᵉ facteur enrôlé mais session non élevée (aal1) : accès refusé.
    try {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") return null;
    } catch { /* MFA indisponible : pas de contrôle aal2 */ }
    const { role, name, avatarUrl, isSuper } = await roleOf(u.id);
    const mustChange = !!u.user_metadata?.must_change_password;
    return { userId: u.id, role, name: name || u.email || "Utilisateur", ts: Date.now(), mustChange, avatarUrl, isSuper };
  }
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
}

export async function logout(): Promise<void> {
  if (hasSupabase && supabase) { try { await supabase.auth.signOut(); } catch { /* no-op */ } return; }
  try { localStorage.removeItem(SESSION_KEY); } catch { /* no-op */ }
}

// Mot de passe oublié / réinitialisation / changement

// Envoie l'e-mail de réinitialisation (lien vers <chemin admin>/reset). Réponse neutre côté UI
// (anti-énumération) ; nécessite Supabase.
export async function requestPasswordReset(email: string): Promise<boolean> {
  if (!hasSupabase || !supabase) return false;
  // Le lien pointe sous le chemin admin courant (ex. /votre-slug/reset) : /admin est bloqué.
  const redirectTo = `${window.location.origin}${adminHref("/reset")}`;
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
  return !error;
}

// Définit le nouveau mot de passe depuis la page de réinitialisation (session de récupération active).
export async function setNewPassword(pw: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: "Service indisponible." };
  // L'utilisateur a choisi son mot de passe : l'obligation de changement est levée.
  const { error } = await supabase.auth.updateUser({ password: pw, data: { must_change_password: false } });
  return error ? { ok: false, error: error.message } : { ok: true };
}

// Changement autonome (connecté) : re-vérifie le mot de passe actuel, puis applique le nouveau.
export async function changeOwnPassword(currentPw: string, newPw: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: "Service indisponible." };
  const { data: u } = await supabase.auth.getUser();
  const email = u.user?.email;
  if (!email) return { ok: false, error: "Session expirée — reconnectez-vous." };
  // Vérification du mot de passe actuel sur un client isolé non persistant : signInWithPassword crée
  // une session AAL1 qui ferait échouer l'update de la session principale quand la MFA (AAL2) est active.
  if (supabaseUrl && supabaseAnonKey) {
    const verifier = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error: authErr } = await verifier.auth.signInWithPassword({ email, password: currentPw });
    try { await verifier.auth.signOut({ scope: "local" }); } catch { /* no-op */ }
    if (authErr) return { ok: false, error: "Mot de passe actuel incorrect." };
  }
  // Applique le nouveau mot de passe et lève le drapeau « doit changer » en une seule mise à jour.
  const { error } = await supabase.auth.updateUser({ password: newPw, data: { must_change_password: false } });
  return error ? { ok: false, error: error.message } : { ok: true };
}
