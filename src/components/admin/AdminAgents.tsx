"use client";
// Module « Agents » : comptes de la régie et fiches profil (rôle, coordonnées, photo).
// Les opérations sensibles (auth.admin, écriture des profils) passent par /api/admin/agents,
// qui utilise la clé service côté serveur ; ce composant n'utilise que le jeton de session.
import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@/admin/types";
import { listAgents, createAgent, updateAgent, deleteAgent, setAgentActive, type Agent } from "@/admin/agents";
import { uploadMedia, validateFile } from "@/admin/upload";
import { Icon } from "./icons";
import { Btn, IconBtn, RoleBadge, Spinner, EmptyState } from "./ui";

const BOX =
  "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20";

type ToastFn = (msg: string, kind?: "success" | "error" | "info") => void;
type ConfirmFn = (o: { title: string; message?: string; danger?: boolean; confirmLabel?: string }) => Promise<boolean>;

// Initiales de repli (max 2 lettres) à partir du nom, sinon de l'e-mail.
function initialsOf(name: string | null, email: string | null): string {
  const src = (name || "").trim() || (email || "").trim();
  if (!src) return "?";
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : src.slice(0, 2);
  return letters.toUpperCase();
}

// Puce de statut du compte : vert « Actif » (e-mail confirmé & non banni) / rouge « Inactif ».
function StatusDot({ active }: { active: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-red-500"}`} aria-hidden="true" />
      {active ? "Actif" : "Inactif"}
    </span>
  );
}

type FormState = {
  email: string;
  role: "admin" | "editor";
  displayName: string;
  fonction: string;
  telFixe: string;
  telMobile: string;
  emailPerso: string;
  bio: string;
  avatarUrl: string;
};

const EMPTY_FORM: FormState = {
  email: "",
  role: "editor",
  displayName: "",
  fonction: "",
  telFixe: "",
  telMobile: "",
  emailPerso: "",
  bio: "",
  avatarUrl: "",
};

const toForm = (a: Agent): FormState => ({
  email: a.email ?? "",
  role: a.role,
  displayName: a.displayName ?? "",
  fonction: a.fonction ?? "",
  telFixe: a.telFixe ?? "",
  telMobile: a.telMobile ?? "",
  emailPerso: a.emailPerso ?? "",
  bio: a.bio ?? "",
  avatarUrl: a.avatarUrl ?? "",
});

// Mot de passe temporaire, affiché une seule fois après la création.
function TempPasswordPanel({ email, password, onClose }: { email: string; password: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* presse-papiers indisponible : copie manuelle */
    }
  }
  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center bg-onead-dark/60 p-4 backdrop-blur-sm admin-fade" onClick={onClose}>
      <div className="admin-pop w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-onead-success/10 text-onead-success">
          <Icon name="Check" size={26} />
        </div>
        <h3 className="text-center text-lg font-black text-onead-primary">Agent créé</h3>
        <p className="mt-1.5 text-center text-sm text-gray-500">
          Communiquez ce mot de passe temporaire à <span className="font-semibold text-gray-700">{email}</span>.
          Il devra le changer à sa 1<sup>re</sup> connexion.
        </p>
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-3">
          <code className="flex-1 select-all break-all px-1 font-mono text-sm font-bold text-onead-primary">{password}</code>
          <button
            type="button"
            onClick={copy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-onead-primary px-3 py-2 text-xs font-bold text-white transition-all hover:bg-onead-primary/90"
          >
            <Icon name={copied ? "Check" : "FileText"} size={14} /> {copied ? "Copié" : "Copier"}
          </button>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-amber-600">
          <Icon name="AlertTriangle" size={12} /> Ce mot de passe ne sera plus affiché après fermeture.
        </p>
        <div className="mt-5">
          <Btn full onClick={onClose}>J&apos;ai noté</Btn>
        </div>
      </div>
    </div>
  );
}

export default function AdminAgents({ session, toast, confirm }: { session: Session; toast: ToastFn; confirm: ConfirmFn }) {
  // Super-admin = gère les comptes (CRUD + activation). Admin simple = consultation seule.
  const canManage = session.isSuper === true;
  const [agents, setAgents] = useState<Agent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"list" | "form">("list");
  const [editing, setEditing] = useState<Agent | null>(null); // null = création
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [tempPw, setTempPw] = useState<{ email: string; password: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const apply = useCallback((r: Awaited<ReturnType<typeof listAgents>>) => {
    if (r.error) {
      setError(r.error);
      setAgents([]);
      return;
    }
    setAgents(r.agents ?? []);
  }, []);

  const load = useCallback(async () => {
    setAgents(null);
    setError(null);
    apply(await listAgents());
  }, [apply]);

  useEffect(() => {
    let active = true;
    listAgents().then((r) => { if (active) apply(r); });
    return () => { active = false; };
  }, [apply]);

  const set = (k: keyof FormState, v: string) => setForm((f) => ({ ...f, [k]: v }));

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setMode("form");
  }
  function openEdit(a: Agent) {
    setEditing(a);
    setForm(toForm(a));
    setMode("form");
  }
  function backToList() {
    setMode("list");
    setEditing(null);
  }

  async function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const bad = validateFile(file);
    if (bad) {
      toast(bad, "error");
      return;
    }
    setUploading(true);
    const r = await uploadMedia(file, "avatars");
    setUploading(false);
    if (r.error || !r.url) {
      toast(r.error || "Échec de l'envoi.", "error");
      return;
    }
    set("avatarUrl", r.url);
    toast("Photo prête — enregistrez pour confirmer.", "info");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canManage) return; // admin simple : fiche en lecture seule
    if (saving || uploading) return;

    if (!editing) {
      // Création
      const email = form.email.trim().toLowerCase();
      if (!email) {
        toast("L'e-mail professionnel est requis.", "error");
        return;
      }
      setSaving(true);
      const r = await createAgent({
        email,
        role: form.role,
        displayName: form.displayName.trim(),
        fonction: form.fonction.trim(),
        telFixe: form.telFixe.trim(),
        telMobile: form.telMobile.trim(),
        emailPerso: form.emailPerso.trim(),
        bio: form.bio.trim(),
        avatarUrl: form.avatarUrl,
      });
      setSaving(false);
      if (r.error) {
        toast(r.error, "error");
        return;
      }
      if (r.tempPassword) setTempPw({ email, password: r.tempPassword });
      toast("Agent créé.", "success");
      backToList();
      load();
      return;
    }

    // Édition
    setSaving(true);
    const r = await updateAgent({
      userId: editing.userId,
      role: form.role,
      displayName: form.displayName.trim(),
      fonction: form.fonction.trim(),
      telFixe: form.telFixe.trim(),
      telMobile: form.telMobile.trim(),
      emailPerso: form.emailPerso.trim(),
      bio: form.bio.trim(),
      avatarUrl: form.avatarUrl,
    });
    setSaving(false);
    if (r.error) {
      toast(r.error, "error");
      return;
    }
    toast("Agent mis à jour.", "success");
    backToList();
    load();
  }

  async function onDelete(a: Agent) {
    if (a.userId === session.userId) {
      toast("Vous ne pouvez pas supprimer votre propre compte.", "error");
      return;
    }
    const ok = await confirm({
      title: `Supprimer ${a.displayName || a.email || "cet agent"} ?`,
      message: "Le compte et sa fiche profil seront définitivement supprimés. Cette action est irréversible.",
      danger: true,
      confirmLabel: "Supprimer",
    });
    if (!ok) return;
    const r = await deleteAgent(a.userId);
    if (r.error) {
      toast(r.error, "error");
      return;
    }
    toast("Agent supprimé.", "success");
    load();
  }

  // Active / désactive un compte (super-admin), sauf le sien.
  async function toggleActive(a: Agent) {
    if (a.userId === session.userId) {
      toast("Vous ne pouvez pas désactiver votre propre compte.", "error");
      return;
    }
    if (a.active) {
      const ok = await confirm({
        title: `Désactiver ${a.displayName || a.email || "cet agent"} ?`,
        message: "Le compte ne pourra plus se connecter tant qu'il n'est pas réactivé.",
        danger: true,
        confirmLabel: "Désactiver",
      });
      if (!ok) return;
    }
    const r = await setAgentActive(a.userId, !a.active);
    if (r.error) {
      toast(r.error, "error");
      return;
    }
    toast(a.active ? "Compte désactivé." : "Compte réactivé.", "success");
    load();
  }

  // Vue formulaire (création / édition / consultation)
  if (mode === "form") {
    const readOnly = !canManage; // admin simple : consultation seule
    const displayName = form.displayName.trim() || form.email.trim() || "Nouvel agent";
    const inputCls = readOnly ? `${BOX} cursor-not-allowed bg-gray-50 text-gray-500` : BOX;
    return (
      <div className="admin-rise space-y-6 pb-16">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={backToList}
            aria-label="Retour à la liste"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-gray-500 shadow-sm ring-1 ring-gray-200 hover:text-onead-primary"
          >
            <Icon name="ArrowLeft" size={18} />
          </button>
          <div>
            <h1 className="text-xl font-black tracking-tight text-onead-primary">{readOnly ? "Profil de l'agent" : editing ? "Modifier l'agent" : "Nouvel agent"}</h1>
            <p className="text-xs text-gray-500">{readOnly ? "Fiche agent — consultation (lecture seule)." : editing ? "Compte + fiche profil de la régie." : "Un mot de passe temporaire sera généré à la création."}</p>
          </div>
        </div>

        {readOnly ? (
          <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-700">
            <Icon name="Lock" size={14} /> Lecture seule
          </div>
        ) : null}

        {/* En-tête : avatar + identité */}
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-gray-200 bg-white p-6 sm:flex-row sm:items-center sm:gap-6">
          <div className="shrink-0">
            {form.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.avatarUrl} alt={`Photo de ${displayName}`} className="h-24 w-24 rounded-full border border-gray-200 object-cover" />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-onead-primary/10 text-2xl font-black text-onead-primary" aria-hidden="true">
                {initialsOf(form.displayName, form.email)}
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-center sm:items-start sm:text-left">
            <p className="truncate text-lg font-black text-onead-primary">{displayName}</p>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <RoleBadge role={form.role} isSuper={editing?.isSuper} />
              {editing ? <StatusDot active={editing.active} /> : null}
            </div>
            {!readOnly ? (
              <div className="mt-1">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-onead-primary px-3 py-2 text-xs font-bold text-white transition-all hover:bg-onead-primary/90">
                  {uploading ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="Upload" size={14} />}
                  {uploading ? "Envoi…" : "Changer la photo"}
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickPhoto} disabled={uploading} />
                </label>
                {form.avatarUrl ? (
                  <button
                    type="button"
                    onClick={async () => { if (await confirm({ title: "Retirer la photo ?", message: "La photo sera retirée (définitif après enregistrement).", danger: true, confirmLabel: "Retirer" })) set("avatarUrl", ""); }}
                    className="ml-2 inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-gray-500 transition-colors hover:bg-gray-100 hover:text-onead-danger"
                  >
                    <Icon name="X" size={14} /> Retirer
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {/* Champs */}
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ag-email" className="mb-1.5 block text-sm font-semibold text-gray-700">
                Email professionnel {!editing && !readOnly ? <span className="text-onead-danger">*</span> : null}
              </label>
              <input
                id="ag-email"
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                readOnly={!!editing || readOnly}
                disabled={!!editing || readOnly}
                required={!editing && !readOnly}
                className={!!editing || readOnly ? `${BOX} cursor-not-allowed bg-gray-50 text-gray-500` : BOX}
                placeholder="prenom.nom@onead.dj"
              />
              <p className="mt-1 text-[11px] text-gray-400">{editing ? "Lié au compte — non modifiable ici." : "Servira d'identifiant de connexion."}</p>
            </div>

            <div>
              <label htmlFor="ag-role" className="mb-1.5 block text-sm font-semibold text-gray-700">Rôle</label>
              {readOnly ? (
                <div className="pt-1"><RoleBadge role={form.role} isSuper={editing?.isSuper} /></div>
              ) : (
                <>
                  <select id="ag-role" value={form.role} onChange={(e) => set("role", e.target.value)} className={BOX}>
                    <option value="editor">Éditeur</option>
                    <option value="admin">Administrateur</option>
                  </select>
                  <p className="mt-1 text-[11px] text-gray-400">Administrateur : gère tout le contenu. La gestion des comptes reste réservée au super-admin.</p>
                </>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ag-name" className="mb-1.5 block text-sm font-semibold text-gray-700">Nom affiché</label>
              <input id="ag-name" type="text" value={form.displayName} onChange={(e) => set("displayName", e.target.value)} readOnly={readOnly} disabled={readOnly} className={inputCls} placeholder="Prénom Nom" />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ag-fonction" className="mb-1.5 block text-sm font-semibold text-gray-700">Fonction</label>
              <input id="ag-fonction" type="text" value={form.fonction} onChange={(e) => set("fonction", e.target.value)} readOnly={readOnly} disabled={readOnly} className={inputCls} placeholder="Ex. Chargé·e de communication" />
            </div>

            <div>
              <label htmlFor="ag-fixe" className="mb-1.5 block text-sm font-semibold text-gray-700">Téléphone fixe</label>
              <input id="ag-fixe" type="tel" value={form.telFixe} onChange={(e) => set("telFixe", e.target.value)} readOnly={readOnly} disabled={readOnly} className={inputCls} />
            </div>

            <div>
              <label htmlFor="ag-mobile" className="mb-1.5 block text-sm font-semibold text-gray-700">Téléphone mobile</label>
              <input id="ag-mobile" type="tel" value={form.telMobile} onChange={(e) => set("telMobile", e.target.value)} readOnly={readOnly} disabled={readOnly} className={inputCls} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ag-email-perso" className="mb-1.5 block text-sm font-semibold text-gray-700">Email personnel</label>
              <input id="ag-email-perso" type="email" value={form.emailPerso} onChange={(e) => set("emailPerso", e.target.value)} readOnly={readOnly} disabled={readOnly} className={inputCls} />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ag-bio" className="mb-1.5 block text-sm font-semibold text-gray-700">Bio</label>
              <textarea id="ag-bio" rows={4} value={form.bio} onChange={(e) => set("bio", e.target.value)} readOnly={readOnly} disabled={readOnly} className={inputCls} placeholder="Quelques mots sur son rôle…" />
            </div>

            {readOnly ? (
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Mot de passe</label>
                <input type="text" value="••••••••" readOnly disabled className={`${BOX} cursor-not-allowed bg-gray-50 tracking-widest text-gray-400`} />
                <p className="mt-1 text-[11px] text-gray-400">Masqué — la réinitialisation d'accès est réservée au super-administrateur.</p>
              </div>
            ) : null}
          </div>

          <div className="flex justify-end gap-3">
            {readOnly ? (
              <Btn variant="ghost" icon="ArrowLeft" onClick={backToList}>Retour</Btn>
            ) : (
              <>
                <Btn variant="ghost" onClick={backToList}>Annuler</Btn>
                <Btn type="submit" icon="Save" disabled={saving || uploading}>{saving ? "Enregistrement…" : editing ? "Enregistrer" : "Créer l'agent"}</Btn>
              </>
            )}
          </div>
        </form>
      </div>
    );
  }

  // Vue liste
  return (
    <div className="admin-rise space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black tracking-tight text-onead-primary">Agents</h1>
          <p className="text-xs text-gray-500">{canManage ? "Comptes et fiches des utilisateurs de la régie." : "Membres de la régie"}</p>
        </div>
        {canManage ? <Btn icon="Plus" onClick={openCreate}>Nouvel agent</Btn> : null}
      </div>

      {error ? (
        <div className="flex items-center gap-2 rounded-2xl bg-onead-danger/10 px-4 py-3 text-sm font-semibold text-onead-danger">
          <Icon name="AlertTriangle" size={16} /> {error}
        </div>
      ) : null}

      {agents === null ? (
        <div className="flex justify-center py-24"><Spinner /></div>
      ) : agents.length === 0 && !error ? (
        <EmptyState icon="UserCog" title="Aucun agent" hint={canManage ? "Créez le premier compte de la régie." : undefined} action={canManage ? <Btn icon="Plus" onClick={openCreate}>Nouvel agent</Btn> : undefined} />
      ) : (
        <div className="space-y-2.5">
          {agents.map((a) => {
            const isSelf = a.userId === session.userId;
            return (
              <div key={a.userId} className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 sm:gap-4 sm:p-4">
                {a.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.avatarUrl} alt="" className="h-12 w-12 shrink-0 rounded-full border border-gray-200 object-cover" />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-onead-primary/10 text-sm font-black text-onead-primary" aria-hidden="true">
                    {initialsOf(a.displayName, a.email)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-bold text-onead-primary">{a.displayName || a.email || "Agent"}</p>
                    <RoleBadge role={a.role} isSuper={a.isSuper} />
                    <StatusDot active={a.active} />
                    {isSelf ? <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold uppercase text-gray-400">Vous</span> : null}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-gray-500">
                    {a.fonction ? <span className="font-semibold text-gray-600">{a.fonction}</span> : null}
                    {a.fonction && a.email ? " · " : null}
                    {a.email}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {canManage ? (
                    <>
                      {!isSelf ? (
                        a.active ? (
                          <Btn size="sm" variant="ghost" onClick={() => toggleActive(a)}>Désactiver</Btn>
                        ) : (
                          <Btn size="sm" variant="success" icon="Check" onClick={() => toggleActive(a)}>Activer</Btn>
                        )
                      ) : null}
                      <IconBtn icon="Pencil" label="Modifier" onClick={() => openEdit(a)} />
                      <IconBtn icon="Trash2" label={isSelf ? "Suppression impossible (vous)" : "Supprimer"} variant="danger" onClick={() => onDelete(a)} />
                    </>
                  ) : (
                    <IconBtn icon="Eye" label="Consulter la fiche" onClick={() => openEdit(a)} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tempPw ? <TempPasswordPanel email={tempPw.email} password={tempPw.password} onClose={() => setTempPw(null)} /> : null}
    </div>
  );
}
