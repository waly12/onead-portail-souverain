"use client";
// Questions posées à l'assistant NEA : ce qui manque, ce qui est demandé, ce qui aide (tous les comptes de la régie).
import { useEffect, useState } from "react";
import { getRapport, marquerTraitee, type Rapport } from "@/admin/assistant";
import { Icon } from "./icons";
import { Btn, Spinner, EmptyState } from "./ui";

const PERIODES = [7, 30, 90] as const;
const nf = new Intl.NumberFormat("fr-FR");
const LANGUES: Record<string, string> = { fr: "FR", ar: "AR", en: "EN" };
const dateCourte = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : "—");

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

export default function AdminAssistant({
  onNouvelle, onOuvrir, toast,
}: {
  onNouvelle: (question: string, langue: string) => void;
  onOuvrir: (id: string) => void;
  toast: (msg: string, kind?: "success" | "error" | "info") => void;
}) {
  const [jours, setJours] = useState<number>(30);
  const [rev, setRev] = useState(0);
  const [res, setRes] = useState<{ cle: string; rapport?: Rapport; error?: string } | null>(null);
  const cle = `${jours}-${rev}`;

  useEffect(() => {
    let actif = true;
    getRapport(jours).then((r) => { if (actif) setRes({ cle: `${jours}-${rev}`, ...r }); });
    return () => { actif = false; };
  }, [jours, rev]);

  const charge = res?.cle === cle;
  const r = charge ? res?.rapport : undefined;
  const posees = r ? r.repondues + r.sans_reponse : 0;
  const avis = r ? r.utiles + r.inutiles : 0;

  const traiter = async (q: string) => {
    if (await marquerTraitee(q)) { toast("Question retirée de la liste."); setRev((v) => v + 1); }
    else toast("Action impossible pour le moment.", "error");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-black tracking-tight text-onead-primary">Assistant NEA — Questions</h1>
          <p className="text-sm text-gray-500">Ce que les visiteurs demandent à NEA, pour compléter ses réponses</p>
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
      ) : r && posees === 0 ? (
        <EmptyState icon="Sparkles" title="Aucune question posée à NEA sur la période"
          hint="Les questions des visiteurs apparaîtront ici dès les premières conversations." />
      ) : r ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Tuile icon="Sparkles" label="Questions" value={nf.format(posees)} hint="Questions et boutons utilisés" />
            <Tuile icon="Check" label="Réponses trouvées" value={pct(r.repondues, posees)} hint={`${nf.format(r.repondues)} réponses données`} />
            <Tuile icon="HelpCircle" label="Sans réponse" value={nf.format(r.sans_reponse)} hint="À compléter ci-dessous" />
            <Tuile icon="Star" label="Avis positifs" value={pct(r.utiles, avis)} hint={`${nf.format(avis)} avis donnés`} />
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-1 flex items-center gap-2 text-sm font-black text-onead-primary">
              <Icon name="HelpCircle" size={15} /> Questions sans réponse
            </h3>
            <p className="mb-4 text-xs text-gray-500">Créez une réponse, ou ajoutez des mots-clés à une réponse existante, puis retirez la question de la liste.</p>
            {r.questions.length === 0 ? (
              <p className="text-sm text-gray-500">Aucune : NEA a répondu à toutes les questions.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {r.questions.map((q) => (
                  <li key={q.question} className="flex flex-wrap items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-800" dir="auto">{q.question}</p>
                      <p className="text-xs text-gray-500">
                        {nf.format(q.total)} fois · dernière le {dateCourte(q.dernier)}{q.langue ? ` · ${LANGUES[q.langue] ?? q.langue}` : ""}
                      </p>
                    </div>
                    <Btn size="sm" variant="soft" icon="Plus" onClick={() => onNouvelle(q.question, q.langue || "fr")}>Créer une réponse</Btn>
                    <Btn size="sm" variant="ghost" icon="Check" onClick={() => traiter(q.question)}>Traitée</Btn>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-black text-onead-primary">
              <Icon name="BarChart3" size={15} /> Réponses les plus données
            </h3>
            {r.sujets.length === 0 ? (
              <p className="text-sm text-gray-500">Aucune donnée sur la période.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-gray-500">
                  <tr><th className="py-2">Réponse</th><th className="py-2 text-right">Données</th><th className="py-2 text-right">Utile</th><th className="py-2 text-right">Pas utile</th></tr>
                </thead>
                <tbody>
                  {r.sujets.map((s) => (
                    <tr key={s.id} className="border-t border-gray-100">
                      <td className="py-2">
                        <button type="button" onClick={() => onOuvrir(s.id)} className="text-start font-semibold text-onead-primary hover:underline">{s.question || "—"}</button>
                      </td>
                      <td className="py-2 text-right tabular-nums">{nf.format(s.total)}</td>
                      <td className="py-2 text-right tabular-nums text-emerald-700">{nf.format(s.utiles)}</td>
                      <td className={`py-2 text-right tabular-nums ${s.inutiles > s.utiles ? "font-bold text-red-600" : "text-gray-600"}`}>{nf.format(s.inutiles)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
