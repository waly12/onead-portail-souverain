/* Tests de la régie sur la base de développement, via src/admin/mapping.ts : correspondance
   champs/colonnes, relecture après écriture, valeurs par défaut, corbeille, rôles, RLS et réglages globaux.
   Les comptes ne sont pas modifiés ; les lignes de test sont supprimées et les réglages restaurés,
   puis le nombre de lignes par table est comparé à l'état initial.
   Lancement : npm run test:admin (code de sortie 1 en cas d'échec). */
import { readFileSync } from "node:fs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ALL_COLLECTIONS, SINGLETONS, type CollectionDef, type FieldDef } from "../src/admin/registry";
import { TABLE, toDbFields } from "../src/admin/mapping";

// Variables lues dans .env.local
const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const val = (k: string) => new RegExp(`(^|\\n)${k}=(.+)`).exec(env)?.[2]?.trim();
const URL_ = val("NEXT_PUBLIC_SUPABASE_URL");
const ANON = val("NEXT_PUBLIC_SUPABASE_ANON_KEY");
if (!URL_ || !ANON) throw new Error("Clés Supabase absentes de .env.local");

// Comptes de test lus dans .env.local (non versionné), jamais dans le code.
const ADMIN = { email: val("E2E_ADMIN_EMAIL") ?? "", password: val("E2E_ADMIN_PW") ?? "" };
const ED1 = { email: val("E2E_ED1_EMAIL") ?? "", password: val("E2E_ED1_PW") ?? "" };
const ED2 = { email: val("E2E_ED2_EMAIL") ?? "", password: val("E2E_ED2_PW") ?? "" };
if (!ADMIN.email || !ADMIN.password || !ED1.email || !ED1.password || !ED2.email || !ED2.password) {
  throw new Error("Comptes E2E absents — définir E2E_ADMIN_EMAIL/PW, E2E_ED1_EMAIL/PW, E2E_ED2_EMAIL/PW dans .env.local");
}

const TAG = "E2E-" + Date.now(); // marqueur unique de cette exécution

type Res = { grp: string; name: string; ok: boolean; detail?: string };
const results: Res[] = [];
const ok = (grp: string, name: string) => results.push({ grp, name, ok: true });
const ko = (grp: string, name: string, detail: string) => results.push({ grp, name, ok: false, detail });

// Lignes créées, supprimées en fin d'exécution.
const created: { table: string; id: string }[] = [];

// Valeurs de test par type de champ ; `u` rend les textes uniques (colonnes UNIQUE comme slug).
let seq = 0;
function sample(f: FieldDef, variant: "a" | "b", u: number): unknown {
  switch (f.type) {
    case "i18n":
    case "i18n-long":
      return { fr: `${TAG} ${f.key} FR ${variant}${u}`, ar: `${TAG} ${f.key} AR ${variant}${u}`, en: `${TAG} ${f.key} EN ${variant}${u}` };
    case "number":
      return variant === "a" ? 42 : 7;
    case "boolean":
      return variant === "a";
    case "date":
      return variant === "a" ? "2030-06-15" : "2031-01-20";
    case "url":
      return `https://exemple.dj/${f.key}-${variant}${u}`;
    case "select":
      // première option pour "a", dernière pour "b"
      return (variant === "a" ? f.options?.[0] : f.options?.[f.options.length - 1])?.value ?? "";
    default: // text / textarea
      return `${TAG} ${f.key} ${variant}${u}`;
  }
}
const fullPayload = (def: CollectionDef, variant: "a" | "b") => {
  const u = ++seq;
  return Object.fromEntries(def.fields.map((f) => [f.key, sample(f, variant, u)]));
};
const requiredPayload = (def: CollectionDef) => {
  const u = ++seq;
  return Object.fromEntries(def.fields.filter((f) => f.required).map((f) => [f.key, sample(f, "a", u)]));
};

// Comparaison tolérante aux formats renvoyés par PostgREST (jsonb, numeric en texte, dates, booléens).
const stable = (v: unknown): string => {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const o = v as Record<string, unknown>;
    return "{" + Object.keys(o).sort().map((k) => `${k}:${stable(o[k])}`).join(",") + "}";
  }
  return JSON.stringify(v);
};
function valEq(expected: unknown, actual: unknown): boolean {
  if (expected && typeof expected === "object") return stable(expected) === stable(actual);
  if (typeof expected === "number") return Number(actual) === expected;
  if (typeof expected === "boolean") return Boolean(actual) === expected;
  return String(actual) === String(expected);
}

// Vérifie que chaque colonne écrite (toDbFields) se relit à l'identique.
function assertRoundTrip(grp: string, label: string, cols: Record<string, unknown>, row: Record<string, unknown>) {
  const bad: string[] = [];
  for (const [col, exp] of Object.entries(cols)) {
    if (!valEq(exp, row[col])) bad.push(`${col} (attendu ${stable(exp)} ≠ relu ${stable(row[col])})`);
  }
  if (bad.length) ko(grp, label, bad.join(" | "));
  else ok(grp, label);
}

// Cycle CRUD complet sur une collection pour un rôle donné.
async function testCollection(sb: SupabaseClient, def: CollectionDef, role: string) {
  const grp = `${def.key} [${role}]`;
  const table = TABLE[def.key];

  // Création avec tous les champs
  const fullCols = toDbFields(def.key, fullPayload(def, "a"));
  const ins = await sb.from(table).insert(fullCols).select("*").single();
  if (ins.error || !ins.data) { ko(grp, "create (tous champs)", ins.error?.message ?? "aucune ligne"); return; }
  const id = String((ins.data as { id: string }).id);
  created.push({ table, id });
  assertRoundTrip(grp, "create round-trip", fullCols, ins.data as Record<string, unknown>);

  // Création avec les seuls champs requis : les défauts DB doivent suffire
  const minCols = toDbFields(def.key, requiredPayload(def));
  const insMin = await sb.from(table).insert(minCols).select("*").single();
  if (insMin.error || !insMin.data) ko(grp, "create (requis seuls)", insMin.error?.message ?? "aucune ligne");
  else { ok(grp, "create (requis seuls)"); created.push({ table, id: String((insMin.data as { id: string }).id) }); }

  // Mise à jour de tous les champs
  const updCols = toDbFields(def.key, fullPayload(def, "b"));
  const upd = await sb.from(table).update(updCols).eq("id", id).select("*").single();
  if (upd.error || !upd.data) ko(grp, "update (tous champs)", upd.error?.message ?? "aucune ligne");
  else assertRoundTrip(grp, "update round-trip", updCols, upd.data as Record<string, unknown>);

  // Mise à la corbeille
  const del = await sb.from(table).update({ deleted_at: new Date().toISOString() }).eq("id", id).select("id, deleted_at");
  if (del.error || !del.data?.length || !(del.data[0] as { deleted_at: string }).deleted_at) ko(grp, "soft-delete", del.error?.message ?? "deleted_at non posé");
  else {
    const live = await sb.from(table).select("id").eq("id", id).is("deleted_at", null);
    if (live.data?.length) ko(grp, "soft-delete (hors liste active)", "encore visible en actif");
    else ok(grp, "soft-delete");
  }

  // Restauration
  const res = await sb.from(table).update({ deleted_at: null }).eq("id", id).select("id, deleted_at");
  if (res.error || !res.data?.length || (res.data[0] as { deleted_at: string | null }).deleted_at) ko(grp, "restore", res.error?.message ?? "non restauré");
  else ok(grp, "restore");

  // Suppression définitive
  const hard = await sb.from(table).delete().eq("id", id).select("id");
  if (hard.error) ko(grp, "hard-delete", hard.error.message);
  else {
    const gone = await sb.from(table).select("id").eq("id", id);
    if (gone.data?.length) ko(grp, "hard-delete (disparue)", "encore présente");
    else { ok(grp, "hard-delete"); rm(table, id); }
  }
}

// Retire une ligne déjà supprimée de la liste de nettoyage.
function rm(table: string, id: string) {
  const i = created.findIndex((c) => c.table === table && c.id === id);
  if (i >= 0) created.splice(i, 1);
}

// RLS : un éditeur ne peut ni modifier ni supprimer la ligne d'un autre éditeur.
async function testOwnership(ed1: SupabaseClient, ed2: SupabaseClient, admin: SupabaseClient, def: CollectionDef) {
  const grp = `cloisonnement [${def.key}]`;
  const table = TABLE[def.key];
  const ins = await ed1.from(table).insert(toDbFields(def.key, fullPayload(def, "a"))).select("*").single();
  if (ins.error || !ins.data) { ko(grp, "éd.1 crée sa ligne", ins.error?.message ?? "aucune ligne"); return; }
  const id = String((ins.data as { id: string }).id);
  created.push({ table, id });

  // La mise à jour par l'éditeur 2 ne doit modifier aucune ligne
  const upd = await ed2.from(table).update(toDbFields(def.key, fullPayload(def, "b"))).eq("id", id).select("id");
  if (!upd.error && (!upd.data || upd.data.length === 0)) ok(grp, "éd.2 ne peut PAS modifier");
  else ko(grp, "éd.2 ne peut PAS modifier", upd.error ? upd.error.message : "la modif a été acceptée (FAILLE)");

  const del = await ed2.from(table).update({ deleted_at: new Date().toISOString() }).eq("id", id).select("id");
  if (!del.error && (!del.data || del.data.length === 0)) ok(grp, "éd.2 ne peut PAS supprimer");
  else ko(grp, "éd.2 ne peut PAS supprimer", del.error ? del.error.message : "la suppression a été acceptée (FAILLE)");

  const admUpd = await admin.from(table).update(toDbFields(def.key, fullPayload(def, "b"))).eq("id", id).select("id");
  if (!admUpd.error && admUpd.data?.length) ok(grp, "admin peut modifier");
  else ko(grp, "admin peut modifier", admUpd.error?.message ?? "aucune ligne");

  const hard = await admin.from(table).delete().eq("id", id).select("id");
  if (!hard.error) rm(table, id);
}

// Chaque option de select du registre doit être acceptée par les contraintes CHECK de la base.
// Une ligne est insérée puis supprimée pour chaque valeur.
async function testSelectOptions(sb: SupabaseClient, def: CollectionDef) {
  const selects = def.fields.filter((f) => f.type === "select" && f.options?.length);
  if (!selects.length) return;
  const table = TABLE[def.key];
  const grp = `options select [${def.key}]`;
  for (const f of selects) {
    const bad: string[] = [];
    for (const opt of f.options!) {
      const payload = requiredPayload(def);
      payload[f.key] = opt.value;
      const cols = toDbFields(def.key, payload);
      const ins = await sb.from(table).insert(cols).select("id").single();
      if (ins.error || !ins.data) { bad.push(`${f.key}="${opt.value}" → ${ins.error?.message ?? "aucune ligne"}`); continue; }
      const id = String((ins.data as { id: string }).id);
      const hard = await sb.from(table).delete().eq("id", id);
      if (hard.error) created.push({ table, id }); // supprimée au nettoyage final
    }
    if (bad.length) ko(grp, `options refusées (${f.key})`, bad.join(" | "));
    else ok(grp, `toutes les options acceptées (${f.key}: ${f.options!.length})`);
  }
}

// Réglages globaux : écriture admin, refus pour l'éditeur (RLS), puis restauration de l'état initial.
async function testSingleton(admin: SupabaseClient, editor: SupabaseClient, def: CollectionDef) {
  const grp = `singleton ${def.key}`;
  const table = TABLE[def.key];
  const snap = (await admin.from(table).select("*").eq("id", 1).single()).data as Record<string, unknown> | null;
  if (!snap) { ko(grp, "lecture snapshot", "ligne id=1 absente"); return; }

  // même conversion des champs que saveSingleton
  const cols = toDbFields(def.key, fullPayload(def, "a"));
  const upd = await admin.from(table).update(cols).eq("id", 1).select("*").single();
  if (upd.error || !upd.data) ko(grp, "admin sauvegarde", upd.error?.message ?? "aucune ligne");
  else assertRoundTrip(grp, "admin sauvegarde round-trip", cols, upd.data as Record<string, unknown>);

  // L'éditeur ne doit modifier aucune ligne (RLS)
  const edUpd = await editor.from(table).update({ updated_at: new Date().toISOString() }).eq("id", 1).select("id");
  if (!edUpd.error && (!edUpd.data || edUpd.data.length === 0)) ok(grp, "éditeur BLOQUÉ");
  else ko(grp, "éditeur BLOQUÉ", edUpd.error ? edUpd.error.message : "l'éditeur a pu écrire un réglage (FAILLE)");

  // Restauration de l'état initial
  const restore: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(snap)) if (!["id", "updated_at", "updated_by", "created_at"].includes(k)) restore[k] = v;
  const back = await admin.from(table).update(restore).eq("id", 1).select("id");
  if (back.error) ko(grp, "restauration snapshot", back.error.message);
  else ok(grp, "restauration snapshot");
}

// Affichage public : une ligne insérée doit apparaître dans la bonne langue sur la page FR/AR/EN.
// Nécessite le serveur de développement, démarré automatiquement s'il est absent.
const BASE = "http://localhost:3000";
const LOCALES = ["fr", "ar", "en"] as const;
// Page publique affichant le titre de chaque collection
const DISPLAY: { key: string; path: string }[] = [
  { key: "publications", path: "publications" },
  { key: "avisMarche", path: "marches-publics" },
  { key: "projets", path: "projets" },
  { key: "services", path: "services" },
  { key: "partenaires", path: "a-propos" },
  { key: "faq", path: "faq" },
  { key: "medias", path: "medias" },
];

async function serverUp(): Promise<boolean> {
  try { const r = await fetch(`${BASE}/fr/publications`, { signal: AbortSignal.timeout(4000) }); return r.ok; }
  catch { return false; }
}
async function waitServer(ms: number): Promise<boolean> {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (await serverUp()) return true; await new Promise((r) => setTimeout(r, 1500)); }
  return false;
}
// Arrête le serveur démarré par le script sur le port 3000 (Windows).
async function killPort3000() {
  try {
    const { execSync } = await import("node:child_process");
    const out = execSync("netstat -ano -p tcp", { encoding: "utf8" });
    const pids = new Set<string>();
    out.split("\n").forEach((l) => { if (/:3000\s/.test(l)) { const m = l.trim().split(/\s+/); const p = m[m.length - 1]; if (p && p !== "0") pids.add(p); } });
    pids.forEach((p) => { try { execSync(`taskkill /PID ${p} /F`); } catch { /* ignore */ } });
  } catch { /* ignore */ }
}

async function testDisplay(sb: SupabaseClient, def: CollectionDef, path: string) {
  const grp = `vitrine [${def.key}] → /${path}`;
  const table = TABLE[def.key];
  const tf = def.titleField ?? def.fields[0].key;
  const field = def.fields.find((f) => f.key === tf)!;
  const isI18n = field.type === "i18n" || field.type === "i18n-long";

  const payload = fullPayload(def, "a");
  // Publie la ligne si la collection a un statut de publication
  const sf = def.fields.find((f) => f.key === "statut");
  if (sf?.options?.some((o) => o.value === "publie")) payload["statut"] = "publie";

  const cols = toDbFields(def.key, payload);
  const ins = await sb.from(table).insert(cols).select("id").single();
  if (ins.error || !ins.data) { ko(grp, "insert (admin)", ins.error?.message ?? "aucune ligne"); return; }
  const id = String((ins.data as { id: string }).id);
  created.push({ table, id });

  try {
    for (const loc of LOCALES) {
      const expected = isI18n ? String((payload[tf] as Record<string, string>)[loc]) : String(payload[tf]);
      let html = "";
      try { const r = await fetch(`${BASE}/${loc}/${path}`, { signal: AbortSignal.timeout(20000) }); html = await r.text(); }
      catch (e) { ko(grp, `affichage ${loc}`, `fetch: ${(e as Error).message}`); continue; }
      if (html.includes(expected)) ok(grp, `affichage ${loc} (${isI18n ? "i18n" : "texte"})`);
      else ko(grp, `affichage ${loc}`, `"${expected}" absent de /${loc}/${path}`);
    }
  } finally {
    const hard = await sb.from(table).delete().eq("id", id);
    if (!hard.error) rm(table, id);
  }
}

// Nombre de lignes par table, pour vérifier le retour à l'état initial.
async function counts(sb: SupabaseClient): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const def of [...ALL_COLLECTIONS, ...SINGLETONS]) {
    const table = TABLE[def.key];
    if (out[table] !== undefined) continue;
    const { count } = await sb.from(table).select("*", { count: "exact", head: true });
    out[table] = count ?? 0;
  }
  return out;
}

async function signIn(creds: { email: string; password: string }): Promise<SupabaseClient> {
  const sb = createClient(URL_!, ANON!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await sb.auth.signInWithPassword(creds);
  if (error) throw new Error(`Login ${creds.email} : ${error.message}`);
  return sb;
}

async function main() {
  console.log(`\n🧪 E2E ADMIN — run ${TAG}\n`);
  const admin = await signIn(ADMIN);
  const ed1 = await signIn(ED1);
  const ed2 = await signIn(ED2);

  const before = await counts(admin);

  try {
    for (const def of ALL_COLLECTIONS) await testCollection(admin, def, "admin");
    for (const def of ALL_COLLECTIONS) await testCollection(ed1, def, "editeur");
    for (const def of ALL_COLLECTIONS) await testSelectOptions(admin, def);
    for (const def of ALL_COLLECTIONS) await testOwnership(ed1, ed2, admin, def);
    for (const def of SINGLETONS) await testSingleton(admin, ed1, def);

    // Affichage public FR/AR/EN
    const alreadyUp = await serverUp();
    let spawned = false;
    if (!alreadyUp) {
      console.log("↻ Aucun serveur sur :3000 — démarrage de `next dev`…");
      const { spawn } = await import("node:child_process");
      spawn("npm", ["run", "dev"], { cwd: process.cwd(), stdio: "ignore", shell: true, detached: false });
      spawned = true;
    }
    const up = await waitServer(spawned ? 120000 : 6000);
    try {
      if (!up) ko("vitrine", "serveur disponible", "impossible de joindre http://localhost:3000");
      else for (const d of DISPLAY) {
        const def = ALL_COLLECTIONS.find((c) => c.key === d.key);
        if (!def) { ko(`vitrine [${d.key}]`, "collection introuvable", `clé "${d.key}" absente du registre`); continue; }
        await testDisplay(admin, def, d.path);
      }
    } finally {
      if (spawned) await killPort3000(); // seulement le serveur démarré par le script
    }
  } finally {
    // Suppression définitive des lignes de test restantes
    let swept = 0;
    for (const { table, id } of [...created]) {
      const { error } = await admin.from(table).delete().eq("id", id);
      if (!error) { swept++; rm(table, id); }
    }
    console.log(`\n🧹 Nettoyage : ${swept} ligne(s) de test supprimée(s), ${created.length} résidu(s).`);

    // Vérification du retour à l'état initial
    const after = await counts(admin);
    const diffs = Object.keys(before).filter((t) => before[t] !== after[t]);
    if (diffs.length) ko("intégrité", "base remise à l'identique", diffs.map((t) => `${t}: ${before[t]}→${after[t]}`).join(", "));
    else ok("intégrité", "base remise à l'identique");
  }

  // Rapport
  const groups = [...new Set(results.map((r) => r.grp))];
  let pass = 0, fail = 0;
  for (const g of groups) {
    const rs = results.filter((r) => r.grp === g);
    const gFail = rs.filter((r) => !r.ok);
    console.log(`${gFail.length ? "❌" : "✅"} ${g}`);
    for (const r of rs) {
      if (r.ok) pass++;
      else { fail++; console.log(`     ✗ ${r.name} — ${r.detail}`); }
    }
  }
  console.log(`\n─────────────────────────────────────────`);
  console.log(`RÉSULTAT : ${pass} OK · ${fail} ÉCHEC(S) · ${results.length} assertions`);
  console.log(`─────────────────────────────────────────\n`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error("💥 Erreur fatale :", e); process.exit(1); });
