import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

// Formulaire de contact : le message est enregistré (régie → « Messages reçus »),
// puis transmis par e-mail si un serveur SMTP est configuré dans l'environnement :
//   SMTP_HOST, SMTP_PORT (587 par défaut), SMTP_USER, SMTP_PASS,
//   SMTP_ADMIN_EMAIL (expéditeur), SMTP_SENDER_NAME (nom affiché, « ONEAD » par défaut).
// Destinataire : régie → Identité → « E-mail de réception du formulaire de contact », sinon l'e-mail de l'Identité.
export const runtime = "nodejs";

const SB_URL = process.env.SUPABASE_INTERNAL_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const db = SB_URL && SB_SERVICE ? createClient(SB_URL, SB_SERVICE, { auth: { persistSession: false } }) : null;

const LOCALES = new Set(["fr", "ar", "en"]);
const SUJETS: Record<string, string> = {
  info: "Demande d'information", branchement: "Nouveau branchement", reclamation: "Réclamation",
  qualite: "Qualité de l'eau", partenariat: "Partenariat", autre: "Autre",
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMITE = 5; // messages max par adresse IP et par fenêtre
const FENETRE_MS = 60 * 60_000;
const hits = new Map<string, number[]>();

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function limite(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < FENETRE_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > FENETRE_MS) hits.delete(k);
  return recent.length > LIMITE;
}

const texte = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const echapper = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function transport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass || user === "CHANGE_ME") return null;
  const port = Number(process.env.SMTP_PORT) || 587;
  return nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
}

async function destinataire(): Promise<string> {
  if (!db) return "";
  const { data } = await db.from("identite").select("email").eq("id", 1).maybeSingle();
  const { data: dest } = await db.from("identite").select("contact_destinataire").eq("id", 1).maybeSingle();
  const choix = String(dest?.contact_destinataire ?? "").trim();
  return EMAIL.test(choix) ? choix : String(data?.email ?? "").trim();
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json(400, { ok: false, erreur: "invalide" }); }

  // Champ piège invisible : rempli = robot. On répond « OK » sans rien faire.
  if (texte(body.site, 200)) return json(200, { ok: true });

  const nom = texte(body.nom, 120);
  const email = texte(body.email, 160);
  const telephone = texte(body.telephone, 40);
  const sujet = SUJETS[String(body.sujet)] ?? "";
  const message = String(body.message ?? "").trim().slice(0, 5000);
  const langue = LOCALES.has(String(body.langue)) ? String(body.langue) : "fr";
  if (nom.length < 2 || !EMAIL.test(email) || message.length < 5) return json(400, { ok: false, erreur: "invalide" });

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "inconnue";
  if (limite(ip)) return json(429, { ok: false, erreur: "limite" });

  if (!db) return json(503, { ok: false, erreur: "indisponible" });
  const { data: ligne, error } = await db.from("message_contact")
    .insert({ nom, email, telephone: telephone || null, sujet: sujet || null, message, langue })
    .select("id").single();
  if (error || !ligne) return json(500, { ok: false, erreur: "enregistrement" });

  // E-mail : facultatif. Le message est déjà enregistré, un échec d'envoi ne le fait pas perdre.
  const smtp = transport();
  const a = smtp ? await destinataire() : "";
  if (smtp && a) {
    let envoi: "oui" | "echec" = "oui";
    try {
      const de = process.env.SMTP_ADMIN_EMAIL || process.env.SMTP_USER!;
      const entete = [`Nom : ${nom}`, `E-mail : ${email}`, telephone && `Téléphone : ${telephone}`, sujet && `Sujet : ${sujet}`, `Langue du site : ${langue}`];
      const corps = [...entete.filter(Boolean), "", message].join("\n");
      await smtp.sendMail({
        from: { name: process.env.SMTP_SENDER_NAME || "ONEAD", address: de },
        to: a,
        replyTo: { name: nom, address: email },
        subject: `[Site ONEAD] ${sujet || "Message"} — ${nom}`,
        text: corps,
        html: `<pre style="font-family:inherit;white-space:pre-wrap">${echapper(corps)}</pre>`,
      });
    } catch {
      envoi = "echec";
    }
    await db.from("message_contact").update({ envoi_email: envoi }).eq("id", ligne.id);
  }

  return json(200, { ok: true });
}
