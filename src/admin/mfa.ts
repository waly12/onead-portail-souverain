"use client";
// MFA TOTP (2ᵉ facteur par code authenticator) — s'appuie sur Supabase Auth MFA.
// Prérequis : TOTP activé dans le projet Supabase (Authentication → MFA).
import { supabase } from "@/lib/supabase/client";

export type EnrollData = { factorId: string; qr: string; secret: string };

// Statut MFA de l'utilisateur courant.
export async function mfaStatus(): Promise<{ enrolled: boolean; factorId?: string }> {
  if (!supabase) return { enrolled: false };
  const { data } = await supabase.auth.mfa.listFactors();
  const totp = data?.totp?.[0];
  return totp ? { enrolled: true, factorId: totp.id } : { enrolled: false };
}

// Démarre l'enrôlement : nettoie les facteurs non vérifiés en attente, puis génère
// un nouveau secret TOTP + QR à scanner dans l'appli authenticator.
export async function enrollTotp(): Promise<{ ok: boolean; data?: EnrollData; error?: string }> {
  if (!supabase) return { ok: false, error: "Service indisponible." };
  try {
    const { data: all } = await supabase.auth.mfa.listFactors();
    for (const f of all?.all ?? []) if (f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
  } catch { /* best-effort */ }
  // issuer : nom affiché dans l'appli authenticator (à défaut, l'URL du site, ex. « localhost »).
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", issuer: "onead.dj", friendlyName: `ONEAD-${Date.now()}` });
  if (error || !data) return { ok: false, error: error?.message || "Enrôlement impossible (TOTP activé côté Supabase ?)." };
  return { ok: true, data: { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret } };
}

// Confirme l'enrôlement : challenge + vérification du 1er code saisi par l'utilisateur.
export async function confirmEnroll(factorId: string, code: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: "Service indisponible." };
  const { data: ch, error: chErr } = await supabase.auth.mfa.challenge({ factorId });
  if (chErr || !ch) return { ok: false, error: chErr?.message || "Challenge impossible." };
  const { error } = await supabase.auth.mfa.verify({ factorId, challengeId: ch.id, code: code.trim() });
  return error ? { ok: false, error: "Code incorrect — réessayez avec le code affiché à l'instant." } : { ok: true };
}

// Désactive la MFA (retire le facteur TOTP).
export async function unenrollTotp(factorId: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: "Service indisponible." };
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  return error ? { ok: false, error: error.message } : { ok: true };
}

// Récupération de mot de passe : la session issue du lien e-mail est en aal1 et Supabase exige aal2
// si la MFA est active. Renvoie required=true et un challenge si le code TOTP doit être demandé.
export async function mfaChallengeIfRequired(): Promise<{ required: boolean; factorId?: string; challengeId?: string; error?: string }> {
  if (!supabase) return { required: false };
  try {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totp = factors?.totp?.[0];
      if (totp) {
        const { data: ch, error } = await supabase.auth.mfa.challenge({ factorId: totp.id });
        if (error || !ch) return { required: true, error: error?.message || "Challenge impossible." };
        return { required: true, factorId: totp.id, challengeId: ch.id };
      }
    }
  } catch { /* MFA indisponible : pas d'élévation requise */ }
  return { required: false };
}

// Vérifie le code TOTP (6 chiffres) et élève la session courante en aal2.
export async function mfaVerifyCode(factorId: string, challengeId: string, code: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: "Service indisponible." };
  const { error } = await supabase.auth.mfa.verify({ factorId, challengeId, code: code.trim() });
  return error ? { ok: false, error: "Code incorrect ou expiré." } : { ok: true };
}
