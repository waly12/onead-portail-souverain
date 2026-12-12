"use client";
import { useEffect, useState } from "react";
import type { Session } from "@/admin/types";
import { counts } from "@/admin/db";
import { ALL_COLLECTIONS, SINGLETONS, GROUPS, byKey, canEdit } from "@/admin/registry";
import { Icon } from "./icons";
import { Btn } from "./ui";

function Count({ n }: { n: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0; const dur = 700; const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setV(Math.round((1 - Math.pow(1 - p, 3)) * n));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return <>{v}</>;
}

export default function AdminDashboard({ session, rev, onOpen, onNew }: {
  session: Session; rev: number; onOpen: (key: string) => void; onNew: (key: string, preset?: string) => void;
}) {
  const [c, setC] = useState<Record<string, { live: number; trash: number }>>({});
  useEffect(() => {
    let alive = true;
    counts(session).then((x) => { if (alive) setC(x); });
    return () => { alive = false; };
  }, [session, rev]);
  const total = Object.values(c).reduce((a, x) => a + x.live, 0);
  const trash = Object.values(c).reduce((a, x) => a + x.trash, 0);
  const isEditor = session.role === "editor";

  // Raccourcis « Nouveau … » : masqués pour un éditeur quand la rubrique cible est institutionnelle (ex. avis de marché).
  const quick = [
    { key: "actualites", label: "Nouvelle actualité", icon: "Newspaper" },
    { key: "actualites", label: "Publier une alerte", icon: "AlertTriangle", alert: true },
    { key: "avisMarche", label: "Nouvel avis de marché", icon: "Scale" },
  ].filter((q) => { const d = byKey(q.key); return !!d && canEdit(d, session); });

  return (
    <div className="space-y-8 admin-rise">
      {/* En-tête */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-onead-primary">Tableau de bord</p>
          <h1 className="text-2xl font-black tracking-tight text-onead-primary sm:text-3xl">Bonjour, {session.name.split(" ")[0]}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {isEditor ? "Vous gérez le contenu éditorial du Portail ; les rubriques institutionnelles sont en lecture seule." : "Vous administrez l'intégralité du Portail public."}
          </p>
        </div>
      </div>

      {/* Stats globales */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Contenus", n: total, icon: "LayoutGrid", accent: "text-onead-primary bg-onead-primary/10" },
          { label: "Rubriques", n: ALL_COLLECTIONS.length + SINGLETONS.length, icon: "Landmark", accent: "text-emerald-600 bg-emerald-100" },
          { label: "Corbeille", n: trash, icon: "Trash2", accent: "text-amber-600 bg-amber-100" },
        ].map((s) => (
          <div key={s.label} className="hover-lift rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className={`card-pop mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${s.accent}`}><Icon name={s.icon} size={18} /></div>
            <p className="text-2xl font-black tabular-nums text-onead-primary"><Count n={s.n} /></p>
            <p className="text-xs font-medium text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Actions rapides */}
      <div>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-400">Actions rapides</h2>
        <div className="flex flex-wrap gap-2.5">
          {quick.map((q, i) => (
            <button key={i} onClick={() => onNew(q.key, q.alert ? "alerte" : undefined)}
              className="hover-lift group inline-flex items-center gap-2.5 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-700 shadow-sm">
              <span className={`card-pop flex h-8 w-8 items-center justify-center rounded-xl ${q.alert ? "bg-onead-danger/10 text-onead-danger" : "bg-onead-secondary/10 text-onead-secondary"}`}>
                <Icon name={q.icon} size={16} />
              </span>
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rubriques par groupe */}
      {GROUPS.map((group) => {
        const items = [...ALL_COLLECTIONS, ...SINGLETONS].filter((x) => x.group === group);
        if (!items.length) return null;
        return (
          <div key={group}>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-400">{group}</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {items.map((col) => {
                const cnt = c[col.key] || { live: 0, trash: 0 };
                return (
                  <button key={col.key} onClick={() => onOpen(col.key)}
                    className="hover-lift group flex flex-col rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm"
                    style={{ borderTopColor: col.accent || "#0877BE", borderTopWidth: "3px" }}>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="card-pop flex h-10 w-10 items-center justify-center rounded-xl text-white" style={{ backgroundColor: col.accent || "#0877BE" }}>
                        <Icon name={col.icon} size={19} />
                      </span>
                      {col.singleton ? <Icon name="Lock" size={13} className="text-gray-300" /> : (
                        <span className="text-lg font-black tabular-nums" style={{ color: col.accent || "#0877BE" }}><Count n={cnt.live} /></span>
                      )}
                    </div>
                    <p className="text-sm font-bold leading-tight text-onead-primary">{col.label}</p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {col.singleton ? "Réglage global" : `${cnt.live} élément${cnt.live > 1 ? "s" : ""}${cnt.trash ? ` · ${cnt.trash} en corbeille` : ""}`}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
