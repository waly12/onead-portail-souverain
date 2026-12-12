import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Traduction FR vers AR/EN via DeepL, clé côté serveur uniquement.
// Réservé aux utilisateurs authentifiés ; limite de débit par utilisateur et taille bornée.
const DEEPL_KEY = process.env.DEEPL_API_KEY;
const SB_URL = process.env.SUPABASE_INTERNAL_URL || process.env.NEXT_PUBLIC_SUPABASE_URL; // interne (souverain) sinon public
const SB_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const hits = new Map<string, number[]>();
const LIMIT = 40; // req / fenêtre / utilisateur
const WINDOW = 60_000; // 60 s
const MAX_CHARS = 5000;

async function deepl(text: string, target: string): Promise<string> {
  // Contenu HTML : tag_handling=html préserve les balises.
  const isHtml = /<[a-z][\s\S]*>/i.test(text);
  const r = await fetch("https://api-free.deepl.com/v2/translate", {
    method: "POST",
    headers: { Authorization: `DeepL-Auth-Key ${DEEPL_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text: [text], source_lang: "FR", target_lang: target, ...(isHtml ? { tag_handling: "html" } : {}) }),
  });
  if (!r.ok) return "";
  const j = (await r.json()) as { translations?: { text?: string }[] };
  return j.translations?.[0]?.text ?? "";
}

export async function POST(req: Request) {
  if (!DEEPL_KEY || !SB_URL || !SB_ANON) {
    return NextResponse.json({ error: "translate_not_configured" }, { status: 503 });
  }

  // 1) Authentification : jeton Supabase valide requis
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  // Le jeton est passé explicitement : sans lui, getUser() lirait une session vide.
  const sb = createClient(SB_URL, SB_ANON, { auth: { persistSession: false } });
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  // 2) Rate-limit par utilisateur
  const now = Date.now();
  const arr = (hits.get(data.user.id) ?? []).filter((t) => now - t < WINDOW);
  if (arr.length >= LIMIT) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  arr.push(now);
  hits.set(data.user.id, arr);

  // 3) Corps borné
  let body: { text?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const text = String(body.text ?? "").slice(0, MAX_CHARS).trim();
  if (!text) return NextResponse.json({ ar: "", en: "" });

  const [ar, en] = await Promise.all([deepl(text, "AR"), deepl(text, "EN-US")]);
  return NextResponse.json({ ar, en });
}
