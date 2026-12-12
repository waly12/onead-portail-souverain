"use client";
import { useEffect, useState } from "react";
import type { Session, Row } from "@/admin/types";
import type { CollectionDef, FieldDef } from "@/admin/registry";
import { canEdit } from "@/admin/registry";
import { getRow, create, update, getSingleton, saveSingleton, canEditRow, list } from "@/admin/db";
import { toLocale, type LocaleText } from "@/admin/i18n-fields";
import { translate } from "@/admin/translate";
import { uploadMedia, validateFile } from "@/admin/upload";
import RichEditor from "./RichEditor";
import PreviewModal from "./PreviewModal";
import { Icon } from "./icons";
import { Btn, Spinner } from "./ui";

type ConfirmFn = (o: { title: string; message?: string; danger?: boolean; confirmLabel?: string }) => Promise<boolean>;

const isI18n = (f: FieldDef) => f.type === "i18n" || f.type === "i18n-long" || f.type === "rich";

// Champ trilingue : FR source, AR/EN traduits via DeepL (bouton « Traduire ») puis éditables
function I18nField({ field, value, onChange }: { field: FieldDef; value: LocaleText; onChange: (v: LocaleText) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const rich = field.type === "rich";
  const long = field.type === "i18n-long";
  const box = "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-onead-primary/20";
  // rich : éditeur TipTap ; i18n-long : zone de texte ; i18n : champ simple.
  const renderLang = (lang: keyof LocaleText, dir: "ltr" | "rtl") =>
    rich ? (
      <RichEditor value={value[lang]} dir={dir} placeholder={lang === "fr" ? field.placeholder : undefined}
        onChange={(html) => onChange({ ...value, [lang]: html })} />
    ) : long ? (
      <textarea rows={3} dir={dir} value={value[lang]} placeholder={lang === "fr" ? field.placeholder : undefined}
        onChange={(e) => onChange({ ...value, [lang]: e.target.value })} className={box} />
    ) : (
      <input dir={dir} value={value[lang]} placeholder={lang === "fr" ? field.placeholder : undefined}
        onChange={(e) => onChange({ ...value, [lang]: e.target.value })} className={box} />
    );

  async function doTranslate() {
    if (!value.fr.trim() || busy) return;
    setBusy(true); setErr(false);
    try {
      const { ar, en } = await translate(value.fr);
      onChange({ fr: value.fr, ar, en });
    } catch {
      setErr(true);
    }
    setBusy(false);
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-gray-50/60 p-3">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700">
          <span className="rounded bg-onead-primary px-1.5 py-0.5 text-[10px] font-black text-white">FR</span>
          {field.label}{field.required ? <span className="text-onead-danger">*</span> : null}
        </label>
        <button type="button" onClick={doTranslate} disabled={busy || !value.fr.trim()}
          className="inline-flex items-center gap-1.5 rounded-full bg-onead-secondary/15 px-2.5 py-1 text-[11px] font-bold text-onead-primary transition-all hover:bg-onead-secondary/25 disabled:opacity-50">
          {busy ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-onead-primary/40 border-t-onead-primary" /> : <Icon name="Sparkles" size={11} />}
          Traduire (DeepL)
        </button>
      </div>
      {renderLang("fr", "ltr")}

      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {(["ar", "en"] as const).map((lang) => (
          <div key={lang}>
            <span className="mb-1 block text-[11px] font-bold uppercase text-gray-400">{lang}</span>
            {renderLang(lang, lang === "ar" ? "rtl" : "ltr")}
          </div>
        ))}
      </div>
      <p className="mt-1.5 flex items-center gap-1 text-[11px] text-gray-400">
        <Icon name="Languages" size={11} />
        {err ? <span className="text-onead-danger">Échec de la traduction — réessayez.</span> : "FR = source. « Traduire » remplit AR/EN via DeepL — corrigez librement."}
      </p>
    </div>
  );
}

function ScalarField({ field, value, onChange }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const box = "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20";
  const label = (
    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
      {field.label}{field.required ? <span className="text-onead-danger">*</span> : null}
    </label>
  );
  // Valeur trilingue reçue par un champ simple : texte FR affiché en lecture seule, pour ne pas
  // écraser les traductions.
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const o = value as Record<string, unknown>;
    const apercu = String(o.fr ?? Object.values(o).find((v) => typeof v === "string" && v) ?? "");
    return (<div>{label}
      <div className={`${box} cursor-not-allowed bg-amber-50 text-gray-700`}>{apercu || "—"}</div>
      <p className="mt-1 text-[11px] font-medium text-amber-700">Ce champ a été mis à jour. Rechargez la page (Ctrl + Maj + R) pour le modifier.</p>
    </div>);
  }
  if (field.type === "boolean") {
    const on = !!value;
    return (
      <div>
        {label}
        <button type="button" onClick={() => onChange(!on)}
          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-all ${on ? "border-onead-success bg-onead-success/10 text-onead-success" : "border-gray-200 bg-white text-gray-500"}`}>
          <span className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-all ${on ? "bg-onead-success" : "bg-gray-300"}`}>
            <span className={`h-4 w-4 rounded-full bg-white transition-all ${on ? "translate-x-4" : ""}`} />
          </span>
          {on ? "Oui" : "Non"}
        </button>
      </div>
    );
  }
  if (field.type === "select") {
    const cur = String(value ?? "");
    // Préserve une valeur hors-liste (ex. ancien badge libre) pour ne jamais l'effacer en silence.
    const inList = cur === "" || (field.options?.some((o) => o.value === cur) ?? false);
    return (<div>{label}<select value={cur} onChange={(e) => onChange(e.target.value)} disabled={field.readOnly} className={field.readOnly ? `${box} cursor-not-allowed bg-gray-50 text-gray-600` : box}>
      <option value="">—</option>
      {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      {!inList ? <option value={cur}>{cur}</option> : null}
    </select></div>);
  }
  if (field.type === "textarea") {
    return (<div>{label}<textarea rows={field.readOnly ? 8 : 3} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder}
      readOnly={field.readOnly} className={field.readOnly ? `${box} cursor-default bg-gray-50 text-gray-700` : box} />
      {field.help ? <p className="mt-1 text-[11px] text-gray-400">{field.help}</p> : null}</div>);
  }
  const type = field.type === "number" ? "number" : field.type === "date" ? "date" : field.type === "url" ? "url" : "text";
  return (<div>{label}
    <input type={type} value={value === undefined || value === null ? "" : String(value)} onChange={(e) => onChange(field.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
      placeholder={field.placeholder} readOnly={field.readOnly} className={field.readOnly ? `${box} cursor-default bg-gray-50 text-gray-700` : box} />
    {field.help ? <p className="mt-1 text-[11px] text-gray-400">{field.help}</p> : null}
  </div>);
}

// Champ média : upload dans le bucket, ou saisie d'un chemin/URL (anciens chemins, vidéo YouTube)
function MediaField({ field, value, folder, onChange, toast, confirm }: {
  field: FieldDef; value: unknown; folder: string; onChange: (v: unknown) => void;
  toast: (msg: string, kind?: "success" | "error" | "info") => void; confirm: ConfirmFn;
}) {
  const [busy, setBusy] = useState(false);
  const url = String(value ?? "");
  const isImg = /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(url) || url.startsWith("data:image");
  const isPdf = /\.pdf(\?|$)/i.test(url);
  const box = "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20";

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    const r = await uploadMedia(file, folder);
    setBusy(false);
    if (r.error) { toast(r.error, "error"); return; }
    onChange(r.url);
    toast("Fichier ajouté.", "success");
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-gray-700">
        {field.label}{field.required ? <span className="text-onead-danger">*</span> : null}
      </label>
      <div className="flex items-start gap-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 text-gray-400">
          {url && isImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : url && isPdf ? (
            <Icon name="FileText" size={26} />
          ) : (
            <Icon name="Image" size={22} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <input type="text" value={url} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className={box} />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-onead-primary px-3 py-2 text-xs font-bold text-white transition-all hover:bg-onead-primary/90">
              {busy ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="Upload" size={14} />}
              {busy ? "Envoi…" : "Parcourir"}
              <input type="file" accept="image/*,application/pdf" className="hidden" onChange={onPick} disabled={busy} />
            </label>
            {url ? (
              <button type="button" onClick={async () => { if (await confirm({ title: "Retirer ce fichier ?", message: "Il sera retiré du champ (définitif après enregistrement).", danger: true, confirmLabel: "Retirer" })) onChange(""); }} className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-500 transition-colors hover:bg-gray-100 hover:text-onead-danger">
                <Icon name="X" size={14} /> Retirer
              </button>
            ) : null}
          </div>
          {field.help ? <p className="mt-1.5 text-[11px] text-gray-400">{field.help}</p> : null}
        </div>
      </div>
    </div>
  );
}

// Champ multi-média : jusqu'à N visuels, valeur = tableau d'URLs
function MultiMediaField({ field, value, folder, onChange, toast, confirm }: {
  field: FieldDef; value: unknown; folder: string; onChange: (v: unknown) => void;
  toast: (msg: string, kind?: "success" | "error" | "info") => void; confirm: ConfirmFn;
}) {
  const [busy, setBusy] = useState(false);
  const items = (Array.isArray(value) ? value : []).filter((v) => typeof v === "string" && v) as string[];
  const max = field.max ?? 3;

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    const room = max - items.length;
    if (room <= 0) { toast(`Maximum ${max} visuel(s).`, "error"); return; }
    setBusy(true);
    const added: string[] = [];
    for (const f of files.slice(0, room)) {
      const r = await uploadMedia(f, folder);
      if (r.url) added.push(r.url);
      else if (r.error) toast(r.error, "error");
    }
    setBusy(false);
    if (added.length) { onChange([...items, ...added]); toast(`${added.length} visuel(s) ajouté(s).`, "success"); }
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-gray-700">{field.label}</label>
      <div className="flex flex-wrap items-start gap-3">
        {items.map((u, i) => (
          <div key={i} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="h-full w-full object-cover" />
            <button type="button" aria-label="Retirer" onClick={async () => { if (await confirm({ title: "Retirer cette photo ?", message: "Elle sera retirée (définitif après enregistrement).", danger: true, confirmLabel: "Retirer" })) onChange(items.filter((_, j) => j !== i)); }}
              className="absolute end-0.5 top-0.5 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-black/55 text-white hover:bg-onead-danger">
              <Icon name="X" size={13} />
            </button>
          </div>
        ))}
        {items.length < max ? (
          <label className="flex h-20 w-20 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-gray-300 text-xs font-semibold text-gray-500 hover:border-onead-primary hover:text-onead-primary">
            {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-onead-primary" /> : <Icon name="Plus" size={18} />}
            {busy ? "Envoi…" : "Ajouter"}
            <input type="file" accept="image/*" multiple className="hidden" onChange={onPick} disabled={busy} />
          </label>
        ) : null}
      </div>
      {field.help ? <p className="mt-1.5 text-[11px] text-gray-400">{field.help}</p> : null}
    </div>
  );
}

// Champ « dossier » : liste de documents { nom, url } (PDF)
function DocsField({ field, value, folder, onChange, toast, confirm }: {
  field: FieldDef; value: unknown; folder: string; onChange: (v: unknown) => void;
  toast: (msg: string, kind?: "success" | "error" | "info") => void; confirm: ConfirmFn;
}) {
  const [busy, setBusy] = useState(false);
  const items = (Array.isArray(value) ? value : []).filter((d) => d && typeof d === "object" && (d as { url?: string }).url) as { nom: string; url: string }[];

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    const added: { nom: string; url: string }[] = [];
    for (const f of files) {
      const bad = validateFile(f);
      if (bad) { toast(bad, "error"); continue; }
      const r = await uploadMedia(f, folder);
      if (r.url) added.push({ nom: f.name.replace(/\.[^.]+$/, "") || "Document", url: r.url });
      else if (r.error) toast(r.error, "error");
    }
    setBusy(false);
    if (added.length) { onChange([...items, ...added]); toast(`${added.length} document(s) ajouté(s).`, "success"); }
  }
  const setNom = (i: number, nom: string) => onChange(items.map((d, j) => (j === i ? { ...d, nom } : d)));
  const removeAt = (i: number) => onChange(items.filter((_, j) => j !== i));
  const box = "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20";

  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-gray-700">{field.label}</label>
      <div className="space-y-2">
        {items.map((d, i) => (
          <div key={i} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-2">
            <Icon name="FileText" size={18} className="shrink-0 text-onead-primary" />
            <input type="text" value={d.nom} onChange={(e) => setNom(i, e.target.value)} placeholder="Nom du document" className={`${box} flex-1`} />
            <a href={d.url} target="_blank" rel="noopener noreferrer" className="shrink-0 px-1 text-xs font-semibold text-onead-secondary hover:underline">Voir</a>
            <button type="button" aria-label="Retirer" onClick={async () => { if (await confirm({ title: "Retirer ce document ?", message: "Il sera retiré du dossier (définitif après enregistrement).", danger: true, confirmLabel: "Retirer" })) removeAt(i); }} className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-onead-danger"><Icon name="X" size={15} /></button>
          </div>
        ))}
      </div>
      <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-onead-primary px-3 py-2 text-xs font-bold text-white transition-all hover:bg-onead-primary/90">
        {busy ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="Upload" size={14} />}
        {busy ? "Envoi…" : "Ajouter des documents"}
        <input type="file" accept="application/pdf,image/*" multiple className="hidden" onChange={onPick} disabled={busy} />
      </label>
      {field.help ? <p className="mt-1.5 text-[11px] text-gray-400">{field.help}</p> : null}
    </div>
  );
}

// Champ référence album : select alimenté par la collection « albums »
function AlbumRefField({ field, value, session, onChange }: {
  field: FieldDef; value: unknown; session: Session; onChange: (v: unknown) => void;
}) {
  const [albums, setAlbums] = useState<Row[]>([]);
  useEffect(() => {
    let alive = true;
    list("albums", session).then((rows) => { if (alive) setAlbums(rows); });
    return () => { alive = false; };
  }, [session]);
  const box = "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20";
  const titreOf = (r: Row) => {
    const t = r.titre as Record<string, string> | undefined;
    return (t && (t.fr || Object.values(t).find(Boolean))) || "(album sans titre)";
  };
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-gray-700">{field.label}</label>
      <select value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={box}>
        <option value="">— Médiathèque générale —</option>
        {albums.map((a) => <option key={String(a.id)} value={String(a.id)}>{titreOf(a)}</option>)}
      </select>
      {field.help ? <p className="mt-1 text-[11px] text-gray-400">{field.help}</p> : null}
    </div>
  );
}

// Champ référence article : select alimenté par « actualites »
// Stocké dans le champ `lien` sous la forme « /actualites/{id} » (vide = liste générale).
function ActualiteRefField({ field, value, session, onChange }: {
  field: FieldDef; value: unknown; session: Session; onChange: (v: unknown) => void;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    let alive = true;
    list("actualites", session).then((rs) => { if (alive) setRows(rs); });
    return () => { alive = false; };
  }, [session]);
  const box = "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20";
  const titreOf = (r: Row) => {
    const t = r.titre as Record<string, string> | undefined;
    return (t && (t.fr || Object.values(t).find(Boolean))) || "(sans titre)";
  };
  const href = (r: Row) => `/actualites/${String(r.id)}`;
  const current = String(value ?? "");
  const published = rows.filter((r) => String(r.statut ?? "") === "publie");
  // Lien déjà posé mais hors liste publiée (brouillon lié, URL héritée) : on le préserve.
  const known = current === "" || published.some((r) => href(r) === current);
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-gray-700">{field.label}</label>
      <select value={current} onChange={(e) => onChange(e.target.value)} className={box}>
        <option value="">{"— Page « Actualités & alertes » (liste générale) —"}</option>
        {published.map((r) => <option key={String(r.id)} value={href(r)}>{titreOf(r)}</option>)}
        {!known ? <option value={current}>{`Lien actuel : ${current}`}</option> : null}
      </select>
      {field.help ? <p className="mt-1 text-[11px] text-gray-400">{field.help}</p> : null}
    </div>
  );
}

// Champ photos « à la une » : liste d'objets { image, titre?, lien? }
// Chaque photo supplémentaire peut avoir son titre (i18n) et son article ; sinon elle reprend ceux
// de la une principale. Accepte aussi l'ancien format (liste d'URLs, normalisée en { image }).
type HeroPhoto = { image: string; titre?: LocaleText; lien?: string };
function HeroPhotosField({ field, value, folder, session, onChange, toast, confirm }: {
  field: FieldDef; value: unknown; folder: string; session: Session; onChange: (v: unknown) => void;
  toast: (msg: string, kind?: "success" | "error" | "info") => void; confirm: ConfirmFn;
}) {
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const items: HeroPhoto[] = (Array.isArray(value) ? value : []).flatMap((v) => {
    if (typeof v === "string" && v) return [{ image: v } as HeroPhoto];
    if (v && typeof v === "object" && typeof (v as HeroPhoto).image === "string" && (v as HeroPhoto).image) return [v as HeroPhoto];
    return [];
  });
  const max = field.max ?? 3;
  const setAt = (i: number, patch: Partial<HeroPhoto>) => onChange(items.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const removeAt = (i: number) => onChange(items.filter((_, j) => j !== i));
  const hasInfo = (p: HeroPhoto) => !!(p.lien || (p.titre && (p.titre.fr || p.titre.ar || p.titre.en)));
  const titreField: FieldDef = { key: "titrePhoto", label: "Titre propre à cette photo", type: "i18n" };
  const lienField: FieldDef = { key: "lienPhoto", label: "Rattacher à un article", type: "actualite-ref",
    help: "Vide = même rattachement que la UNE principale." };

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    const room = max - items.length;
    if (room <= 0) { toast(`Maximum ${max} visuel(s).`, "error"); return; }
    setBusy(true);
    const added: HeroPhoto[] = [];
    for (const f of files.slice(0, room)) {
      const r = await uploadMedia(f, folder);
      if (r.url) added.push({ image: r.url });
      else if (r.error) toast(r.error, "error");
    }
    setBusy(false);
    if (added.length) { onChange([...items, ...added]); toast(`${added.length} visuel(s) ajouté(s).`, "success"); }
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-gray-700">{field.label}</label>
      <div className="space-y-3">
        {items.map((p, i) => {
          const expanded = open[i] || hasInfo(p);
          return (
            <div key={i} className="rounded-2xl border border-gray-200 bg-gray-50/60 p-3">
              <div className="flex items-start gap-3">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setOpen((o) => ({ ...o, [i]: !expanded }))}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1.5 text-xs font-bold text-onead-primary ring-1 ring-gray-200 transition-all hover:ring-onead-primary">
                      <Icon name={expanded ? "ChevronDown" : "ChevronRight"} size={13} />
                      {hasInfo(p) ? "Info propre à cette photo" : "Ajouter une info propre (optionnel)"}
                    </button>
                    <button type="button" aria-label="Retirer"
                      onClick={async () => { if (await confirm({ title: "Retirer cette photo ?", message: "Elle sera retirée (définitif après enregistrement).", danger: true, confirmLabel: "Retirer" })) removeAt(i); }}
                      className="ms-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-onead-danger">
                      <Icon name="X" size={15} />
                    </button>
                  </div>
                  {expanded ? (
                    <div className="mt-3 space-y-3">
                      <I18nField field={titreField} value={toLocale(p.titre)} onChange={(v) => setAt(i, { titre: v })} />
                      <ActualiteRefField field={lienField} value={p.lien ?? ""} session={session} onChange={(v) => setAt(i, { lien: String(v) })} />
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {items.length < max ? (
        <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-onead-primary px-3 py-2 text-xs font-bold text-white transition-all hover:bg-onead-primary/90">
          {busy ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="Plus" size={14} />}
          {busy ? "Envoi…" : "Ajouter une photo"}
          <input type="file" accept="image/*" multiple className="hidden" onChange={onPick} disabled={busy} />
        </label>
      ) : null}
      {field.help ? <p className="mt-2 text-[11px] text-gray-400">{field.help}</p> : null}
    </div>
  );
}

function defaultFor(f: FieldDef): unknown {
  if (isI18n(f)) return { fr: "", ar: "", en: "" };
  if (f.type === "media-multi" || f.type === "docs" || f.type === "hero-photos") return [];
  if (f.type === "boolean") return false;
  if (f.default === "today") return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  if (f.default !== undefined) return f.default;
  return "";
}

export default function AdminForm({
  session, def, id, preset, onDone, toast, confirm,
}: {
  session: Session; def: CollectionDef; id?: string; preset?: string;
  onDone: (saved: boolean) => void; toast: (msg: string, kind?: "success" | "error" | "info") => void; confirm: ConfirmFn;
}) {
  const colEditable = canEdit(def, session); // false : rubrique institutionnelle, lecture seule pour cet utilisateur
  // Contexte « Publier une alerte » (raccourci du tableau de bord) : uniquement en création d'actualité.
  const alertMode = preset === "alerte" && def.key === "actualites" && !id;
  const ALERT_TYPES = new Set(["coupure", "maintenance", "alerte"]);
  // En mode alerte, le champ « type » ne propose que les natures d'alerte (la criticité reste un champ distinct).
  const alertField = (f: FieldDef): FieldDef =>
    alertMode && f.key === "type" && f.type === "select" && f.options
      ? { ...f, options: f.options.filter((o) => ALERT_TYPES.has(o.value)) }
      : f;
  const [form, setForm] = useState<Record<string, unknown> | null>(null);
  const [original, setOriginal] = useState<Record<string, unknown>>({});
  const [readOnly, setReadOnly] = useState(false);
  const [editing, setEditing] = useState(false); // consultation par défaut ; « Modifier » déverrouille le formulaire
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const set = (k: string, v: unknown) => setForm((p) => ({ ...(p || {}), [k]: v }));

  // « Archivé » n'est proposé qu'en édition d'un contenu déjà publié ; sinon Brouillon / Publié uniquement.
  const PUB_STATUS = new Set(["brouillon", "publie", "archive"]);
  const pubField = (f: FieldDef): FieldDef => {
    const isPub = f.type === "select" && !!f.options && f.options.length > 0 && f.options.every((o) => PUB_STATUS.has(o.value));
    if (!isPub) return f;
    const orig = String(original[f.key] ?? "");
    const canArchive = !!id && (orig === "publie" || orig === "archive");
    return canArchive ? f : { ...f, options: f.options!.filter((o) => o.value !== "archive") };
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      const o: Record<string, unknown> = {};
      let ro = false;
      if (def.singleton) {
        const s = await getSingleton(def.key);
        for (const f of def.fields) o[f.key] = isI18n(f) ? toLocale(s[f.key]) : s[f.key] ?? defaultFor(f);
        ro = !colEditable;
      } else if (id) {
        const existing = await getRow(def.key, id, session);
        for (const f of def.fields) o[f.key] = existing ? (isI18n(f) ? toLocale(existing[f.key]) : existing[f.key] ?? defaultFor(f)) : defaultFor(f);
        ro = !colEditable || (!!existing && !canEditRow(existing, session));
      } else {
        for (const f of def.fields) o[f.key] = defaultFor(f);
        if (alertMode) o["type"] = "alerte"; // création via le raccourci « Publier une alerte »
        // Réponse NEA créée depuis une question sans réponse : la question est pré-remplie.
        const q = def.key === "assistantReponses" && preset?.match(/^question:(fr|ar|en):([sS]*)$/);
        if (q) o["question"] = { fr: "", ar: "", en: "", [q[1]]: q[2] };
        ro = !colEditable;
      }
      // Création : édition directe ; contenu existant : consultation d'abord.
      if (alive) { setForm(o); setOriginal(o); setReadOnly(ro); setEditing(!def.singleton && !id); }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def.key, id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (readOnly || !editing || !form || saving) { onDone(false); return; }
    const errs: Record<string, boolean> = {};
    for (const f of def.fields) {
      if (!f.required) continue;
      const v = form[f.key];
      const empty = isI18n(f) ? !((v as LocaleText)?.fr || "").trim() : !String(v ?? "").trim();
      if (empty) errs[f.key] = true;
    }
    setErrors(errs);
    if (Object.keys(errs).length) { toast("Complétez les champs obligatoires (FR).", "error"); return; }

    setSaving(true);
    const payload: Record<string, unknown> = { ...form };

    // Auto-traduction (DeepL) des champs i18n dont AR ou EN est vide ; les valeurs saisies sont préservées.
    // Singletons inclus, sinon leurs champs resteraient en français sur /ar et /en.
    {
      const toFill = def.fields.filter((f) => {
        if (!isI18n(f)) return false;
        const v = payload[f.key] as LocaleText;
        return !!v && v.fr.trim() !== "" && (!(v.ar || "").trim() || !(v.en || "").trim());
      });
      if (toFill.length) {
        try {
          await Promise.all(
            toFill.map(async (f) => {
              const v = payload[f.key] as LocaleText;
              const { ar, en } = await translate(v.fr);
              payload[f.key] = { fr: v.fr, ar: (v.ar || "").trim() ? v.ar : ar, en: (v.en || "").trim() ? v.en : en };
            }),
          );
        } catch {
          /* DeepL indisponible : enregistrement sans traduction (repli FR à l'affichage) */
        }
      }
    }

    let ok = true;
    if (def.singleton) {
      ok = await saveSingleton(def.key, payload, session);
      toast(ok ? "Réglages enregistrés." : "Réservé au super-administrateur.", ok ? "success" : "error");
    } else if (id) {
      ok = !!(await update(def.key, id, payload, session));
      toast(ok ? "Modifications enregistrées." : "Échec — accès refusé ou erreur.", ok ? "success" : "error");
    } else {
      ok = !!(await create(def.key, payload, session));
      toast(ok ? `${def.singular} créé·e.` : "Échec de la création.", ok ? "success" : "error");
    }
    setSaving(false);
    if (ok) onDone(true);
  }

  const isNew = !def.singleton && !id;
  const locked = readOnly || !editing; // champs grisés/inactifs tant qu'on n'a pas déverrouillé
  const cancelEdit = () => { if (isNew) { onDone(false); return; } setForm(original); setErrors({}); setEditing(false); };

  if (!form) return <div className="flex justify-center py-24"><Spinner /></div>;

  return (
    <>
    <form onSubmit={submit} className="admin-rise space-y-5 pb-24">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onDone(false)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-gray-500 shadow-sm ring-1 ring-gray-200 hover:text-onead-primary">
          <Icon name="ArrowLeft" size={18} />
        </button>
        <div>
          <h1 className="flex items-center gap-2 text-xl font-black tracking-tight text-onead-primary">
            {def.singleton ? def.label : alertMode ? "Publier une alerte" : id ? `Modifier · ${def.singular}` : `Nouveau · ${def.singular}`}
            {alertMode ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-onead-danger/10 px-2 py-0.5 text-[11px] font-bold text-onead-danger">
                <Icon name="AlertTriangle" size={11} /> Alerte réseau
              </span>
            ) : null}
          </h1>
          <p className="text-xs text-gray-500">{def.singleton ? "Réglage global" : alertMode ? "Information réseau — coupure, maintenance ou alerte, diffusée aux usagers." : "Le contenu FR est la source ; AR/EN sont auto-traduits & éditables."}</p>
        </div>
      </div>

      {readOnly ? (
        <div className="flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
          <Icon name="Lock" size={16} /> Lecture seule
        </div>
      ) : null}

      <fieldset disabled={locked} className={`grid gap-4 border-0 p-0 sm:grid-cols-2 ${locked ? "opacity-60" : ""}`}>
        {def.fields.filter((f) => !f.hidden).map((f) => (
          <div key={f.key} className={f.half && !isI18n(f) && f.type !== "media" ? "" : "sm:col-span-2"}>
            <div className={errors[f.key] ? "rounded-2xl ring-2 ring-onead-danger/40" : ""}>
              {isI18n(f) ? (
                <I18nField field={f} value={toLocale(form[f.key])} onChange={(v) => set(f.key, v)} />
              ) : f.type === "media" ? (
                <MediaField field={f} value={form[f.key]} folder={def.key} onChange={(v) => set(f.key, v)} toast={toast} confirm={confirm} />
              ) : f.type === "media-multi" ? (
                <MultiMediaField field={f} value={form[f.key]} folder={def.key} onChange={(v) => set(f.key, v)} toast={toast} confirm={confirm} />
              ) : f.type === "album-ref" ? (
                <AlbumRefField field={f} value={form[f.key]} session={session} onChange={(v) => set(f.key, v)} />
              ) : f.type === "actualite-ref" ? (
                <ActualiteRefField field={f} value={form[f.key]} session={session} onChange={(v) => set(f.key, v)} />
              ) : f.type === "hero-photos" ? (
                <HeroPhotosField field={f} value={form[f.key]} folder={def.key} session={session} onChange={(v) => set(f.key, v)} toast={toast} confirm={confirm} />
              ) : f.type === "docs" ? (
                <DocsField field={f} value={form[f.key]} folder={def.key} onChange={(v) => set(f.key, v)} toast={toast} confirm={confirm} />
              ) : (
                <ScalarField field={alertField(pubField(f))} value={form[f.key]} onChange={(v) => set(f.key, v)} />
              )}
            </div>
          </div>
        ))}
      </fieldset>

      {/* Barre d'action fixe (mobile-first) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur-lg lg:pl-72">
        <div className="mx-auto flex max-w-5xl items-center justify-end gap-3">
          {!def.singleton ? <Btn variant="ghost" icon="Eye" onClick={() => setPreviewOpen(true)}>Aperçu</Btn> : null}
          {/* key distinctes requises : sans elles, React réutilise le <button> « Modifier » (type=button)
              comme « Enregistrer » (type=submit) pendant le clic, ce qui soumet le formulaire. */}
          {readOnly ? (
            <Btn key="close" variant="ghost" onClick={() => onDone(false)}>Fermer</Btn>
          ) : !editing ? (
            <>
              <Btn key="close" variant="ghost" onClick={() => onDone(false)}>Fermer</Btn>
              <Btn key="edit" icon="Pencil" onClick={() => setEditing(true)}>Modifier</Btn>
            </>
          ) : (
            <>
              <Btn key="cancel" variant="ghost" onClick={cancelEdit}>Annuler</Btn>
              <Btn key="save" type="submit" icon="Save" disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer"}</Btn>
            </>
          )}
        </div>
      </div>
    </form>
    {previewOpen && form ? <PreviewModal def={def} form={form} onClose={() => setPreviewOpen(false)} /> : null}
    </>
  );
}
