"use client";
import type { CollectionDef, FieldDef } from "@/admin/registry";
import { Icon } from "./icons";

// Aperçu approximatif du rendu public (en français), à partir des valeurs saisies, sans aller-retour serveur.
const isI18n = (f: FieldDef) => f.type === "i18n" || f.type === "i18n-long";
const fr = (v: unknown): string => {
  if (v && typeof v === "object" && "fr" in (v as Record<string, unknown>)) return String((v as Record<string, unknown>).fr ?? "");
  return v == null ? "" : String(v);
};
const isImg = (u: string) => /\.(png|jpe?g|webp|gif|svg)(\?|#|$)/i.test(u);

export default function PreviewModal({ def, form, onClose }: { def: CollectionDef; form: Record<string, unknown>; onClose: () => void }) {
  const title = fr(form[def.titleField]);
  const mediaField = def.fields.find((f) => f.type === "media" && fr(form[f.key]).trim());
  const mediaUrl = mediaField ? fr(form[mediaField.key]) : "";
  const dateField = def.fields.find((f) => f.type === "date");
  const dateVal = dateField ? fr(form[dateField.key]) : "";
  const statusVal = def.statusField ? fr(form[def.statusField]) : "";
  // Corps : champs longs + i18n secondaires + textarea (hors titre), non vides.
  const bodyFields = def.fields.filter(
    (f) => f.key !== def.titleField && (f.type === "i18n-long" || f.type === "textarea" || isI18n(f)) && fr(form[f.key]).trim(),
  );
  const isMainText = (k: string) => ["description", "contenu", "reponse", "role", "message", "historique"].includes(k);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-onead-dark/60 backdrop-blur-sm admin-fade" onClick={onClose} />
      <div className="admin-rise relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
          <div className="flex items-center gap-2 text-sm font-bold text-onead-primary">
            <Icon name="Eye" size={16} /> Aperçu du rendu
            {statusVal ? <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">{statusVal}</span> : null}
          </div>
          <button onClick={onClose} aria-label="Fermer" className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"><Icon name="X" size={18} /></button>
        </div>

        <div className="overflow-y-auto bg-onead-light">
          <article className="mx-auto bg-white">
            {mediaUrl && isImg(mediaUrl) ? (
              <div className="aspect-[16/9] w-full overflow-hidden bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl} alt="" className="h-full w-full object-cover" />
              </div>
            ) : null}
            <div className="px-6 py-6">
              {dateVal ? <p className="mb-2 text-xs font-semibold text-gray-400">{dateVal}</p> : null}
              <h1 className="text-2xl font-black leading-tight tracking-tight text-onead-primary">{title || "(Sans titre)"}</h1>
              <div className="mt-5 space-y-5">
                {bodyFields.length ? (
                  bodyFields.map((f) => (
                    <div key={f.key}>
                      {!isMainText(f.key) ? <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-gray-400">{f.label}</p> : null}
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-gray-600">{fr(form[f.key])}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-400">Aucun contenu à prévisualiser pour l&apos;instant — remplissez les champs.</p>
                )}
              </div>
            </div>
          </article>
          <p className="px-6 pb-5 pt-1 text-center text-[11px] text-gray-400">Aperçu approximatif du rendu public (version française). Le rendu final sur le site peut légèrement varier.</p>
        </div>
      </div>
    </div>
  );
}
