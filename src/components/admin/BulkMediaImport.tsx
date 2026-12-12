"use client";
// Import multiple : un média (photo/PDF) par fichier, rattaché à l'album choisi (optionnel).
// Les vidéos YouTube s'ajoutent via le formulaire « Nouveau média ».
import { useEffect, useState } from "react";
import type { Session, Row } from "@/admin/types";
import { list, create } from "@/admin/db";
import { uploadMedia, validateFile } from "@/admin/upload";
import { Icon } from "./icons";
import { Btn } from "./ui";

export default function BulkMediaImport({ session, onClose, onDone, toast }: {
  session: Session;
  onClose: () => void;
  onDone: () => void;
  toast: (msg: string, kind?: "success" | "error" | "info") => void;
}) {
  const [albums, setAlbums] = useState<Row[]>([]);
  const [album, setAlbum] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  useEffect(() => {
    let alive = true;
    list("albums", session).then((rows) => { if (alive) setAlbums(rows); });
    return () => { alive = false; };
  }, [session]);

  const titreOf = (r: Row) => {
    const t = r.titre as Record<string, string> | undefined;
    return (t && (t.fr || Object.values(t).find(Boolean))) || "(album sans titre)";
  };

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    setProgress({ done: 0, total: files.length });
    let ok = 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const bad = validateFile(f);
      if (!bad) {
        const r = await uploadMedia(f, "medias");
        if (r.url) {
          const type = f.type === "application/pdf" ? "pdf" : "image";
          const titre = f.name.replace(/\.[^.]+$/, "") || "Média";
          const row = await create("medias", { titre, type, chemin: r.url, albumId: album || "" }, session);
          if (row) ok++;
        }
      }
      setProgress({ done: i + 1, total: files.length });
    }
    setBusy(false);
    toast(`${ok}/${files.length} média(s) importé(s).`, ok ? "success" : "error");
    onDone();
    if (ok) onClose();
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-onead-dark/60 p-4 backdrop-blur-sm admin-fade" onClick={busy ? undefined : onClose}>
      <div className="admin-pop w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-onead-primary/10 text-onead-primary">
          <Icon name="Upload" size={24} />
        </div>
        <h3 className="text-center text-lg font-black text-onead-primary">Importer plusieurs médias</h3>
        <p className="mt-1 text-center text-sm text-gray-500">Sélectionnez plusieurs photos / PDF d'un coup — un média est créé par fichier.</p>

        <label className="mt-5 block text-sm font-semibold text-gray-700">Ranger dans l'album</label>
        <select value={album} onChange={(e) => setAlbum(e.target.value)} disabled={busy}
          className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20">
          <option value="">— Médiathèque générale —</option>
          {albums.map((a) => <option key={String(a.id)} value={String(a.id)}>{titreOf(a)}</option>)}
        </select>

        {progress ? (
          <p className="mt-4 text-center text-sm font-semibold text-onead-primary">Envoi {progress.done} / {progress.total}…</p>
        ) : null}

        <div className="mt-5 flex items-center justify-end gap-3">
          <Btn variant="ghost" onClick={onClose} disabled={busy}>Fermer</Btn>
          <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-onead-primary px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-onead-primary/90 ${busy ? "pointer-events-none opacity-50" : ""}`}>
            {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="Upload" size={16} />}
            {busy ? "Import…" : "Choisir les fichiers"}
            <input type="file" accept="image/*,application/pdf" multiple className="hidden" onChange={onFiles} disabled={busy} />
          </label>
        </div>
      </div>
    </div>
  );
}
