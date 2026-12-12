"use client";
// Couche d'accès données de l'admin : Supabase si branché, sinon repli localStorage.
// Interface asynchrone unique pour les composants ; mapping camelCase (registre) ↔ snake_case (SQL).
import { supabase } from "@/lib/supabase/client";
import type { Row, Session } from "./types";
import { ALL_COLLECTIONS, byKey } from "./registry";
import { TABLE, DATE_COL, camelToSnake, rowFromDb, toDbFields, singletonFromDb } from "./mapping";
import * as local from "./store";

export { canEditRow } from "./store";

const CONTENT_KEYS = ALL_COLLECTIONS.map((c) => c.key);

// Après une écriture, demande au serveur de régénérer les pages publiques (/api/revalidate).
// Appel non bloquant : en cas d'échec, l'ISR (60 s) prend le relais.
async function pingRevalidate(): Promise<void> {
  try {
    if (!supabase) return;
    const token = (await supabase.auth.getSession()).data.session?.access_token;
    if (!token) return;
    await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` }, keepalive: true });
  } catch {
    /* échec ignoré : revalidation ISR à 60 s */
  }
}

// Lecture
export async function list(col: string, s: Session, opts: { trash?: boolean } = {}): Promise<Row[]> {
  if (!supabase) return local.list(col, s, opts);
  let q = supabase.from(TABLE[col]).select("*");
  q = opts.trash ? q.not("deleted_at", "is", null) : q.is("deleted_at", null);
  const { data, error } = await q.order("ordre", { ascending: true }).order("updated_at", { ascending: false });
  if (error || !data) return [];
  let rows = data.map((r) => rowFromDb(col, r as Record<string, unknown>));
  if (opts.trash) rows = rows.filter((r) => local.canEditRow(r, s)); // corbeille = ce qu'on peut gérer
  return rows;
}

export async function getRow(col: string, id: string, s: Session): Promise<Row | null> {
  if (!supabase) return local.getRow(col, id, s);
  const { data, error } = await supabase.from(TABLE[col]).select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  return rowFromDb(col, data as Record<string, unknown>);
}

export async function counts(s: Session): Promise<Record<string, { live: number; trash: number }>> {
  if (!supabase) return local.counts(s);
  const out: Record<string, { live: number; trash: number }> = {};
  await Promise.all(
    CONTENT_KEYS.map(async (col) => {
      const table = TABLE[col];
      const live = await supabase!.from(table).select("*", { count: "exact", head: true }).is("deleted_at", null);
      let tq = supabase!.from(table).select("*", { count: "exact", head: true }).not("deleted_at", "is", null);
      if (s.role !== "admin") tq = tq.eq("owner_id", s.userId);
      const trash = await tq;
      out[col] = { live: live.count ?? 0, trash: trash.count ?? 0 };
    }),
  );
  return out;
}

// Écriture
// Slug technique (adresse /medias/<slug>, page légale) : généré depuis le titre FR, jamais saisi
// ni affiché en régie. Minuscules, sans accents, tirets ; repli horodaté si titre vide.
function slugify(v: unknown): string {
  const src = v && typeof v === "object" ? String((v as Record<string, unknown>).fr ?? "") : String(v ?? "");
  const s = src.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  return s || `element-${Date.now().toString(36)}`;
}

export async function create(col: string, data: Record<string, unknown>, s: Session): Promise<Row | null> {
  if (!supabase) return local.create(col, data, s);
  const def = byKey(col);
  const payload = toDbFields(col, data, "insert");
  if (def?.autoSlug && !payload.slug) payload.slug = slugify(data[def.autoSlug]);
  let { data: r, error } = await supabase.from(TABLE[col]).insert(payload).select("*").single();
  // Slug déjà pris (contrainte unique) : suffixe court et nouvel essai.
  if (error?.code === "23505" && def?.autoSlug) {
    payload.slug = `${payload.slug}-${Date.now().toString(36).slice(-4)}`;
    ({ data: r, error } = await supabase.from(TABLE[col]).insert(payload).select("*").single());
  }
  if (error) console.error("[create]", col, error);
  if (error || !r) return null;
  void pingRevalidate();
  return rowFromDb(col, r as Record<string, unknown>);
}

export async function update(col: string, id: string, patch: Record<string, unknown>, s: Session): Promise<Row | null> {
  if (!supabase) return local.update(col, id, patch, s);
  const { data: r, error } = await supabase.from(TABLE[col]).update(toDbFields(col, patch, "update")).eq("id", id).select("*").maybeSingle();
  if (error) console.error("[update]", col, error);
  if (error || !r) return null;
  void pingRevalidate();
  return rowFromDb(col, r as Record<string, unknown>);
}

export async function softDelete(col: string, id: string, s: Session): Promise<boolean> {
  if (!supabase) return local.softDelete(col, id, s);
  const { data, error } = await supabase.from(TABLE[col]).update({ deleted_at: new Date().toISOString() }).eq("id", id).select("id");
  const ok = !error && !!data && data.length > 0;
  if (ok) void pingRevalidate();
  return ok;
}

export async function restore(col: string, id: string, s: Session): Promise<boolean> {
  if (!supabase) return local.restore(col, id, s);
  const { data, error } = await supabase.from(TABLE[col]).update({ deleted_at: null }).eq("id", id).select("id");
  const ok = !error && !!data && data.length > 0;
  if (ok) void pingRevalidate();
  return ok;
}

export async function hardDelete(col: string, id: string, s: Session): Promise<boolean> {
  if (!supabase) return local.hardDelete(col, id, s);
  const { data, error } = await supabase.from(TABLE[col]).delete().eq("id", id).select("id");
  const ok = !error && !!data && data.length > 0;
  if (ok) void pingRevalidate();
  return ok;
}

// Singletons
export async function getSingleton(col: string): Promise<Record<string, unknown>> {
  if (!supabase) return local.getSingleton(col);
  const { data } = await supabase.from(TABLE[col]).select("*").eq("id", 1).maybeSingle();
  return data ? singletonFromDb(data as Record<string, unknown>) : {};
}

export async function saveSingleton(col: string, data: Record<string, unknown>, s: Session): Promise<boolean> {
  if (!supabase) return local.saveSingleton(col, data, s);
  if (s.role !== "admin") return false;
  const def = byKey(col);
  const payload: Record<string, unknown> = {};
  for (const f of def?.fields ?? []) {
    const v = data[f.key];
    const column = camelToSnake(f.key);
    if (f.type === "number") payload[column] = v === "" || v == null ? null : Number(v);
    else if (f.type === "date") payload[column] = v === "" || v == null ? null : v;
    else payload[column] = v ?? null;
  }
  const { error } = await supabase.from(TABLE[col]).update(payload).eq("id", 1).select("id");
  if (!error) void pingRevalidate();
  return !error;
}
