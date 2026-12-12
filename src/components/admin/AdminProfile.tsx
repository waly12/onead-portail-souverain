"use client";
// « Mon profil » : nom, fonction, téléphones, e-mail perso, bio et photo du compte connecté.
// L'e-mail pro est en lecture seule. La photo est envoyée dans « media/avatars » dès sa sélection
// et enregistrée avec les autres champs via « Enregistrer ».
import { useEffect, useRef, useState } from "react";
import type { Session } from "@/admin/types";
import { getMyProfile, updateMyProfile, type MyProfile } from "@/admin/profile";
import { uploadMedia, validateFile } from "@/admin/upload";
import { Icon } from "./icons";
import { Btn, RoleBadge, Spinner } from "./ui";

const BOX =
  "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500";

// Initiales de repli (max 2 lettres) à partir du nom affiché, sinon de l'e-mail.
function initialsOf(name: string | null, email: string | null): string {
  const src = (name || "").trim() || (email || "").trim();
  if (!src) return "?";
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : src.slice(0, 2);
  return letters.toUpperCase();
}

type Editable = {
  displayName: string;
  fonction: string;
  telFixe: string;
  telMobile: string;
  emailPerso: string;
  bio: string;
  avatarUrl: string;
};

const toForm = (p: MyProfile): Editable => ({
  displayName: p.displayName ?? "",
  fonction: p.fonction ?? "",
  telFixe: p.telFixe ?? "",
  telMobile: p.telMobile ?? "",
  emailPerso: p.emailPerso ?? "",
  bio: p.bio ?? "",
  avatarUrl: p.avatarUrl ?? "",
});

export default function AdminProfile({
  session, toast, confirm, onSaved,
}: {
  session: Session;
  toast: (msg: string, kind?: "success" | "error" | "info") => void;
  confirm: (o: { title: string; message?: string; danger?: boolean; confirmLabel?: string }) => Promise<boolean>;
  onSaved?: (p: MyProfile) => void;
}) {
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [form, setForm] = useState<Editable | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const p = await getMyProfile();
      if (!alive) return;
      setProfile(p);
      setForm(p ? toForm(p) : null);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  const set = (k: keyof Editable, v: string) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const cancel = () => { if (profile) setForm(toForm(profile)); setEditing(false); };

  async function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const bad = validateFile(file);
    if (bad) { toast(bad, "error"); return; }
    setUploading(true);
    const r = await uploadMedia(file, "avatars");
    setUploading(false);
    if (r.error || !r.url) { toast(r.error || "Échec de l'envoi.", "error"); return; }
    set("avatarUrl", r.url);
    toast("Photo mise à jour — enregistrez pour confirmer.", "info");
  }

  async function save() {
    if (!form || saving) return;
    setSaving(true);
    const r = await updateMyProfile({
      displayName: form.displayName.trim(),
      fonction: form.fonction.trim(),
      telFixe: form.telFixe.trim(),
      telMobile: form.telMobile.trim(),
      emailPerso: form.emailPerso.trim(),
      bio: form.bio.trim(),
      avatarUrl: form.avatarUrl,
    });
    setSaving(false);
    if (!r.ok) { toast(r.error || "Échec de l'enregistrement.", "error"); return; }
    const updated = profile ? { ...profile, ...form } : null;
    if (updated) { setProfile(updated); onSaved?.(updated); }
    setEditing(false);
    toast("Profil enregistré.", "success");
  }

  if (loading || !form) {
    return <div className="flex justify-center py-24"><Spinner /></div>;
  }

  if (!profile) {
    return (
      <div className="flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
        <Icon name="Lock" size={16} /> Profil indisponible — reconnectez-vous.
      </div>
    );
  }

  const displayName = form.displayName.trim() || session.name;

  return (
    <div className="admin-rise space-y-6 pb-16">
      <div>
        <h1 className="text-xl font-black tracking-tight text-onead-primary">Mon profil</h1>
        <p className="text-xs text-gray-500">Votre fiche agent — visible de vous seul·e dans la régie.</p>
      </div>

      {/* En-tête : avatar + identité */}
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-gray-200 bg-white p-6 sm:flex-row sm:items-center sm:gap-6">
        <div className="relative shrink-0">
          {form.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.avatarUrl}
              alt={`Photo de profil de ${displayName}`}
              className="h-24 w-24 rounded-full border border-gray-200 object-cover"
            />
          ) : (
            <div
              className="flex h-24 w-24 items-center justify-center rounded-full bg-onead-primary/10 text-2xl font-black text-onead-primary"
              aria-hidden="true"
            >
              {initialsOf(displayName, profile.email)}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center sm:items-start sm:text-left">
          <p className="truncate text-lg font-black text-onead-primary">{displayName}</p>
          <RoleBadge role={session.role} isSuper={session.isSuper} />
          {profile.email ? (
            <p className="flex items-center gap-1.5 text-sm text-gray-500">
              <Icon name="Mail" size={14} /> {profile.email}
              <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-gray-400">Pro · lecture seule</span>
            </p>
          ) : null}
          {editing ? (
          <div className="mt-1">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-onead-primary px-3 py-2 text-xs font-bold text-white transition-all hover:bg-onead-primary/90">
              {uploading ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="Upload" size={14} />}
              {uploading ? "Envoi…" : "Changer la photo"}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickPhoto} disabled={uploading} />
            </label>
            {form.avatarUrl ? (
              <button
                type="button"
                onClick={async () => { if (await confirm({ title: "Retirer la photo ?", message: "Votre photo sera retirée (définitif après enregistrement).", danger: true, confirmLabel: "Retirer" })) set("avatarUrl", ""); }}
                className="ml-2 inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-500 transition-colors hover:bg-gray-100 hover:text-onead-danger"
              >
                <Icon name="X" size={14} /> Retirer
              </button>
            ) : null}
          </div>
          ) : null}
        </div>
      </div>

      {/* Formulaire éditable */}
      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="pf-name" className="mb-1.5 block text-sm font-semibold text-gray-700">Nom</label>
            <input id="pf-name" type="text" value={form.displayName} onChange={(e) => set("displayName", e.target.value)} disabled={!editing} className={BOX} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="pf-fonction" className="mb-1.5 block text-sm font-semibold text-gray-700">Fonction</label>
            <input id="pf-fonction" type="text" value={form.fonction} onChange={(e) => set("fonction", e.target.value)} disabled={!editing} className={BOX} placeholder="Ex. Chargé·e de communication" />
          </div>

          <div>
            <label htmlFor="pf-fixe" className="mb-1.5 block text-sm font-semibold text-gray-700">Fixe</label>
            <input id="pf-fixe" type="tel" value={form.telFixe} onChange={(e) => set("telFixe", e.target.value)} disabled={!editing} className={BOX} />
          </div>

          <div>
            <label htmlFor="pf-mobile" className="mb-1.5 block text-sm font-semibold text-gray-700">Mobile</label>
            <input id="pf-mobile" type="tel" value={form.telMobile} onChange={(e) => set("telMobile", e.target.value)} disabled={!editing} className={BOX} />
          </div>

          <div>
            <label htmlFor="pf-email-pro" className="mb-1.5 block text-sm font-semibold text-gray-700">Email professionnel</label>
            <input id="pf-email-pro" type="email" value={profile.email ?? ""} readOnly disabled className={`${BOX} cursor-not-allowed bg-gray-50 text-gray-500`} />
            <p className="mt-1 text-[11px] text-gray-400">Lié à votre compte — non modifiable ici.</p>
          </div>

          <div>
            <label htmlFor="pf-email-perso" className="mb-1.5 block text-sm font-semibold text-gray-700">Email personnel</label>
            <input id="pf-email-perso" type="email" value={form.emailPerso} onChange={(e) => set("emailPerso", e.target.value)} disabled={!editing} className={BOX} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="pf-bio" className="mb-1.5 block text-sm font-semibold text-gray-700">Bio</label>
            <textarea id="pf-bio" rows={4} value={form.bio} onChange={(e) => set("bio", e.target.value)} disabled={!editing} className={BOX} placeholder="Quelques mots sur votre rôle…" />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          {editing ? (
            <>
              <Btn type="button" variant="ghost" onClick={cancel} disabled={saving || uploading}>Annuler</Btn>
              <Btn type="submit" icon="Save" disabled={saving || uploading}>{saving ? "Enregistrement…" : "Enregistrer"}</Btn>
            </>
          ) : (
            <Btn type="button" icon="Pencil" onClick={() => setEditing(true)}>Modifier</Btn>
          )}
        </div>
      </form>
    </div>
  );
}
