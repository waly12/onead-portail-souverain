"use client";
import { useState } from "react";

// Portrait rond du Directeur Général ; sans photo, ses initiales.
export default function DgAvatar({ nom = "", photo = "", size = "w-12 h-12", className = "" }) {
  const [ok, setOk] = useState(true);
  const initiales = nom.split(" ").filter(Boolean).map((n) => n[0]).slice(0, 2).join("");
  return (
    <div className={`${size} shrink-0 overflow-hidden rounded-full bg-onead-secondary/10 flex items-center justify-center text-onead-secondary font-black ring-1 ring-onead-secondary/20 ${className}`}>
      {photo && ok ? (
        <img src={photo} alt={nom} loading="lazy" onError={() => setOk(false)} className="h-full w-full object-cover object-[50%_20%]" />
      ) : (
        initiales
      )}
    </div>
  );
}
