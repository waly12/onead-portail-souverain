"use client";
// Store local (localStorage), repli hors ligne quand Supabase n'est pas configuré. Mêmes signatures que db.ts.
// Admin = tout ; éditeur = ses propres lignes ; contenu système (owner null) et singletons = admin uniquement.
import type { Db, Row, Session } from "./types";
import { seedDb, seedSingletons } from "./seed";

const DB_KEY = "onead:admin:db:v1";
const SG_KEY = "onead:admin:singletons:v1";

const uid = (): string =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `id-${Date.now().toString(36)}-${Math.random().toString(16).slice(2, 8)}`;

const now = () => new Date().toISOString();

function loadDb(): Db {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as Db;
  } catch {
    /* données corrompues : réinitialisation */
  }
  const seeded = seedDb();
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
  } catch {
    /* no-op */
  }
  return seeded;
}
function saveDb(db: Db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* no-op */
  }
}

function loadSingletons(): Record<string, Record<string, unknown>> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(SG_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* reseed */
  }
  const seeded = seedSingletons();
  try {
    localStorage.setItem(SG_KEY, JSON.stringify(seeded));
  } catch {
    /* no-op */
  }
  return seeded;
}
function saveSingletons(sg: Record<string, Record<string, unknown>>) {
  try {
    localStorage.setItem(SG_KEY, JSON.stringify(sg));
  } catch {
    /* no-op */
  }
}

// Permissions
const isAdmin = (s: Session) => s.role === "admin";
// Lecture ouverte à tous ; modification réservée au propriétaire de la ligne ou à un admin.
export const canEditRow = (r: Row, s: Session) => s.role === "admin" || r.owner === s.userId;

// Lecture
export function list(col: string, s: Session, opts: { trash?: boolean } = {}): Row[] {
  const db = loadDb();
  return (db[col] || [])
    // Actifs : lisibles par tous. Corbeille : uniquement les lignes modifiables.
    .filter((r) => (opts.trash ? !!r.deletedAt && canEditRow(r, s) : !r.deletedAt))
    .sort((a, b) => {
      const oa = typeof a.ordre === "number" ? a.ordre : 0;
      const ob = typeof b.ordre === "number" ? b.ordre : 0;
      if (oa !== ob) return oa - ob;
      return String(b.updatedAt).localeCompare(String(a.updatedAt));
    });
}

export function getRow(col: string, id: string, _s: Session): Row | null {
  const db = loadDb();
  return (db[col] || []).find((x) => x.id === id) || null;
}

export function counts(s: Session): Record<string, { live: number; trash: number }> {
  const db = loadDb();
  const out: Record<string, { live: number; trash: number }> = {};
  for (const col of Object.keys(db)) {
    const rows = db[col] || [];
    out[col] = {
      live: rows.filter((r) => !r.deletedAt).length,
      trash: rows.filter((r) => !!r.deletedAt && canEditRow(r, s)).length,
    };
  }
  return out;
}

// Écriture
export function create(col: string, data: Record<string, unknown>, s: Session): Row {
  const db = loadDb();
  const ts = now();
  const row: Row = {
    ...data,
    id: uid(),
    owner: s.userId,
    createdBy: s.userId,
    updatedBy: s.userId,
    createdAt: ts,
    updatedAt: ts,
    deletedAt: null,
  };
  db[col] = [row, ...(db[col] || [])];
  saveDb(db);
  return row;
}

export function update(col: string, id: string, patch: Record<string, unknown>, s: Session): Row | null {
  const db = loadDb();
  const arr = db[col] || [];
  const i = arr.findIndex((r) => r.id === id);
  if (i < 0 || !canEditRow(arr[i], s)) return null;
  arr[i] = { ...arr[i], ...patch, id: arr[i].id, owner: arr[i].owner, updatedBy: s.userId, updatedAt: now() };
  saveDb(db);
  return arr[i];
}

export function softDelete(col: string, id: string, s: Session): boolean {
  const db = loadDb();
  const arr = db[col] || [];
  const i = arr.findIndex((r) => r.id === id);
  if (i < 0 || !canEditRow(arr[i], s)) return false;
  arr[i] = { ...arr[i], deletedAt: now(), updatedBy: s.userId };
  saveDb(db);
  return true;
}

export function restore(col: string, id: string, s: Session): boolean {
  const db = loadDb();
  const arr = db[col] || [];
  const i = arr.findIndex((r) => r.id === id);
  if (i < 0 || !canEditRow(arr[i], s)) return false;
  arr[i] = { ...arr[i], deletedAt: null, updatedBy: s.userId, updatedAt: now() };
  saveDb(db);
  return true;
}

export function hardDelete(col: string, id: string, s: Session): boolean {
  const db = loadDb();
  const arr = db[col] || [];
  const r = arr.find((x) => x.id === id);
  if (!r || !canEditRow(r, s)) return false;
  db[col] = arr.filter((x) => x.id !== id);
  saveDb(db);
  return true;
}

// Singletons (admin uniquement)
export function getSingleton(col: string): Record<string, unknown> {
  return loadSingletons()[col] || {};
}
export function saveSingleton(col: string, data: Record<string, unknown>, s: Session): boolean {
  if (!isAdmin(s)) return false;
  const sg = loadSingletons();
  sg[col] = { ...data, updatedAt: now(), updatedBy: s.userId };
  saveSingletons(sg);
  return true;
}
