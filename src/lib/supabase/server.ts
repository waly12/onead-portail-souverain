import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Client Supabase de lecture côté serveur (clé publique + RLS, sans session).
// Null si non configuré : la couche contenu utilise alors le repli statique.
// SUPABASE_INTERNAL_URL (optionnelle) : URL réseau interne de la passerelle (ex. http://kong:8000),
// prioritaire sur l'URL publique côté serveur.
const url = process.env.SUPABASE_INTERNAL_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseServer: SupabaseClient | null =
  url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
