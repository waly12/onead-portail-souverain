import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// Journal anonyme de l'assistant NEA : réponses données, questions sans réponse, avis.
// Aucun identifiant de visiteur n'est stocké ; les chiffres et adresses e-mail des questions sont masqués.
// Plafond quotidien configurable : ASSISTANT_PLAFOND_JOUR (5 000 par défaut).
export const runtime = "nodejs";

const SB_URL = process.env.SUPABASE_INTERNAL_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const db = SB_URL && SB_SERVICE ? createClient(SB_URL, SB_SERVICE, { auth: { persistSession: false } }) : null;

const TYPES = new Set(["repondu", "sans_reponse", "utile", "inutile"]);
const LOCALES = new Set(["fr", "ar", "en"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT = /bot|crawl|spider|slurp|preview|monitor|lighthouse|headless|curl|wget|python|java\/|go-http|axios|node-fetch/i;
const PLAFOND_JOUR = Number(process.env.ASSISTANT_PLAFOND_JOUR) || 5_000;
const PURGE_MS = 6 * 3_600_000;
const LIMITE = 30; // événements max par visiteur et par fenêtre
const FENETRE_MS = 10 * 60_000;
const hits = new Map<string, number[]>();
const compteur = { jour: "", total: 0 };
let dernierePurge = 0;

const ok = () => new Response(null, { status: 204 });
const jourDjibouti = () => new Date(Date.now() + 3 * 3_600_000).toISOString().slice(0, 10);

function limite(visiteur: string): boolean {
  const now = Date.now();
  const recent = (hits.get(visiteur) ?? []).filter((t) => now - t < FENETRE_MS);
  recent.push(now);
  hits.set(visiteur, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > FENETRE_MS) hits.delete(k);
  return recent.length > LIMITE;
}

// Retire ce qui pourrait identifier quelqu'un : e-mails et suites de chiffres (abonné, téléphone).
function masquer(q: string): string {
  return q
    .replace(/\S+@\S+/g, "[e-mail]")
    .replace(/\d[\d\s.-]{2,}\d|\d{3,}/g, "•••")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
}

export async function POST(req: Request) {
  // Hors production (poste de développement), rien n'est enregistré.
  if (!db || process.env.NODE_ENV !== "production") return ok();

  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT.test(ua)) return ok();

  let body: { type?: unknown; reponse?: unknown; question?: unknown; langue?: unknown };
  try { body = await req.json(); } catch { return ok(); }

  const type = String(body.type ?? "");
  const langue = String(body.langue ?? "");
  if (!TYPES.has(type) || !LOCALES.has(langue)) return ok();

  const reponse = typeof body.reponse === "string" && UUID.test(body.reponse) ? body.reponse : null;
  const question = type === "sans_reponse" && typeof body.question === "string" ? masquer(body.question) : null;
  if (type === "sans_reponse" ? !question : !reponse) return ok();

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  const jour = jourDjibouti();
  const visiteur = createHash("sha256").update(`${SB_SERVICE}|${jour}|${ip}|${ua}`).digest("hex").slice(0, 32);
  if (limite(visiteur)) return ok();

  if (compteur.jour !== jour) { compteur.jour = jour; compteur.total = 0; }
  if (++compteur.total > PLAFOND_JOUR) return ok();

  await db.from("assistant_evenement").insert({ jour, type, reponse_id: reponse, question, langue });

  if (Date.now() - dernierePurge > PURGE_MS) {
    dernierePurge = Date.now();
    await db.rpc("purger_assistant");
  }

  return ok();
}
