"use client";
import { useEffect, useState } from "react";
import { Icon } from "./icons";
import { mfaStatus, enrollTotp, confirmEnroll, unenrollTotp, type EnrollData } from "@/admin/mfa";

// Gestion du 2ᵉ facteur (TOTP) pour l'utilisateur connecté : activer (QR + code) ou désactiver.
export default function MfaModal({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<"loading" | "none" | "enrolling" | "active">("loading");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enroll, setEnroll] = useState<EnrollData | null>(null);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    mfaStatus().then((s) => {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (s.enrolled) { setFactorId(s.factorId ?? null); setPhase("active"); } else setPhase("none");
    });
  }, []);

  async function startEnroll() {
    setBusy(true); setErr(""); setOkMsg("");
    const r = await enrollTotp();
    setBusy(false);
    if (!r.ok || !r.data) return setErr(r.error || "Impossible d'activer la MFA.");
    setEnroll(r.data); setCode(""); setPhase("enrolling");
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!enroll || busy) return;
    setBusy(true); setErr("");
    const r = await confirmEnroll(enroll.factorId, code);
    setBusy(false);
    if (!r.ok) return setErr(r.error || "Code incorrect.");
    setFactorId(enroll.factorId); setEnroll(null); setPhase("active");
    setOkMsg("Double authentification activée — elle sera demandée à vos prochaines connexions.");
  }

  async function disable() {
    if (!factorId || busy) return;
    setBusy(true); setErr("");
    const r = await unenrollTotp(factorId);
    setBusy(false);
    if (!r.ok) return setErr(r.error || "Impossible de désactiver.");
    setFactorId(null); setEnroll(null); setPhase("none");
    setOkMsg("Double authentification désactivée.");
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-onead-dark/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-black text-onead-primary"><Icon name="ShieldCheck" size={20} /> Double authentification</h3>
          <button onClick={onClose} aria-label="Fermer" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"><Icon name="X" size={18} /></button>
        </div>

        {err ? <p className="mb-3 flex items-center gap-2 rounded-xl bg-onead-danger/10 px-3 py-2 text-sm font-semibold text-onead-danger"><Icon name="AlertTriangle" size={15} /> {err}</p> : null}
        {okMsg ? <p className="mb-3 flex items-center gap-2 rounded-xl bg-onead-success/10 px-3 py-2 text-sm font-semibold text-onead-success"><Icon name="ShieldCheck" size={15} /> {okMsg}</p> : null}

        {phase === "loading" ? (
          <div className="flex justify-center py-8"><span className="h-6 w-6 animate-spin rounded-full border-2 border-onead-primary/30 border-t-onead-primary" /></div>
        ) : phase === "none" ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">Ajoutez un 2ᵉ facteur : un code à 6 chiffres généré par une application d'authentification (Google Authenticator, Microsoft Authenticator, Authy…). Même si votre mot de passe fuite, l'accès reste protégé.</p>
            <button onClick={startEnroll} disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-onead-primary py-3 text-sm font-bold text-white shadow-lg shadow-onead-primary/25 transition-all hover:bg-onead-primary/90 disabled:opacity-60">
              {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="ShieldCheck" size={16} />} Activer la double authentification
            </button>
          </div>
        ) : phase === "enrolling" && enroll ? (
          <form onSubmit={confirm} className="space-y-4">
            <p className="text-sm text-gray-600">1. Scannez ce QR code dans votre application d'authentification.</p>
            <div className="flex justify-center">
              {enroll.qr.trim().startsWith("<svg")
                ? <div className="h-44 w-44 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: enroll.qr }} />
                : <img src={enroll.qr} alt="QR code MFA" className="h-44 w-44" />}
            </div>
            <div>
              <p className="mb-1 text-xs text-gray-500">Ou saisissez cette clé manuellement :</p>
              <code className="block break-all rounded-lg bg-gray-100 px-3 py-2 text-center font-mono text-xs text-onead-primary">{enroll.secret}</code>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">2. Saisissez le code affiché pour confirmer</label>
              <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} autoFocus
                onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setErr(""); }}
                placeholder="••••••"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-center text-2xl font-black tracking-[0.4em] text-onead-primary focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/25" />
            </div>
            <button type="submit" disabled={busy || code.length < 6}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-onead-primary py-3 text-sm font-bold text-white shadow-lg shadow-onead-primary/25 transition-all hover:bg-onead-primary/90 disabled:opacity-60">
              {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="Check" size={16} />} Confirmer l'activation
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl bg-onead-success/10 px-4 py-3 text-onead-success">
              <Icon name="ShieldCheck" size={22} />
              <div><p className="text-sm font-bold">Double authentification active</p><p className="text-xs opacity-80">Un code vous sera demandé à chaque connexion.</p></div>
            </div>
            <button onClick={disable} disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-onead-danger/30 py-3 text-sm font-bold text-onead-danger transition-all hover:bg-onead-danger/5 disabled:opacity-60">
              {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-onead-danger/40 border-t-onead-danger" /> : <Icon name="X" size={16} />} Désactiver
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
