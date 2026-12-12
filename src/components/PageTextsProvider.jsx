"use client";
import { createContext, useContext } from "react";

// Libellés surchargeables { cle → texte } chargés par le layout (getPageTexts).
// tx(cle, repli) renvoie la valeur CMS si non vide, sinon le repli i18n (base injoignable comprise).
const Ctx = createContext({});

export function PageTextsProvider({ value = {}, children }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTx() {
  const map = useContext(Ctx);
  return (key, fallback) => {
    const v = map && map[key];
    return v != null && String(v).trim() !== "" ? v : fallback;
  };
}
