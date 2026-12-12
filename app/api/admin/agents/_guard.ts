import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Garde d'accès du module « Agents » : réservé aux administrateurs (éditeur refusé).
// Lecture (GET) : tout administrateur ; écriture de comptes (POST/PATCH/DELETE) : super-admin uniquement.
// La clé service reste strictement côté serveur.
const SB_URL = process.env.SUPABASE_INTERNAL_URL || process.env.NEXT_PUBLIC_SUPABASE_URL; // interne (souverain) sinon public
const SB_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SB_SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;

export type Guard =
  | { ok: true; service: SupabaseClient; callerId: string; role: "admin" | "editor"; isSuper: boolean }
  | { ok: false; response: NextResponse };

const fail = (error: string, status: number): Guard => ({ ok: false, response: NextResponse.json({ error }, { status }) });

// Valide le jeton Bearer (getUser sur client anon), lit role et is_super avec le client service
// (hors RLS), refuse un éditeur (403).
export async function requireAdmin(req: Request): Promise<Guard> {
  if (!SB_URL || !SB_ANON || !SB_SERVICE) return fail("Service non configuré.", 503);

  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return fail("Non authentifié.", 401);

  const anon = createClient(SB_URL, SB_ANON, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: u, error: uErr } = await anon.auth.getUser(token);
  if (uErr || !u.user) return fail("Non authentifié.", 401);

  const service = createClient(SB_URL, SB_SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: prof, error: pErr } = await service.from("profiles").select("role, is_super").eq("user_id", u.user.id).maybeSingle();
  if (pErr) return fail("Vérification des droits impossible.", 500);

  const role: "admin" | "editor" = prof?.role === "admin" ? "admin" : "editor";
  if (role !== "admin") return fail("Accès réservé aux administrateurs.", 403);

  return { ok: true, service, callerId: u.user.id, role, isSuper: prof?.is_super === true };
}

// Verrou d'écriture de comptes : seul un super-admin crée/modifie/active/supprime.
export const superOnly = (): NextResponse =>
  NextResponse.json({ error: "Gestion des comptes réservée au super-administrateur." }, { status: 403 });
