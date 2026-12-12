"use client";
import { createContext, useContext } from "react";

// config = { cta: { label, url }, raccourcis: { titre, items: [{ label, url }] } } ; url https validée ou null.
const EspaceClientCtx = createContext({});

export function EspaceClientProvider({ children, config = {} }) {
  return <EspaceClientCtx.Provider value={config}>{children}</EspaceClientCtx.Provider>;
}

export function useEspaceClient() {
  return useContext(EspaceClientCtx) || {};
}

export function ClientAreaLabel({ fallback }) {
  return useEspaceClient().cta?.label || fallback;
}

// Lien externe vers l'espace client (onead.app). Sans adresse en régie, rien n'est affiché.
export default function EspaceClientCta({ className = "", style, children, onClick, url }) {
  const config = useEspaceClient();
  const href = url === undefined ? config.cta?.url : url;
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} style={style} onClick={() => onClick?.()}>
      {children}
    </a>
  );
}
