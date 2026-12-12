"use client";
// Statistiques de visite du site public (tous les comptes de la régie).
import { useEffect, useState } from "react";
import { getStats, type Stats, type Part, type Jour } from "@/admin/stats";
import { Icon } from "./icons";
import { Spinner, EmptyState } from "./ui";

const PERIODES = [7, 30, 90] as const;
const BLEU = "#0877BE";

const nf = new Intl.NumberFormat("fr-FR");
const dateCourte = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const dateLongue = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

const PAGES: Record<string, string> = {
  "": "Accueil", "a-propos": "À propos", actualites: "Actualités & alertes", "info-reseau": "Info-réseau",
  gouvernance: "Gouvernance", projets: "Projets", services: "Services", publications: "Publications",
  medias: "Médiathèque", "marches-publics": "Marchés publics", contact: "Contact", faq: "FAQ",
  "kit-media": "Identité visuelle & kit média", "mentions-legales": "Mentions légales",
  confidentialite: "Confidentialité", accessibilite: "Accessibilité",
};
const LANGUES: Record<string, string> = { fr: "Français", ar: "Arabe", en: "Anglais" };
const APPAREILS: Record<string, string> = { mobile: "Mobile", ordinateur: "Ordinateur", tablette: "Tablette" };

// « /fr/actualites/12 » → « Actualités & alertes › 12 » ; la langue est comptée à part.
function nomPage(chemin: string | null): string {
  const [, , rubrique = "", ...reste] = (chemin || "").split("/");
  const nom = PAGES[rubrique] ?? `/${rubrique}`;
  return reste.length ? `${nom} › ${decodeURIComponent(reste.join("/"))}` : nom;
}

function Tuile({ icon, label, value, hint }: { icon: string; label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500">
        <Icon name={icon} size={14} className="text-onead-primary" /> {label}
      </div>
      <div className="mt-2 text-3xl font-black tracking-tight text-onead-primary">{value}</div>
      <p className="mt-1 text-xs text-gray-500">{hint}</p>
    </div>
  );
}

// Histogramme des visiteurs par jour, avec infobulle au survol.
function Courbe({ jours }: { jours: Jour[] }) {
  const [survol, setSurvol] = useState<number | null>(null);
  const W = 720, H = 200, G = 36, B = 24, T = 8; // largeur, hauteur, marge gauche, bas, haut
  const max = Math.max(1, ...jours.map((j) => j.visiteurs));
  const pas = Math.pow(10, Math.floor(Math.log10(max)));
  const haut = Math.ceil(max / pas) * pas;
  const slot = (W - G) / jours.length;
  const larg = Math.max(2, Math.min(24, slot * 0.6));
  const y = (v: number) => T + (H - T - B) * (1 - v / haut);
  const reperes = [0, Math.round(jours.length / 2), jours.length - 1].filter((v, i, a) => a.indexOf(v) === i);
  const actif = survol != null ? jours[survol] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Visiteurs par jour" onMouseLeave={() => setSurvol(null)}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={G} x2={W} y1={y(haut * f)} y2={y(haut * f)} stroke="#E5E7EB" strokeWidth={1} />
            <text x={G - 6} y={y(haut * f) + 4} textAnchor="end" fontSize={11} fill="#6B7280">{nf.format(Math.round(haut * f))}</text>
          </g>
        ))}
        {jours.map((j, i) => {
          const x = G + i * slot + (slot - larg) / 2;
          const top = y(j.visiteurs);
          const h = H - B - top;
          const r = Math.min(4, larg / 2, h);
          return (
            <g key={j.jour} onMouseEnter={() => setSurvol(i)}>
              <rect x={G + i * slot} y={T} width={slot} height={H - T - B} fill="transparent" />
              {h > 0 ? (
                <path
                  d={`M${x},${H - B} V${top + r} Q${x},${top} ${x + r},${top} H${x + larg - r} Q${x + larg},${top} ${x + larg},${top + r} V${H - B} Z`}
                  fill={BLEU} opacity={survol == null || survol === i ? 1 : 0.45}
                />
              ) : null}
            </g>
          );
        })}
        {reperes.map((i) => (
          <text key={i} x={G + i * slot + slot / 2} y={H - 6} textAnchor="middle" fontSize={11} fill="#6B7280">{dateCourte(jours[i].jour)}</text>
        ))}
      </svg>
      {actif ? (
        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-lg"
          style={{ left: `${((G + (survol! + 0.5) * slot) / W) * 100}%` }}
        >
          <div className="font-bold capitalize text-onead-primary">{dateLongue(actif.jour)}</div>
          <div className="text-gray-600">{nf.format(actif.visiteurs)} visiteur{actif.visiteurs > 1 ? "s" : ""}</div>
          <div className="text-gray-600">{nf.format(actif.pages_vues)} page{actif.pages_vues > 1 ? "s" : ""} vue{actif.pages_vues > 1 ? "s" : ""}</div>
        </div>
      ) : null}
    </div>
  );
}

function Repartition({ titre, icon, parts, nom }: { titre: string; icon: string; parts: Part[]; nom: (p: Part) => string }) {
  const total = parts.reduce((s, p) => s + p.total, 0);
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-black text-onead-primary">
        <Icon name={icon} size={15} /> {titre}
      </h3>
      {parts.length === 0 ? (
        <p className="text-sm text-gray-500">Aucune donnée sur la période.</p>
      ) : (
        <ul className="space-y-3">
          {parts.map((p, i) => {
            const pct = total ? Math.round((p.total / total) * 100) : 0;
            return (
              <li key={i}>
                <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate font-semibold text-gray-800">{nom(p)}</span>
                  <span className="shrink-0 tabular-nums text-gray-600">{nf.format(p.total)} · {pct} %</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100">
                  <div className="h-2 rounded-full" style={{ width: `${Math.max(pct, 1)}%`, backgroundColor: BLEU }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function AdminStats() {
  const [jours, setJours] = useState<number>(30);
  const [res, setRes] = useState<{ jours: number; stats?: Stats; error?: string } | null>(null);

  useEffect(() => {
    let actif = true;
    getStats(jours).then((r) => { if (actif) setRes({ jours, ...r }); });
    return () => { actif = false; };
  }, [jours]);

  const charge = res?.jours === jours;
  const s = charge ? res?.stats : undefined;
  const parVisite = s && s.visiteurs ? (s.pages_vues / s.visiteurs).toFixed(1).replace(".", ",") : "0";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-black tracking-tight text-onead-primary">Statistiques de visite</h1>
          <p className="text-sm text-gray-500">Fréquentation du site onead.dj</p>
        </div>
        <div className="inline-flex rounded-xl border border-gray-200 bg-white p-1" role="group" aria-label="Période">
          {PERIODES.map((p) => (
            <button key={p} onClick={() => setJours(p)} aria-pressed={jours === p}
              className={`rounded-lg px-3 py-1.5 text-sm font-bold transition-all ${jours === p ? "bg-onead-primary text-white" : "text-gray-600 hover:bg-gray-100"}`}>
              {p} jours
            </button>
          ))}
        </div>
      </div>

      {!charge ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : res?.error ? (
        <EmptyState icon="AlertTriangle" title={res.error} />
      ) : s && s.pages_vues === 0 ? (
        <EmptyState icon="BarChart3" title="Aucune visite enregistrée sur la période"
          hint="Le comptage démarre à la mise en service du module. Revenez après quelques jours de visites." />
      ) : s ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Tuile icon="Eye" label="Visiteurs" value={nf.format(s.visiteurs)} hint="Visiteurs uniques par jour, cumulés sur la période" />
            <Tuile icon="FileText" label="Pages vues" value={nf.format(s.pages_vues)} hint="Toutes pages du site public" />
            <Tuile icon="LineChart" label="Pages par visite" value={parVisite} hint="Moyenne sur la période" />
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-black text-onead-primary">
              <Icon name="BarChart3" size={15} /> Visiteurs par jour
            </h3>
            <Courbe jours={s.par_jour} />
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-semibold text-onead-primary">Voir le tableau</summary>
              <div className="mt-3 max-h-72 overflow-auto">
                <table className="w-full text-left">
                  <thead className="sticky top-0 bg-white text-xs uppercase tracking-wider text-gray-500">
                    <tr><th className="py-2">Jour</th><th className="py-2 text-right">Visiteurs</th><th className="py-2 text-right">Pages vues</th></tr>
                  </thead>
                  <tbody>
                    {[...s.par_jour].reverse().map((j) => (
                      <tr key={j.jour} className="border-t border-gray-100">
                        <td className="py-1.5 capitalize">{dateLongue(j.jour)}</td>
                        <td className="py-1.5 text-right tabular-nums">{nf.format(j.visiteurs)}</td>
                        <td className="py-1.5 text-right tabular-nums">{nf.format(j.pages_vues)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Repartition titre="Pages les plus vues" icon="FileText" parts={s.pages} nom={(p) => nomPage(p.libelle)} />
            <Repartition titre="Provenance des visites" icon="Globe" parts={s.origines} nom={(p) => p.libelle || "—"} />
            <Repartition titre="Langues" icon="Languages" parts={s.langues} nom={(p) => LANGUES[p.libelle || ""] || "—"} />
            <Repartition titre="Appareils" icon="LayoutGrid" parts={s.appareils} nom={(p) => APPAREILS[p.libelle || ""] || "—"} />
          </div>
        </>
      ) : null}
    </div>
  );
}
