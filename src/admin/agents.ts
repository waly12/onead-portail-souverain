"use client";
// Appels du module « Agents » vers /api/admin/agents, avec le jeton Supabase de l'utilisateur.
// Le serveur revérifie les droits ; la clé service reste côté serveur.
import { supabase } from "@/lib/supabase/client";

export type Agent = {
  userId: string;
  email: string | null;
  role: "admin" | "editor";
  isSuper: boolean;
  active: boolean;
  displayName: string | null;
  fonction: string | null;
  telFixe: string | null;
  telMobile: string | null;
  emailPerso: string | null;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string | null;
};

export type AgentInput = {
  email?: string;
  role?: "admin" | "editor";
  displayName?: string;
  fonction?: string;
  telFixe?: string;
  telMobile?: string;
  emailPerso?: string;
  bio?: string;
  avatarUrl?: string;
};

const API = "/api/admin/agents";

async function authHeaders(json = false): Promise<Record<string, string>> {
  const token = supabase ? (await supabase.auth.getSession()).data.session?.access_token : undefined;
  return {
    ...(json ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function asJson(res: Response): Promise<Record<string, unknown>> {
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function listAgents(): Promise<{ agents?: Agent[]; error?: string }> {
  try {
    const res = await fetch(API, { headers: await authHeaders(), cache: "no-store" });
    const j = await asJson(res);
    if (!res.ok) return { error: (j.error as string) || "Échec du chargement des agents." };
    return { agents: (j.agents as Agent[]) ?? [] };
  } catch {
    return { error: "Service injoignable — vérifiez votre connexion." };
  }
}

export async function createAgent(payload: AgentInput): Promise<{ tempPassword?: string; error?: string }> {
  try {
    const res = await fetch(API, { method: "POST", headers: await authHeaders(true), body: JSON.stringify(payload) });
    const j = await asJson(res);
    if (!res.ok) return { error: (j.error as string) || "Échec de la création." };
    return { tempPassword: j.tempPassword as string };
  } catch {
    return { error: "Service injoignable — vérifiez votre connexion." };
  }
}

export async function updateAgent(payload: AgentInput & { userId: string }): Promise<{ ok?: boolean; error?: string }> {
  try {
    const res = await fetch(API, { method: "PATCH", headers: await authHeaders(true), body: JSON.stringify(payload) });
    const j = await asJson(res);
    if (!res.ok) return { error: (j.error as string) || "Échec de l'enregistrement." };
    return { ok: true };
  } catch {
    return { error: "Service injoignable — vérifiez votre connexion." };
  }
}

// Active / désactive un compte (ban/unban côté serveur), réservé au super-admin (vérifié par l'API).
export async function setAgentActive(userId: string, active: boolean): Promise<{ ok?: boolean; error?: string }> {
  try {
    const res = await fetch(API, { method: "PATCH", headers: await authHeaders(true), body: JSON.stringify({ userId, active }) });
    const j = await asJson(res);
    if (!res.ok) return { error: (j.error as string) || "Échec de la mise à jour du statut." };
    return { ok: true };
  } catch {
    return { error: "Service injoignable — vérifiez votre connexion." };
  }
}

export async function deleteAgent(userId: string): Promise<{ ok?: boolean; error?: string }> {
  try {
    const res = await fetch(API, { method: "DELETE", headers: await authHeaders(true), body: JSON.stringify({ userId }) });
    const j = await asJson(res);
    if (!res.ok) return { error: (j.error as string) || "Échec de la suppression." };
    return { ok: true };
  } catch {
    return { error: "Service injoignable — vérifiez votre connexion." };
  }
}
