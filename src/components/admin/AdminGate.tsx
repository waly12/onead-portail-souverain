"use client";
import { useEffect, useState } from "react";
import { getSession, logout } from "@/admin/auth";
import type { Session } from "@/admin/types";
import AdminLogin from "./AdminLogin";
import AdminApp from "./AdminApp";
import ChangePasswordModal from "./ChangePasswordModal";

// Verrou de session : rien tant que la session n'est pas lue (évite le flash),
// puis écran de connexion ou application.
export default function AdminGate() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    getSession().then((s) => { setSession(s); setReady(true); });
  }, []);

  const signOut = () => { logout(); setSession(null); };

  if (!ready) return <div className="min-h-screen bg-onead-dark" />;
  if (!session) return <AdminLogin onLogin={setSession} />;
  // 1ʳᵉ connexion : changement de mot de passe imposé avant tout accès à l'admin.
  if (session.mustChange) {
    return (
      <div className="min-h-screen bg-onead-dark">
        <ChangePasswordModal forced onLogout={signOut} onClose={() => getSession().then(setSession)} />
      </div>
    );
  }
  return <AdminApp session={session} onLogout={signOut} />;
}
