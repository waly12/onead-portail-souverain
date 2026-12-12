"use client";
// « Mon profil » : lecture et mise à jour du profil de l'utilisateur connecté. La RLS
// (profiles_self_update) limite l'update à auth.uid() = user_id ; l'e-mail pro est en lecture seule.
import { supabase } from "@/lib/supabase/client";

export type MyProfile = {
  userId: string;
  email: string | null; // e-mail du compte auth (pro) — lecture seule.
  role: string | null;
  displayName: string | null;
  fonction: string | null;
  telFixe: string | null;
  telMobile: string | null;
  emailPerso: string | null;
  bio: string | null;
  avatarUrl: string | null;
};

// Lit le profil du compte connecté (select("*") : tolère l'absence de colonnes optionnelles).
export async function getMyProfile(): Promise<MyProfile | null> {
  if (!supabase) return null;
  const { data: u } = await supabase.auth.getUser();
  const user = u.user;
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle();
  const r = (data ?? {}) as Record<string, unknown>;
  const str = (v: unknown): string | null => (typeof v === "string" ? v : null);
  return {
    userId: user.id,
    email: user.email ?? null,
    role: str(r.role),
    displayName: str(r.display_name),
    fonction: str(r.fonction),
    telFixe: str(r.tel_fixe),
    telMobile: str(r.tel_mobile),
    emailPerso: str(r.email_perso),
    bio: str(r.bio),
    avatarUrl: str(r.avatar_url),
  };
}

// camelCase (UI) → snake_case (colonnes) ; seules les clés fournies sont envoyées.
const COLUMN: Record<string, string> = {
  displayName: "display_name",
  fonction: "fonction",
  telFixe: "tel_fixe",
  telMobile: "tel_mobile",
  emailPerso: "email_perso",
  bio: "bio",
  avatarUrl: "avatar_url",
};

export async function updateMyProfile(
  fields: Partial<{ displayName: string; fonction: string; telFixe: string; telMobile: string; emailPerso: string; bio: string; avatarUrl: string }>,
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: "Service indisponible (base non branchée)." };
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user?.id;
  if (!uid) return { ok: false, error: "Session expirée — reconnectez-vous." };

  const patch: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    const col = COLUMN[k];
    if (col && v !== undefined) patch[col] = v;
  }
  if (Object.keys(patch).length === 0) return { ok: true };

  const { data, error } = await supabase.from("profiles").update(patch).eq("user_id", uid).select("user_id");
  if (error) return { ok: false, error: error.message };
  if (!data || data.length === 0) return { ok: false, error: "Modification non enregistrée (droits ou session). Reconnectez-vous." };
  return { ok: true };
}
