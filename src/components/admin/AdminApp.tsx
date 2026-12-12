"use client";
import { useCallback, useRef, useState } from "react";
import type { Session } from "@/admin/types";
import { byKey } from "@/admin/registry";
import { useIdleTimeout } from "@/admin/useIdleTimeout";
import AdminShell from "./AdminShell";
import AdminDashboard from "./AdminDashboard";
import AdminList from "./AdminList";
import AdminForm from "./AdminForm";
import AdminProfile from "./AdminProfile";
import AdminAgents from "./AdminAgents";
import AdminGuide from "./AdminGuide";
import AdminStats from "./AdminStats";
import AdminAssistant from "./AdminAssistant";
import { ToastHost, ConfirmModal, type Toast, type ToastKind } from "./ui";

type View = { name: "dashboard" } | { name: "list"; key: string } | { name: "form"; key: string; id?: string; preset?: string } | { name: "profil" } | { name: "agents" } | { name: "guide" } | { name: "stats" } | { name: "nea" };
type ConfirmOpts = { title: string; message?: string; danger?: boolean; confirmLabel?: string };

export default function AdminApp({ session, onLogout }: { session: Session; onLogout: () => void }) {
  useIdleTimeout(onLogout, 30); // déconnexion auto après 30 min d'inactivité
  const [view, setView] = useState<View>({ name: "dashboard" });
  const [rev, setRev] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<(ConfirmOpts & { open: boolean }) | null>(null);
  const confirmResolver = useRef<((v: boolean) => void) | null>(null);
  const toastId = useRef(0);

  const bump = useCallback(() => setRev((r) => r + 1), []);

  const toast = useCallback((msg: string, kind: ToastKind = "success") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, kind, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => {
    confirmResolver.current = resolve;
    setConfirmState({ ...o, open: true });
  }), []);
  const closeConfirm = (v: boolean) => { confirmResolver.current?.(v); confirmResolver.current = null; setConfirmState(null); };

  const navigate = (key: string) => {
    if (key === "dashboard") return setView({ name: "dashboard" });
    if (key === "profil") return setView({ name: "profil" });
    if (key === "agents") return setView({ name: "agents" });
    if (key === "guide") return setView({ name: "guide" });
    if (key === "stats") return setView({ name: "stats" });
    if (key === "nea") return setView({ name: "nea" });
    const def = byKey(key);
    if (def?.singleton) return setView({ name: "form", key });
    setView({ name: "list", key });
  };

  const activeKey = view.name === "dashboard" ? "dashboard" : view.name === "profil" ? "profil" : view.name === "agents" ? "agents" : view.name === "guide" ? "guide" : view.name === "stats" ? "stats" : view.name === "nea" ? "nea" : view.key;
  const def = view.name === "list" || view.name === "form" ? byKey(view.key) : undefined;

  return (
    <>
      <AdminShell session={session} activeKey={activeKey} onNavigate={navigate} onLogout={onLogout}>
        {view.name === "dashboard" && (
          <AdminDashboard session={session} rev={rev} onOpen={navigate} onNew={(k, preset) => setView({ name: "form", key: k, preset })} />
        )}
        {view.name === "list" && def && (
          <AdminList
            session={session} def={def} rev={rev}
            onNew={() => setView({ name: "form", key: def.key })}
            onEdit={(id) => setView({ name: "form", key: def.key, id })}
            toast={toast} confirm={confirm} bump={bump}
          />
        )}
        {view.name === "form" && def && (
          <AdminForm
            session={session} def={def} id={view.id} preset={view.preset}
            onDone={(saved) => { if (saved) bump(); setView(def.singleton ? { name: "dashboard" } : { name: "list", key: def.key }); }}
            toast={toast} confirm={confirm}
          />
        )}
        {view.name === "profil" && (
          <AdminProfile session={session} toast={toast} confirm={confirm} onSaved={() => bump()} />
        )}
        {view.name === "agents" && (
          <AdminAgents session={session} toast={toast} confirm={confirm} />
        )}
        {view.name === "guide" && (
          <AdminGuide session={session} />
        )}
        {view.name === "stats" && <AdminStats />}
        {view.name === "nea" && (
          <AdminAssistant
            toast={toast}
            onNouvelle={(q, langue) => setView({ name: "form", key: "assistantReponses", preset: `question:${langue}:${q}` })}
            onOuvrir={(id) => setView({ name: "form", key: "assistantReponses", id })}
          />
        )}
      </AdminShell>

      <ToastHost toasts={toasts} onClose={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
      <ConfirmModal
        open={!!confirmState?.open}
        title={confirmState?.title || ""}
        message={confirmState?.message}
        danger={confirmState?.danger}
        confirmLabel={confirmState?.confirmLabel}
        onConfirm={() => closeConfirm(true)}
        onCancel={() => closeConfirm(false)}
      />
    </>
  );
}
