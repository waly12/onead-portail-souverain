"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import { setNewPassword, logout } from "@/admin/auth";
import { validateNewPassword, PASSWORD_HINT } from "@/admin/password";
import { mfaChallengeIfRequired, mfaVerifyCode } from "@/admin/mfa";
import { adminHref } from "@/admin/paths";
import { Icon } from "@/components/admin/icons";

// Réinitialisation du mot de passe depuis le lien e-mail (session « recovery » Supabase).
// Si la MFA est active, le 2ᵉ facteur est demandé avant le changement.
type Phase = "checking" | "ready" | "mfa" | "invalid" | "done";

export default function ResetPasswordPage() {
  const [phase, setPhase] = useState<Phase>(hasSupabase ? "checking" : "invalid");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  // Étape MFA (si la session de récupération est en aal1 mais la MFA est active).
  const [code, setCode] = useState("");
  const [mfaFactor, setMfaFactor] = useState("");
  const [mfaChallenge, setMfaChallenge] = useState("");

  useEffect(() => {
    if (!hasSupabase || !supabase) return; // état initial déjà « invalid »
    let done = false;
    const mark = () => { if (!done) { done = true; setPhase("ready"); } };
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) mark();
    });
    // Le lien a pu être traité avant l'abonnement à onAuthStateChange.
    supabase.auth.getSession().then(({ data }) => { if (data.session) mark(); });
    const t = setTimeout(() => { if (!done) setPhase("invalid"); }, 3000);
    return () => { sub.subscription.unsubscribe(); clearTimeout(t); };
  }, []);

  // Applique le nouveau mot de passe (session déjà au bon niveau), ferme la session de
  // récupération et renvoie vers la connexion.
  async function applyNewPassword() {
    const r = await setNewPassword(pw);
    if (!r.ok) { setErr(r.error || "Échec de la mise à jour."); setBusy(false); return; }
    await logout(); // impose une nouvelle connexion avec le nouveau mot de passe
    setPhase("done");
    setTimeout(() => window.location.assign(adminHref()), 2200);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const bad = validateNewPassword(pw);
    if (bad) { setErr(bad); return; }
    if (pw !== pw2) { setErr("Les deux mots de passe ne correspondent pas."); return; }
    setBusy(true);
    // Si la MFA est active, Supabase exige le niveau aal2 pour changer le mot de passe.
    const ch = await mfaChallengeIfRequired();
    if (ch.required) {
      if (!ch.factorId || !ch.challengeId) { setErr(ch.error || "Vérification MFA indisponible."); setBusy(false); return; }
      setMfaFactor(ch.factorId); setMfaChallenge(ch.challengeId);
      setErr(""); setCode(""); setPhase("mfa"); setBusy(false);
      return;
    }
    await applyNewPassword();
  }

  async function submitMfa(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!/^\d{6}$/.test(code)) { setErr("Entrez le code à 6 chiffres de votre application."); return; }
    setBusy(true);
    const v = await mfaVerifyCode(mfaFactor, mfaChallenge, code);
    if (!v.ok) { setErr(v.error || "Code incorrect."); setBusy(false); return; }
    await applyNewPassword(); // session en aal2
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-onead-dark px-4 py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-onead-dark via-[#0b2a52] to-onead-primary/80" />
        <svg className="absolute inset-0 h-full w-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <pattern id="reset-grid" width="42" height="42" patternUnits="userSpaceOnUse">
            <path d="M42 0H0V42" fill="none" stroke="white" strokeWidth="0.5" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#reset-grid)" />
        </svg>
        <div className="admin-aura absolute -left-24 top-10 h-80 w-80 rounded-full bg-onead-green/25 blur-3xl" />
        <div className="admin-aura absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-onead-primary/30 blur-3xl" style={{ animationDelay: "1.4s" }} />
        <Icon name="KeyRound" size={520} className="admin-key-watermark absolute -bottom-24 -right-16 text-white/[0.04]" />
      </div>

      <div className="relative w-full max-w-md admin-rise">
        <div className="mb-7 text-center">
          {/* Logo horizontal, version blanche (fond sombre). */}
          <img src="/brand/onead-horizontal-white.png" alt="ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti" className="mx-auto h-16 w-auto object-contain sm:h-20" />
          <h1 className="mt-4 text-2xl font-black tracking-tight text-white">Nouveau mot de passe</h1>
          <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-onead-secondary">Administration</p>
        </div>

        <div className="rounded-3xl border border-white/15 bg-white/95 p-7 shadow-2xl shadow-black/40 backdrop-blur-xl">
          <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-onead-primary">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-onead-primary/10"><Icon name="ShieldCheck" size={13} /></span>
            Lien sécurisé
          </div>

          {phase === "checking" && (
            <div className="flex flex-col items-center gap-3 py-8 text-gray-500">
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-onead-primary/30 border-t-onead-primary" />
              <p className="text-sm font-semibold">Vérification du lien…</p>
            </div>
          )}

          {phase === "invalid" && (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-onead-danger/10 text-onead-danger">
                <Icon name="AlertTriangle" size={26} />
              </div>
              <p className="text-sm font-semibold text-gray-800">Lien invalide ou expiré.</p>
              <p className="mt-2 text-xs text-gray-500">Demandez un nouveau lien depuis la page de connexion (« Mot de passe oublié ? »).</p>
              <Link href={adminHref()} className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-onead-primary transition-colors hover:text-onead-primary/80">
                <Icon name="ArrowLeft" size={15} /> Retour à la connexion
              </Link>
            </div>
          )}

          {phase === "done" && (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-onead-success/10 text-onead-success">
                <Icon name="Check" size={28} />
              </div>
              <p className="text-sm font-semibold text-gray-800">Mot de passe mis à jour.</p>
              <p className="mt-2 text-xs text-gray-500">Redirection vers la connexion…</p>
            </div>
          )}

          {phase === "mfa" && (
            <form onSubmit={submitMfa} className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl bg-onead-primary/5 px-3 py-2.5">
                <span className="mt-0.5 text-onead-primary"><Icon name="ShieldCheck" size={16} /></span>
                <p className="text-xs leading-snug text-gray-600">Votre compte est protégé par la double authentification. Saisissez le <strong>code à 6 chiffres</strong> de votre application pour valider le nouveau mot de passe.</p>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Code de vérification</label>
                <input inputMode="numeric" autoComplete="one-time-code" value={code} maxLength={6}
                  onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setErr(""); }} placeholder="000000"
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 text-center text-lg font-bold tracking-[0.4em] text-gray-900 transition-all focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/25" />
              </div>

              {err ? (
                <p className="flex items-center gap-2 rounded-xl bg-onead-danger/10 px-3 py-2 text-sm font-semibold text-onead-danger admin-shake">
                  <Icon name="AlertTriangle" size={15} /> {err}
                </p>
              ) : null}

              <button type="submit" disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-onead-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-onead-primary/30 transition-all hover:bg-onead-primary/90 disabled:opacity-70">
                {busy ? (<><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Vérification…</>) : (<>Valider et définir le mot de passe <Icon name="ShieldCheck" size={16} /></>)}
              </button>
            </form>
          )}

          {phase === "ready" && (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Nouveau mot de passe</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="Lock" size={17} /></span>
                  <input type={show ? "text" : "password"} value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} autoComplete="new-password" placeholder="Nouveau mot de passe" maxLength={12}
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-11 text-sm text-gray-900 transition-all focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/25" />
                  <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Masquer" : "Afficher"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-gray-400 hover:text-gray-600"><Icon name="Eye" size={17} /></button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Confirmer</label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="Lock" size={17} /></span>
                  <input type={show ? "text" : "password"} value={pw2} onChange={(e) => { setPw2(e.target.value); setErr(""); }} autoComplete="new-password" placeholder="••••••••" maxLength={12}
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 transition-all focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/25" />
                </div>
              </div>

              <p className="text-xs text-gray-400">{PASSWORD_HINT}</p>

              {err ? (
                <p className="flex items-center gap-2 rounded-xl bg-onead-danger/10 px-3 py-2 text-sm font-semibold text-onead-danger admin-shake">
                  <Icon name="AlertTriangle" size={15} /> {err}
                </p>
              ) : null}

              <button type="submit" disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-onead-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-onead-primary/30 transition-all hover:bg-onead-primary/90 disabled:opacity-70">
                {busy ? (<><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Enregistrement…</>) : (<>Définir le mot de passe <Icon name="ShieldCheck" size={16} /></>)}
              </button>
            </form>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-white/40">© {new Date().getFullYear()} ONEAD — République de Djibouti</p>
      </div>
    </div>
  );
}
