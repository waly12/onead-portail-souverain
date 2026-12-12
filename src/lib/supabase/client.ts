"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Client navigateur Supabase (clé publique ; la RLS protège les données).
// Null si non configuré : l'admin utilise alors le stockage localStorage.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }) : null;

export const hasSupabase = !!supabase;

// Exposés pour créer un client jetable (ex. vérifier un mot de passe) sans toucher à la
// session principale, qui sinon redescendrait en AAL1 et bloquerait les mises à jour sous MFA.
export const supabaseUrl = url;
export const supabaseAnonKey = key;
