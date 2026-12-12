"use client";
import { supabase } from "@/lib/supabase/client";

// Appelle /api/translate (route serveur, DeepL) avec le jeton Supabase.
// Renvoie { ar, en } ; lève une erreur si la traduction échoue.
export async function translate(fr: string): Promise<{ ar: string; en: string }> {
  const token = supabase ? (await supabase.auth.getSession()).data.session?.access_token : undefined;
  const res = await fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ text: fr }),
  });
  if (!res.ok) throw new Error("translate_failed");
  return res.json();
}
