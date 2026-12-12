"use client";
import { useState } from "react";
import Link from "next/link";
import { login, requestPasswordReset, verifyMfa, logout } from "@/admin/auth";
import { hasSupabase } from "@/lib/supabase/client";
import type { Session } from "@/admin/types";
import { Icon } from "./icons";

// Écran de connexion : charte du portail public (bleu/cyan, verre dépoli), fond sombre,
// filigrane de clé, grille et halo animé.
export default function AdminLogin({ onLogin }: { onLogin: (s: Session) => void }) {
  const [mode, setMode] = useState<"login" | "forgot" | "mfa">("login");
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  // Mot de passe oublié
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);
  // 2ᵉ facteur (MFA TOTP)
  const [mfa, setMfa] = useState<{ factorId: string; challengeId: string } | null>(null);
  const [code, setCode] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await login(id, pw);
    if (r.status === "ok") { onLogin(r.session); return; }
    if (r.status === "mfa") { setMfa({ factorId: r.factorId, challengeId: r.challengeId }); setMode("mfa"); setCode(""); setBusy(false); return; }
    setErr("Identifiant ou mot de passe incorrect.");
    setBusy(false);
  }

  async function submitMfa(e: React.FormEvent) {
    e.preventDefault();
    if (!mfa || busy) return;
    setErr(""); setBusy(true);
    const r = await verifyMfa(mfa.factorId, mfa.challengeId, code);
    if (r.ok && r.session) { onLogin(r.session); return; }
    setErr(r.error || "Code incorrect."); setBusy(false);
  }

  function cancelMfa() { logout(); setMode("login"); setMfa(null); setCode(""); setErr(""); setBusy(false); }

  async function submitForgot(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !forgotEmail.trim()) return;
    setBusy(true);
    await requestPasswordReset(forgotEmail);
    setBusy(false);
    setForgotSent(true); // message neutre systématique (anti-énumération)
  }

  function backToLogin() {
    setMode("login"); setForgotSent(false); setForgotEmail(""); setErr("");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-onead-dark px-4 py-10">
      {/* Fond : dégradé, grille, halo, filigrane clé */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-onead-dark via-[#0b2a52] to-onead-primary/80" />
        <svg className="absolute inset-0 h-full w-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <pattern id="admin-grid" width="42" height="42" patternUnits="userSpaceOnUse">
            <path d="M42 0H0V42" fill="none" stroke="white" strokeWidth="0.5" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#admin-grid)" />
        </svg>
        <div className="admin-aura absolute -left-24 top-10 h-80 w-80 rounded-full bg-onead-green/25 blur-3xl" />
        <div className="admin-aura absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-onead-primary/30 blur-3xl" style={{ animationDelay: "1.4s" }} />
        {/* Filigrane clé */}
        <Icon name="KeyRound" size={520} className="admin-key-watermark absolute -bottom-24 -right-16 text-white/[0.04]" />
      </div>

      <div className="relative w-full max-w-md admin-rise">
        {/* En-tête marque */}
        <div className="mb-7 text-center">
          {/* Logo horizontal officiel, version blanche sur fond sombre. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/onead-horizontal-white.png" alt="ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti" className="mx-auto h-20 w-auto object-contain sm:h-24" />
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-onead-secondary">Administration</p>
        </div>

        {/* Carte */}
        <div className="rounded-3xl border border-white/15 bg-white/95 p-7 shadow-2xl shadow-black/40 backdrop-blur-xl">
          <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-onead-primary">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-onead-secondary/10">
              <Icon name={mode === "forgot" ? "KeyRound" : "ShieldCheck"} size={13} />
            </span>
            {mode === "forgot" ? "Réinitialisation" : mode === "mfa" ? "Vérification en 2 étapes" : "Accès sécurisé"}
          </div>

          {mode === "mfa" ? (
            <form onSubmit={submitMfa} className="space-y-4">
              <p className="text-sm text-gray-600">Saisissez le code à 6 chiffres affiché dans votre application d&apos;authentification.</p>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Code de vérification</label>
                <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} autoFocus
                  onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setErr(""); }}
                  placeholder="••••••"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-center text-2xl font-black tracking-[0.4em] text-onead-primary transition-all focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/25" />
              </div>
              {err ? (
                <p className="flex items-center gap-2 rounded-xl bg-onead-danger/10 px-3 py-2 text-sm font-semibold text-onead-danger admin-shake">
                  <Icon name="AlertTriangle" size={15} /> {err}
                </p>
              ) : null}
              <button type="submit" disabled={busy || code.length < 6}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-onead-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-onead-primary/30 transition-all hover:bg-onead-primary/90 disabled:opacity-60">
                {busy ? (<><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Vérification…</>) : (<>Valider <Icon name="ShieldCheck" size={16} /></>)}
              </button>
              <button type="button" onClick={cancelMfa} className="flex w-full items-center justify-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-700">
                <Icon name="ArrowLeft" size={15} /> Retour
              </button>
            </form>
          ) : mode === "login" ? (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Identifiant</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="UserCog" size={17} /></span>
                  <input type="email" value={id} onChange={(e) => { setId(e.target.value); setErr(""); }} autoComplete="username" placeholder="prenom.nom@onead.dj"
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-onead-primary transition-all focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/25" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Mot de passe</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="Lock" size={17} /></span>
                  <input type={show ? "text" : "password"} value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} autoComplete="current-password" placeholder="••••••••"
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-11 text-sm text-onead-primary transition-all focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/25" />
                  <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Masquer" : "Afficher"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-gray-400 hover:text-gray-600">
                    <Icon name="Eye" size={17} />
                  </button>
                </div>
              </div>

              {hasSupabase ? (
                <div className="flex justify-end">
                  <button type="button" onClick={() => { setMode("forgot"); setForgotEmail(id); }}
                    className="text-xs font-semibold text-onead-primary/80 transition-colors hover:text-onead-primary">
                    Mot de passe oublié ?
                  </button>
                </div>
              ) : null}

              {err ? (
                <p className="flex items-center gap-2 rounded-xl bg-onead-danger/10 px-3 py-2 text-sm font-semibold text-onead-danger admin-shake">
                  <Icon name="AlertTriangle" size={15} /> {err}
                </p>
              ) : null}

              <button type="submit" disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-onead-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-onead-primary/30 transition-all hover:bg-onead-primary/90 disabled:opacity-70">
                {busy ? (<><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Vérification…</>) : (<>Se connecter <Icon name="ChevronRight" size={16} /></>)}
              </button>
            </form>
          ) : forgotSent ? (
            /* Confirmation d'envoi (neutre) */
            <div className="admin-rise text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-onead-success/10 text-onead-success">
                <Icon name="MailCheck" size={26} />
              </div>
              <p className="text-sm font-semibold text-gray-800">Si un compte est associé à cette adresse, un e-mail contenant un lien de réinitialisation vient d&apos;être envoyé.</p>
              <p className="mt-2 text-xs text-gray-500">Vérifiez votre boîte de réception (et les spams). Le lien expire après 1 heure.</p>
              <button type="button" onClick={backToLogin}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-onead-primary transition-colors hover:text-onead-primary/80">
                <Icon name="ArrowLeft" size={15} /> Retour à la connexion
              </button>
            </div>
          ) : (
            /* Formulaire « mot de passe oublié » */
            <form onSubmit={submitForgot} className="space-y-4">
              <p className="text-sm text-gray-600">Saisissez votre adresse professionnelle. Vous recevrez un lien sécurisé pour définir un nouveau mot de passe.</p>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Adresse e-mail</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="Mail" size={17} /></span>
                  <input type="email" required value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} autoComplete="username" placeholder="prenom.nom@onead.dj"
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-onead-primary transition-all focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/25" />
                </div>
              </div>
              <button type="submit" disabled={busy || !forgotEmail.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-onead-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-onead-primary/30 transition-all hover:bg-onead-primary/90 disabled:opacity-60">
                {busy ? (<><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Envoi…</>) : (<>Envoyer le lien <Icon name="Mail" size={15} /></>)}
              </button>
              <button type="button" onClick={backToLogin}
                className="flex w-full items-center justify-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-700">
                <Icon name="ArrowLeft" size={15} /> Retour à la connexion
              </button>
            </form>
          )}
        </div>

        <Link href="/fr" className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-white/80 backdrop-blur-sm transition-all hover:bg-white/10 hover:text-white">
          <Icon name="Globe" size={15} /> Accéder au Portail public <Icon name="ChevronRight" size={14} />
        </Link>
        <p className="mt-4 text-center text-xs text-white/40">© {new Date().getFullYear()} ONEAD — République de Djibouti</p>
      </div>
    </div>
  );
}
