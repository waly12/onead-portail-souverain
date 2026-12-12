import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// Collecte d'une page vue du site public (sans cookie). Aucune adresse IP n'est stockée :
// le visiteur est une empreinte anonyme du jour (IP + navigateur + jour + secret serveur).
// Plafond quotidien configurable : STATS_PLAFOND_JOUR (50 000 par défaut).
export const runtime = "nodejs";

const SB_URL = process.env.SUPABASE_INTERNAL_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const db = SB_URL && SB_SERVICE ? createClient(SB_URL, SB_SERVICE, { auth: { persistSession: false } }) : null;

const LOCALES = new Set(["fr", "ar", "en"]);
const BOT = /bot|crawl|spider|slurp|preview|monitor|lighthouse|headless|curl|wget|python|java\/|go-http|axios|node-fetch/i;
const PLAFOND_JOUR = Number(process.env.STATS_PLAFOND_JOUR) || 50_000; // pages vues max enregistrées par jour
const RESUME_MS = 6 * 3_600_000; // fréquence du résumé des anciennes journées
const LIMITE = 60; // pages vues max par visiteur et par fenêtre
const FENETRE_MS = 10 * 60_000;
const hits = new Map<string, number[]>();
const compteur = { jour: "", total: 0 };
let dernierResume = 0;

const ok = () => new Response(null, { status: 204 });

// Date du jour à Djibouti (UTC+3, sans heure d'été).
const jourDjibouti = () => new Date(Date.now() + 3 * 3_600_000).toISOString().slice(0, 10);

function limite(visiteur: string): boolean {
  const now = Date.now();
  const recent = (hits.get(visiteur) ?? []).filter((t) => now - t < FENETRE_MS);
  recent.push(now);
  hits.set(visiteur, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > FENETRE_MS) hits.delete(k);
  return recent.length > LIMITE;
}

export async function POST(req: Request) {
  // Hors production (poste de développement), rien n'est enregistré.
  if (!db || process.env.NODE_ENV !== "production") return ok();

  const ua = req.headers.get("user-agent") || "";
  if (!ua || BOT.test(ua)) return ok();

  let body: { chemin?: unknown; origine?: unknown };
  try { body = await req.json(); } catch { return ok(); }

  const chemin = typeof body.chemin === "string" ? body.chemin.split(/[?#]/)[0].slice(0, 200) : "";
  const langue = chemin.split("/")[1];
  if (!chemin.startsWith("/") || !LOCALES.has(langue)) return ok();

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  const jour = jourDjibouti();
  const visiteur = createHash("sha256").update(`${SB_SERVICE}|${jour}|${ip}|${ua}`).digest("hex").slice(0, 32);
  if (limite(visiteur)) return ok();

  // Plafond quotidien : protège la base contre un afflux anormal.
  if (compteur.jour !== jour) { compteur.jour = jour; compteur.total = 0; }
  if (++compteur.total > PLAFOND_JOUR) return ok();

  const appareil = /ipad|tablet/i.test(ua) ? "tablette" : /mobi|android|iphone/i.test(ua) ? "mobile" : "ordinateur";

  // Origine = domaine du site précédent, si externe.
  let origine: string | null = null;
  try {
    const host = new URL(String(body.origine || "")).hostname.replace(/^www\./, "");
    const self = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").split(":")[0].replace(/^www\./, "");
    if (host && host !== self) origine = host.slice(0, 100);
  } catch { /* pas d'origine */ }

  await db.from("visite").insert({ jour, visiteur, chemin, langue, appareil, origine });

  // Résume périodiquement les journées de plus de 90 jours (détail supprimé, chiffres conservés).
  if (Date.now() - dernierResume > RESUME_MS) {
    dernierResume = Date.now();
    await db.rpc("resumer_visites");
  }

  return ok();
}
