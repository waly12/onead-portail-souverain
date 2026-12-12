"use client";
import { useState } from "react";

// Vignette média : image entière sans recadrage, masquée si absente ou en erreur.
// `float` fait habiller l'image par le texte ; `size` contient les classes hauteur/largeur.
export default function MediaThumb({ src, float = true, size = "h-24 w-24", className = "" }) {
  const [ok, setOk] = useState(true);
  if (!src || !ok) return null;
  return (
    <div className={`${float ? "float-start me-4 mb-2 " : ""}${size} shrink-0 overflow-hidden rounded-xl bg-gray-50 ring-1 ring-onead-secondary/20 ${className}`}>
      <img src={src} alt="" loading="lazy" onError={() => setOk(false)} className="h-full w-full object-contain" />
    </div>
  );
}
