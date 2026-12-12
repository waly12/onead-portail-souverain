"use client";
import { useEffect, useState } from "react";
import type { Session, Row } from "@/admin/types";
import type { CollectionDef } from "@/admin/registry";
import { canEdit } from "@/admin/registry";
import { list, softDelete, restore, hardDelete, canEditRow, update } from "@/admin/db";
import { Icon } from "./icons";
import { Btn, IconBtn, StatusBadge, EmptyState, Spinner } from "./ui";
import BulkMediaImport from "./BulkMediaImport";

const val = (v: unknown): string => {
  if (v && typeof v === "object" && "fr" in (v as Record<string, unknown>)) return String((v as { fr: unknown }).fr ?? "");
  return v == null ? "" : String(v);
};

export default function AdminList({
  session, def, rev, onNew, onEdit, toast, confirm, bump,
}: {
  session: Session; def: CollectionDef; rev: number; onNew: () => void; onEdit: (id: string) => void;
  toast: (msg: string, kind?: "success" | "error" | "info") => void;
  confirm: (o: { title: string; message?: string; danger?: boolean; confirmLabel?: string }) => Promise<boolean>;
  bump: () => void;
}) {
  const colEditable = canEdit(def, session); // false : rubrique institutionnelle en lecture seule pour cet utilisateur
  // Sous-titre : libellé de l'option pour un champ à liste, sinon la valeur.
  const champSous = def.fields.find((f) => f.key === def.subtitleField);
  const sousTitre = (r: Row) => {
    const v = val(r[def.subtitleField!]);
    return champSous?.options?.find((o) => o.value === v)?.label ?? v;
  };
  const [tab, setTab] = useState<"live" | "trash">("live");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bulkOpen, setBulkOpen] = useState(false);

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  // Réinitialise le chargement au changement de vue en ajustant l'état au rendu (pas de setState dans l'effet).
  const loadKey = `${def.key}|${tab}|${rev}|${session.userId}`;
  const [prevKey, setPrevKey] = useState(loadKey);
  if (prevKey !== loadKey) { setPrevKey(loadKey); setLoading(true); }
  useEffect(() => {
    let alive = true;
    list(def.key, session, { trash: tab === "trash" }).then((r) => { if (alive) { setRows(r); setLoading(false); } });
    return () => { alive = false; };
  }, [def.key, session, tab, rev]);
  const statusOpts = def.statusField ? Array.from(new Set(rows.map((r) => String(r[def.statusField!] ?? "")).filter(Boolean))) : [];

  const filtered = rows.filter((r) => {
    const t = val(r[def.titleField]).toLowerCase();
    const okQ = !q || t.includes(q.toLowerCase());
    const okS = !statusFilter || String(r[def.statusField || ""] ?? "") === statusFilter;
    return okQ && okS;
  });

  // Flèches Monter/Descendre : vue « Actifs », rubrique éditable, aucun filtre actif et collection
  // dotée d'un champ « ordre ».
  const orderable = tab === "live" && colEditable && !q && !statusFilter && def.fields.some((f) => f.key === "ordre");

  async function del(r: Row) {
    if (await confirm({ title: `Supprimer « ${val(r[def.titleField]) || def.singular} » ?`, message: "L'élément part à la corbeille (récupérable).", danger: true, confirmLabel: "Mettre à la corbeille" })) {
      await softDelete(def.key, r.id, session); bump(); toast("Déplacé vers la corbeille.", "info");
    }
  }
  async function purge(r: Row) {
    if (await confirm({ title: "Suppression définitive ?", message: "Cette action est irréversible.", danger: true, confirmLabel: "Supprimer définitivement" })) {
      await hardDelete(def.key, r.id, session); bump(); toast("Supprimé définitivement.", "success");
    }
  }
  // Réordonnancement : échange avec le voisin puis renumérote ordre = index là où il diffère
  // (normalise aussi les ordres en double).
  async function move(r: Row, dir: "up" | "down") {
    const i = rows.indexOf(r);
    const j = dir === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= rows.length) return;
    if (!canEditRow(rows[j], session)) { toast("L'élément voisin n'est pas modifiable.", "error"); return; }
    const next = rows.slice();
    [next[i], next[j]] = [next[j], next[i]];
    setRows(next); // mise à jour optimiste
    try {
      await Promise.all(
        next
          .map((row, idx) => (Number(row.ordre ?? 0) === idx ? null : update(def.key, row.id, { ordre: idx }, session)))
          .filter(Boolean) as Promise<unknown>[],
      );
    } catch {
      toast("Réordonnancement incomplet — rechargement.", "error");
    }
    bump(); // rechargement depuis la base
  }

  return (
    <div className="admin-rise space-y-5">
      {/* En-tête rubrique */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl text-white" style={{ backgroundColor: def.accent || "#0877BE" }}>
            <Icon name={def.icon} size={21} />
          </span>
          <div>
            <h1 className="text-xl font-black tracking-tight text-onead-primary">{def.label}</h1>
            <p className="text-xs text-gray-500">{rows.length} élément{rows.length > 1 ? "s" : ""}{tab === "trash" ? " en corbeille" : ""}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {colEditable && def.bulkMedia ? <Btn variant="soft" icon="Upload" onClick={() => setBulkOpen(true)}>Importer plusieurs</Btn> : null}
          {colEditable && !def.fixedRows && !def.noCreate ? <Btn icon="Plus" onClick={onNew}>Nouveau · {def.singular}</Btn> : null}
        </div>
      </div>

      {/* Bandeau lecture seule — rubrique institutionnelle (éditeur) */}
      {!colEditable ? (
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-700">
          <Icon name="Lock" size={14} /> Lecture seule
        </div>
      ) : null}

      {/* Onglets + recherche */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Entrées fixes : ni création ni suppression → pas de corbeille. */}
        {!def.fixedRows ? <div className="inline-flex rounded-xl bg-gray-100 p-1">
          {(["live", "trash"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${tab === t ? "bg-white text-onead-primary shadow-sm" : "text-gray-500"}`}>
              {t === "live" ? "Actifs" : "Corbeille"}
            </button>
          ))}
        </div> : null}
        <div className="relative min-w-[180px] flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="Search" size={16} /></span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…"
            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20" />
        </div>
        {statusOpts.length ? (
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-8 text-sm font-medium text-gray-600 focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20">
            <option value="">Tous statuts</option>
            {statusOpts.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        ) : null}
      </div>

      {/* Liste */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={def.icon} title={tab === "trash" ? "Corbeille vide" : q ? "Aucun résultat" : `Aucun ${def.singular.toLowerCase()}`}
          hint={tab === "trash" || !colEditable || def.fixedRows || def.noCreate ? undefined : "Créez votre premier élément."}
          action={tab === "live" && colEditable && !def.fixedRows && !def.noCreate ? <Btn icon="Plus" onClick={onNew}>Nouveau · {def.singular}</Btn> : undefined} />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((r) => {
            const editable = colEditable && canEditRow(r, session);
            // Pastille « Lecture seule » par ligne : uniquement dans une rubrique éditable (owner-based),
            // sur une ligne qui n'est pas à soi. En rubrique institutionnelle, le bandeau global suffit.
            const lockPill = colEditable && !canEditRow(r, session);
            return (
              <div key={r.id} className={`admin-row flex items-center gap-3 rounded-2xl border p-3.5 shadow-sm sm:gap-4 ${editable ? "hover-lift border-gray-200 bg-white" : "border-gray-200/70 bg-gray-100/70"}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`truncate text-sm font-bold ${editable ? "text-onead-primary" : "text-gray-500"}`}>{val(r[def.titleField]) || "(sans titre)"}</span>
                    {def.statusField && r[def.statusField] ? <StatusBadge value={String(r[def.statusField])} /> : null}
                    {lockPill ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-bold text-gray-500"><Icon name="Lock" size={10} /> Lecture seule</span>
                    ) : editable && r.owner === null ? (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-400">Système</span>
                    ) : null}
                  </div>
                  {def.subtitleField && val(r[def.subtitleField]) ? (
                    <p className={`mt-0.5 truncate text-xs ${editable ? "text-gray-500" : "text-gray-400"}`}>{sousTitre(r)}</p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {!editable ? (
                    <IconBtn icon="Eye" label="Consulter (lecture seule)" onClick={() => onEdit(r.id)} />
                  ) : tab === "live" ? (
                    <>
                      {orderable ? (
                        <>
                          <IconBtn icon="ArrowUp" label="Monter" onClick={() => move(r, "up")} disabled={rows.indexOf(r) <= 0} />
                          <IconBtn icon="ArrowDown" label="Descendre" onClick={() => move(r, "down")} disabled={rows.indexOf(r) >= rows.length - 1} />
                        </>
                      ) : null}
                      <IconBtn icon="Pencil" label="Éditer" onClick={() => onEdit(r.id)} />
                      {!def.fixedRows ? <IconBtn icon="Trash2" label="Supprimer" variant="danger" onClick={() => del(r)} /> : null}
                    </>
                  ) : (
                    <>
                      <IconBtn icon="RotateCcw" label="Restaurer" variant="success" onClick={async () => { await restore(def.key, r.id, session); bump(); toast("Restauré.", "success"); }} />
                      <IconBtn icon="Trash2" label="Supprimer définitivement" variant="danger" onClick={() => purge(r)} />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {bulkOpen ? <BulkMediaImport session={session} onClose={() => setBulkOpen(false)} onDone={bump} toast={toast} /> : null}
    </div>
  );
}
