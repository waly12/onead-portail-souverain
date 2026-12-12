"use client";
// Point d'entrée unique des uploads (uploadMedia) : changer de stockage ne touche que ce fichier.
// Supabase Storage, bucket public « media » : écriture authentifiée (RLS), lecture publique.
import { supabase } from "@/lib/supabase/client";

const MAX_BYTES = 10 * 1024 * 1024; // 10 Mo
const OK_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml", "application/pdf"];

// Validation côté client (2ᵉ barrière ; le bucket borne déjà type & taille côté serveur).
export function validateFile(file: File): string | null {
  if (!OK_TYPES.includes(file.type)) return "Type non accepté — images (PNG, JPG, WebP, GIF, SVG) ou PDF uniquement.";
  if (file.size > MAX_BYTES) return `Fichier trop lourd (${(file.size / 1048576).toFixed(1)} Mo — maximum 10 Mo).`;
  return null;
}

// Nom de fichier sûr : accents retirés (NFD), seuls [a-z0-9] conservés, le reste remplacé par un tiret.
const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);

export async function uploadMedia(file: File, folder = "divers"): Promise<{ url?: string; error?: string }> {
  const bad = validateFile(file);
  if (bad) return { error: bad };
  if (!supabase) return { error: "Service indisponible (base non branchée)." };
  const ext = (file.name.split(".").pop() || "bin").toLowerCase();
  const base = slug(file.name.replace(/\.[^.]+$/, "")) || "fichier";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${base}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
  if (error) return { error: error.message };
  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return { url: data.publicUrl };
}
