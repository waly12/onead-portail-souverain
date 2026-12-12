"use client";
import { useEffect, useState } from "react";
import type { Session } from "@/admin/types";
import { ALL_ENTITIES, GROUPS } from "@/admin/registry";
import { mfaStatus } from "@/admin/mfa";
import { hasSupabase } from "@/lib/supabase/client";
import { Icon } from "./icons";
import { RoleBadge } from "./ui";
import ChangePasswordModal from "./ChangePasswordModal";
import MfaModal from "./MfaModal";

// Chrome de l'admin : barre latérale (desktop) / tiroir (mobile) + en-tête.
// Contenu actif rendu en `children` (SPA piloté par AdminApp).
export default function AdminShell({
  session, activeKey, onNavigate, onLogout, children,
}: {
  session: Session; activeKey: string; onNavigate: (key: string) => void; onLogout: () => void; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [mfaOpen, setMfaOpen] = useState(false);
  const [mfaOn, setMfaOn] = useState<boolean | null>(null); // null = statut en cours de lecture
  const go = (key: string) => { onNavigate(key); setOpen(false); };

  // Statut 2FA (invitation à l'activer ou badge « active »), rafraîchi à la fermeture de la modale.
  const refreshMfa = () => { if (hasSupabase) mfaStatus().then((s) => setMfaOn(s.enrolled)).catch(() => {}); };
  useEffect(() => { refreshMfa(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const nav = (
    <nav className="flex h-full flex-col gap-6 overflow-y-auto p-4">
      <div className="space-y-1.5">
        <button onClick={() => go("dashboard")}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${activeKey === "dashboard" ? "bg-onead-primary text-white shadow-lg shadow-onead-primary/25" : "text-gray-600 hover:bg-onead-primary/5 hover:text-onead-primary"}`}>
          <Icon name="Home" size={18} /> Tableau de bord
        </button>
        <button onClick={() => go("guide")}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${activeKey === "guide" ? "bg-onead-green text-white shadow-lg shadow-onead-green/25" : "text-gray-600 hover:bg-onead-green/5 hover:text-onead-green-dark"}`}>
          <Icon name="HelpCircle" size={18} /> Guide utilisateurs
        </button>
        <button onClick={() => go("stats")}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${activeKey === "stats" ? "bg-onead-primary text-white shadow-lg shadow-onead-primary/25" : "text-gray-600 hover:bg-onead-primary/5 hover:text-onead-primary"}`}>
          <Icon name="LineChart" size={18} /> Statistiques de visite
        </button>
        <button onClick={() => go("nea")}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${activeKey === "nea" ? "bg-onead-primary text-white shadow-lg shadow-onead-primary/25" : "text-gray-600 hover:bg-onead-primary/5 hover:text-onead-primary"}`}>
          <Icon name="Sparkles" size={18} /> Assistant NEA — Questions
        </button>
      </div>

      {GROUPS.map((group) => {
        const items = ALL_ENTITIES.filter((c) => c.group === group);
        if (!items.length) return null;
        return (
          <div key={group}>
            <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">{group}</p>
            <div className="space-y-0.5">
              {items.map((c) => {
                const active = activeKey === c.key;
                const accent = c.accent || "#0877BE";
                return (
                  <button key={c.key} onClick={() => go(c.key)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${active ? "" : "text-gray-600 hover:bg-gray-100"}`}
                    style={active ? { backgroundColor: accent + "16", color: accent } : undefined}>
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg transition-all"
                      style={active ? { backgroundColor: accent, color: "#fff" } : { backgroundColor: accent + "1A", color: accent }}>
                      <Icon name={c.icon} size={15} />
                    </span>
                    <span className="flex-1 text-left leading-tight">{c.label}</span>
                    {c.singleton ? <Icon name="Lock" size={12} className="text-gray-300" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Administration (administrateurs) : consultation des agents. La gestion des comptes reste réservée au super-admin. */}
      {session.role === "admin" ? (
        <div>
          <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">Administration</p>
          <div className="space-y-0.5">
            <button onClick={() => go("agents")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${activeKey === "agents" ? "" : "text-gray-600 hover:bg-gray-100"}`}
              style={activeKey === "agents" ? { backgroundColor: "#0877BE16", color: "#0877BE" } : undefined}>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg transition-all"
                style={activeKey === "agents" ? { backgroundColor: "#0877BE", color: "#fff" } : { backgroundColor: "#0877BE1A", color: "#0877BE" }}>
                <Icon name="UserCog" size={15} />
              </span>
              <span className="flex-1 text-left leading-tight">Agents</span>
            </button>
          </div>
        </div>
      ) : null}
    </nav>
  );

  return (
    <div className="min-h-screen bg-onead-light text-gray-800">
      {/* En-tête */}
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-gray-200 bg-white/90 px-4 backdrop-blur-lg lg:pl-72">
        <button onClick={() => setOpen(true)} aria-label="Menu" className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden">
          <Icon name="Menu" size={20} />
        </button>
        <div className="flex items-center gap-2.5">
          {/* Logo horizontal officiel, identique au portail. */}
          <img src="/brand/onead-horizontal.png" alt="ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti" className="h-9 w-auto object-contain sm:h-11" />
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate("profil")}
            title="Mon profil"
            aria-label="Mon profil"
            className={`hidden items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-all hover:bg-gray-100 sm:flex ${activeKey === "profil" ? "bg-gray-100 ring-1 ring-onead-primary/20" : ""}`}
          >
            {session.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={session.avatarUrl} alt="" className="h-7 w-7 rounded-full object-cover" />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-onead-primary/10 text-[11px] font-black text-onead-primary" aria-hidden="true">
                {(session.name || "?").trim().split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?"}
              </span>
            )}
            <span className="text-sm font-semibold text-gray-700">{session.name}</span>
            <RoleBadge role={session.role} isSuper={session.isSuper} />
          </button>
          {hasSupabase && mfaOn === false ? (
            // Invitation à activer la 2FA (pastille animée + libellé).
            <button onClick={() => setMfaOpen(true)} aria-label="Activer la double authentification" title="Activer la double authentification (2FA)"
              className="group relative inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-onead-secondary to-onead-primary text-xs font-bold text-white shadow-md shadow-onead-primary/30 transition-all hover:shadow-lg hover:shadow-onead-primary/40 sm:w-auto sm:px-3.5">
              <span className="relative flex items-center">
                <Icon name="ShieldCheck" size={16} />
                <span className="absolute -right-1.5 -top-1.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/70 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white ring-2 ring-onead-primary" />
                </span>
              </span>
              <span className="hidden sm:inline">Sécuriser mon compte</span>
            </button>
          ) : hasSupabase && mfaOn === true ? (
            // 2FA active.
            <button onClick={() => setMfaOpen(true)} aria-label="Double authentification active" title="Double authentification active"
              className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full bg-emerald-50 text-xs font-bold text-emerald-600 ring-1 ring-emerald-200 transition-all hover:bg-emerald-100 sm:w-auto sm:px-3">
              <Icon name="ShieldCheck" size={16} />
              <span className="hidden sm:inline">2FA active</span>
            </button>
          ) : hasSupabase ? (
            // Statut en cours de lecture : icône neutre, sans invitation.
            <button onClick={() => setMfaOpen(true)} aria-label="Double authentification" title="Double authentification (2FA)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-500 transition-all hover:bg-onead-primary/10 hover:text-onead-primary">
              <Icon name="ShieldCheck" size={17} />
            </button>
          ) : null}
          {hasSupabase ? (
            <button onClick={() => setPwOpen(true)} aria-label="Changer mon mot de passe" title="Changer mon mot de passe"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-all hover:bg-onead-primary/10 hover:text-onead-primary">
              <Icon name="KeyRound" size={17} />
            </button>
          ) : null}
          <button onClick={onLogout} aria-label="Se déconnecter" title="Se déconnecter"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-500 transition-all hover:bg-onead-danger/10 hover:text-onead-danger">
            <Icon name="LogOut" size={17} />
          </button>
        </div>
      </header>

      {/* Barre latérale desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-gray-200 bg-white pt-16 lg:block">{nav}</aside>

      {/* Tiroir mobile */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-onead-dark/50 backdrop-blur-sm admin-fade" onClick={() => setOpen(false)} />
          <div className="admin-slide-in absolute inset-y-0 left-0 w-[82%] max-w-xs bg-white shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-gray-200 px-4">
              <span className="text-sm font-black text-onead-primary">Navigation</span>
              <button onClick={() => setOpen(false)} aria-label="Fermer" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><Icon name="X" size={18} /></button>
            </div>
            {nav}
          </div>
        </div>
      ) : null}

      {/* Contenu */}
      <main className="lg:pl-72">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
      </main>

      {pwOpen ? <ChangePasswordModal onClose={() => setPwOpen(false)} /> : null}
      {mfaOpen ? <MfaModal onClose={() => { setMfaOpen(false); refreshMfa(); }} /> : null}
    </div>
  );
}
