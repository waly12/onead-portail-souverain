import { NextResponse } from "next/server";
import { requireAdmin, superOnly } from "./_guard";

// La clé service + l'Admin API Supabase exigent l'exécution Node (pas edge).
export const runtime = "nodejs";

// camelCase (UI) → snake_case (colonnes profiles). Seules ces clés sont écrites.
const COLUMN: Record<string, string> = {
  displayName: "display_name",
  fonction: "fonction",
  telFixe: "tel_fixe",
  telMobile: "tel_mobile",
  emailPerso: "email_perso",
  bio: "bio",
  avatarUrl: "avatar_url",
};

// Normalise une valeur texte : chaîne non vide (rognée) sinon null.
const clean = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const str = (v: unknown): string => (typeof v === "string" ? v : "");

async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  try {
    return (await req.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

// GET : liste des agents (comptes auth + fiches profil fusionnés)
export async function GET(req: Request) {
  const g = await requireAdmin(req);
  if (!g.ok) return g.response;

  const { data: list, error } = await g.service.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: profs } = await g.service.from("profiles").select("*");
  const byId = new Map<string, Record<string, unknown>>();
  for (const p of profs ?? []) byId.set(String(p.user_id), p);

  // « actif » = compte utilisable : e-mail confirmé et non banni (ban_duration Supabase).
  const now = Date.now();
  const agents = list.users.map((u) => {
    const p = byId.get(u.id) ?? {};
    const bannedUntil = (u as { banned_until?: string | null }).banned_until;
    const banned = bannedUntil ? Date.parse(bannedUntil) > now : false;
    return {
      userId: u.id,
      email: u.email ?? null,
      role: p.role === "admin" ? "admin" : "editor",
      isSuper: p.is_super === true,
      active: !!u.email_confirmed_at && !banned,
      displayName: (p.display_name as string) ?? null,
      fonction: (p.fonction as string) ?? null,
      telFixe: (p.tel_fixe as string) ?? null,
      telMobile: (p.tel_mobile as string) ?? null,
      emailPerso: (p.email_perso as string) ?? null,
      bio: (p.bio as string) ?? null,
      avatarUrl: (p.avatar_url as string) ?? null,
      createdAt: u.created_at ?? null,
    };
  });
  // Plus récents d'abord.
  agents.sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")));

  return NextResponse.json({ agents });
}

// POST : créer un agent (compte auth + fiche profil)
export async function POST(req: Request) {
  const g = await requireAdmin(req);
  if (!g.ok) return g.response;
  if (!g.isSuper) return superOnly();

  const body = await readBody(req);
  if (!body) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });

  const email = str(body.email).trim().toLowerCase();
  if (!email) return NextResponse.json({ error: "L'e-mail est requis." }, { status: 400 });
  const role = body.role === "admin" ? "admin" : "editor";

  // Mot de passe temporaire généré côté serveur : « Onead@ » + année + 6 chiffres.
  const tempPassword = `Onead@${new Date().getFullYear()}${String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0")}`;

  const { data: created, error: cErr } = await g.service.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { must_change_password: true },
  });

  if (cErr || !created?.user) {
    const code = (cErr as { code?: string } | null)?.code;
    const status = (cErr as { status?: number } | null)?.status;
    const msg = (cErr?.message || "").toLowerCase();
    if (code === "email_exists" || status === 422 || msg.includes("already") || msg.includes("registered") || msg.includes("exist")) {
      return NextResponse.json({ error: "Un compte existe déjà avec cet e-mail." }, { status: 409 });
    }
    return NextResponse.json({ error: cErr?.message || "Échec de la création du compte." }, { status: 400 });
  }

  // Fiche profil (upsert : un éventuel trigger handle_new_user a pu la pré-créer).
  const profile: Record<string, unknown> = {
    user_id: created.user.id,
    role,
    display_name: clean(body.displayName),
    fonction: clean(body.fonction),
    tel_fixe: clean(body.telFixe),
    tel_mobile: clean(body.telMobile),
    email_perso: clean(body.emailPerso),
    bio: clean(body.bio),
    avatar_url: clean(body.avatarUrl),
  };
  const { error: pErr } = await g.service.from("profiles").upsert(profile, { onConflict: "user_id" });
  if (pErr) {
    // Rollback : évite un compte auth orphelin si la fiche échoue.
    await g.service.auth.admin.deleteUser(created.user.id).catch(() => {});
    return NextResponse.json({ error: pErr.message }, { status: 400 });
  }

  // Mot de passe renvoyé une seule fois, à l'administrateur appelant, pour transmission à l'agent.
  return NextResponse.json({ ok: true, tempPassword });
}

// PATCH : modifier la fiche et le rôle (l'e-mail de connexion reste inchangé)
export async function PATCH(req: Request) {
  const g = await requireAdmin(req);
  if (!g.ok) return g.response;
  if (!g.isSuper) return superOnly();

  const body = await readBody(req);
  if (!body) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });

  const userId = str(body.userId).trim();
  if (!userId) return NextResponse.json({ error: "Identifiant manquant." }, { status: 400 });

  // Activation / désactivation du compte (ban/unban Supabase) — jamais son propre compte.
  if (typeof body.active === "boolean") {
    if (userId === g.callerId) return NextResponse.json({ error: "Vous ne pouvez pas désactiver votre propre compte." }, { status: 400 });
    const { error } = await g.service.auth.admin.updateUserById(userId, { ban_duration: body.active ? "none" : "876000h" });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  const patch: Record<string, unknown> = {};
  for (const [k, col] of Object.entries(COLUMN)) {
    if (k in body) patch[col] = clean(body[k]);
  }

  if (body.role === "admin" || body.role === "editor") {
    // Le dernier administrateur ne peut pas être rétrogradé.
    if (body.role === "editor") {
      const { data: admins } = await g.service.from("profiles").select("user_id").eq("role", "admin");
      const ids = (admins ?? []).map((a) => String(a.user_id));
      if (ids.length <= 1 && ids.includes(userId)) {
        return NextResponse.json({ error: "Impossible : c'est le dernier administrateur de la régie." }, { status: 400 });
      }
    }
    patch.role = body.role;
  }

  if (Object.keys(patch).length === 0) return NextResponse.json({ ok: true });

  const { error } = await g.service.from("profiles").update(patch).eq("user_id", userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

// DELETE : supprimer un agent (profil supprimé en cascade par la FK)
export async function DELETE(req: Request) {
  const g = await requireAdmin(req);
  if (!g.ok) return g.response;
  if (!g.isSuper) return superOnly();

  const body = await readBody(req);
  if (!body) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });

  const userId = str(body.userId).trim();
  if (!userId) return NextResponse.json({ error: "Identifiant manquant." }, { status: 400 });
  if (userId === g.callerId) return NextResponse.json({ error: "Vous ne pouvez pas supprimer votre propre compte." }, { status: 400 });

  const { error } = await g.service.auth.admin.deleteUser(userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
