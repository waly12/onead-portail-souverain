"use client";
// Éditeur riche TipTap : mise en forme, titres, listes, liens, alignement, images en ligne
// et pièces jointes. Sortie HTML, RTL pris en charge.
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Image from "@tiptap/extension-image";
import { useEffect, useRef, useState } from "react";
import { uploadMedia, validateFile } from "@/admin/upload";
import { Icon } from "./icons";

const EMPTY = "<p></p>";
const clean = (html: string) => (html === EMPTY ? "" : html);
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function TBtn({ onClick, active, icon, label, disabled }: { onClick: () => void; active?: boolean; icon: string; label: string; disabled?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={!!active} onClick={onClick} disabled={disabled}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-all disabled:opacity-40 ${active ? "bg-onead-primary text-white" : "text-gray-600 hover:bg-gray-100"}`}>
      <Icon name={icon} size={15} />
    </button>
  );
}

export default function RichEditor({ value, onChange, dir = "ltr", placeholder }: {
  value: string; onChange: (html: string) => void; dir?: "ltr" | "rtl"; placeholder?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const imgRef = useRef<HTMLInputElement>(null);
  const docRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Underline,
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" } }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Image.configure({ inline: false, allowBase64: false, HTMLAttributes: { class: "rich-img" } }),
    ],
    content: value || "",
    immediatelyRender: false, // Next SSR : évite le mismatch d'hydratation
    editorProps: { attributes: { class: "rich-area", dir, "data-placeholder": placeholder || "" } },
    onUpdate: ({ editor }) => onChange(clean(editor.getHTML())),
  });

  // Synchronisation externe (traduction DeepL, changement d'enregistrement)
  useEffect(() => {
    if (!editor) return;
    const current = clean(editor.getHTML());
    if ((value || "") !== current) editor.commands.setContent(value || "", false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, editor]);

  if (!editor) return <div className="rich-wrap"><div className="rich-area min-h-[72px] animate-pulse bg-gray-50" /></div>;

  const E = editor as Editor;
  const flash = (m: string) => { setErr(m); window.setTimeout(() => setErr(null), 3500); };

  const setLink = () => {
    const prev = E.getAttributes("link").href as string | undefined;
    const url = window.prompt("Lien (URL) — vide pour retirer :", prev || "https://");
    if (url === null) return;
    if (url === "") { E.chain().focus().extendMarkRange("link").unsetLink().run(); return; }
    E.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  // Image en ligne : upload puis insertion au curseur.
  const onImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { flash("Choisissez une image (PNG, JPG, WebP, GIF, SVG)."); return; }
    const bad = validateFile(file);
    if (bad) { flash(bad); return; }
    setBusy(true);
    const r = await uploadMedia(file, "contenu");
    setBusy(false);
    if (r.error || !r.url) { flash(r.error || "Échec de l'envoi."); return; }
    E.chain().focus().setImage({ src: r.url, alt: file.name.replace(/\.[^.]+$/, "") }).run();
  };

  // Document (PDF) : upload puis insertion d'un lien de téléchargement nommé.
  const onDocFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const bad = validateFile(file);
    if (bad) { flash(bad); return; }
    setBusy(true);
    const r = await uploadMedia(file, "documents");
    setBusy(false);
    if (r.error || !r.url) { flash(r.error || "Échec de l'envoi."); return; }
    E.chain().focus().insertContent(`<a href="${escapeHtml(r.url)}">${escapeHtml(file.name)}</a> `).run();
  };

  return (
    <div className="rich-wrap" dir={dir}>
      <div className="rich-toolbar">
        <TBtn icon="Bold" label="Gras" active={E.isActive("bold")} onClick={() => E.chain().focus().toggleBold().run()} />
        <TBtn icon="Italic" label="Italique" active={E.isActive("italic")} onClick={() => E.chain().focus().toggleItalic().run()} />
        <TBtn icon="Underline" label="Souligné" active={E.isActive("underline")} onClick={() => E.chain().focus().toggleUnderline().run()} />
        <span className="rich-sep" />
        <TBtn icon="Heading2" label="Titre" active={E.isActive("heading", { level: 2 })} onClick={() => E.chain().focus().toggleHeading({ level: 2 }).run()} />
        <TBtn icon="Heading3" label="Sous-titre" active={E.isActive("heading", { level: 3 })} onClick={() => E.chain().focus().toggleHeading({ level: 3 }).run()} />
        <span className="rich-sep" />
        <TBtn icon="List" label="Liste à puces" active={E.isActive("bulletList")} onClick={() => E.chain().focus().toggleBulletList().run()} />
        <TBtn icon="ListOrdered" label="Liste numérotée" active={E.isActive("orderedList")} onClick={() => E.chain().focus().toggleOrderedList().run()} />
        <TBtn icon="Quote" label="Citation" active={E.isActive("blockquote")} onClick={() => E.chain().focus().toggleBlockquote().run()} />
        <span className="rich-sep" />
        <TBtn icon="Link2" label="Lien" active={E.isActive("link")} onClick={setLink} />
        <TBtn icon="Image" label="Insérer une image" disabled={busy} onClick={() => imgRef.current?.click()} />
        <TBtn icon="FileText" label="Joindre un document (PDF)" disabled={busy} onClick={() => docRef.current?.click()} />
        <span className="rich-sep" />
        <TBtn icon="AlignLeft" label="Aligner à gauche" active={E.isActive({ textAlign: "left" })} onClick={() => E.chain().focus().setTextAlign("left").run()} />
        <TBtn icon="AlignCenter" label="Centrer" active={E.isActive({ textAlign: "center" })} onClick={() => E.chain().focus().setTextAlign("center").run()} />
        <TBtn icon="AlignRight" label="Aligner à droite" active={E.isActive({ textAlign: "right" })} onClick={() => E.chain().focus().setTextAlign("right").run()} />
        <span className="rich-sep" />
        <TBtn icon="Undo2" label="Annuler" disabled={!E.can().undo()} onClick={() => E.chain().focus().undo().run()} />
        <TBtn icon="Redo2" label="Rétablir" disabled={!E.can().redo()} onClick={() => E.chain().focus().redo().run()} />
      </div>
      {busy ? <p className="px-3 py-1 text-[11px] font-semibold text-onead-primary">Envoi du fichier…</p> : null}
      {err ? <p className="px-3 py-1 text-[11px] font-semibold text-onead-danger">{err}</p> : null}
      <EditorContent editor={editor} />
      <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={onImageFile} />
      <input ref={docRef} type="file" accept="application/pdf" className="hidden" onChange={onDocFile} />
    </div>
  );
}
