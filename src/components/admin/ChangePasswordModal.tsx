"use client";
import { useState } from "react";
import { changeOwnPassword } from "@/admin/auth";
import { validateNewPassword, PASSWORD_HINT } from "@/admin/password";
import { Icon } from "./icons";

// Modale « Changer mon mot de passe » (autonomie utilisateur, connecté).
// Vérifie le mot de passe actuel avant d'appliquer le nouveau.
// `forced` = 1ʳᵉ connexion : changement imposé, pas de fermeture possible (seule issue : se déconnecter).
export default function ChangePasswordModal({ onClose, forced = false, onLogout }: { onClose: () => void; forced?: boolean; onLogout?: () => void }) {
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const bad = validateNewPassword(pw);
    if (bad) { setErr(bad); return; }
    if (pw !== pw2) { setErr("Les deux mots de passe ne correspondent pas."); return; }
    if (pw === cur) { setErr("Le nouveau mot de passe doit être différent de l'actuel."); return; }
    setBusy(true);
    const r = await changeOwnPassword(cur, pw);
    setBusy(false);
    if (!r.ok) { setErr(r.error || "Échec."); return; }
    setDone(true);
    setTimeout(onClose, 1600);
  }

  const box = "w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-11 text-sm text-onead-primary transition-all focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/25";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-onead-dark/50 backdrop-blur-sm admin-fade" onClick={forced ? undefined : onClose} />
      <div className="admin-rise relative w-full max-w-sm rounded-3xl border border-gray-200 bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-onead-secondary/10 text-onead-secondary"><Icon name="KeyRound" size={18} /></span>
          <div>
            <h2 className="text-base font-black tracking-tight text-onead-primary">{forced ? "Définissez votre mot de passe" : "Changer mon mot de passe"}</h2>
            <p className="text-xs text-gray-500">{forced ? "Première connexion : remplacez le mot de passe temporaire pour continuer." : "Pour votre sécurité, saisissez d’abord l’actuel."}</p>
          </div>
        </div>

        {done ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-onead-success/10 text-onead-success"><Icon name="Check" size={24} /></div>
            <p className="text-sm font-semibold text-gray-800">Mot de passe mis à jour.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3.5">
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="Lock" size={16} /></span>
              <input type={show ? "text" : "password"} value={cur} onChange={(e) => { setCur(e.target.value); setErr(""); }} autoComplete="current-password" placeholder={forced ? "Mot de passe temporaire" : "Mot de passe actuel"} className={box} />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Masquer" : "Afficher"} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-gray-400 hover:text-gray-600"><Icon name="Eye" size={16} /></button>
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="KeyRound" size={16} /></span>
              <input type={show ? "text" : "password"} value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} autoComplete="new-password" placeholder="Nouveau mot de passe" maxLength={12} className={box} />
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="KeyRound" size={16} /></span>
              <input type={show ? "text" : "password"} value={pw2} onChange={(e) => { setPw2(e.target.value); setErr(""); }} autoComplete="new-password" placeholder="Confirmer le nouveau" maxLength={12} className={box} />
            </div>

            <p className="px-1 text-xs text-gray-400">{PASSWORD_HINT}</p>

            {err ? (
              <p className="flex items-center gap-2 rounded-xl bg-onead-danger/10 px-3 py-2 text-sm font-semibold text-onead-danger admin-shake"><Icon name="AlertTriangle" size={15} /> {err}</p>
            ) : null}

            <div className="flex items-center justify-end gap-2 pt-1">
              {forced ? (
                <button type="button" onClick={onLogout} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700">Se déconnecter</button>
              ) : (
                <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700">Annuler</button>
              )}
              <button type="submit" disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-onead-primary px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-onead-primary/25 transition-all hover:bg-onead-primary/90 disabled:opacity-70">
                {busy ? (<><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> …</>) : (<>Mettre à jour <Icon name="Check" size={15} /></>)}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
