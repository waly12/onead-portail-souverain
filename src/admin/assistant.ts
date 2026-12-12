"use client";
// Rapport de l'assistant NEA (fonctions SQL réservées aux comptes de la régie).
import { supabase } from "@/lib/supabase/client";

export type QuestionSansReponse = { question: string; langue: string | null; total: number; dernier: string };
export type Sujet = { id: string; question: string | null; total: number; utiles: number; inutiles: number };
export type Rapport = {
  repondues: number;
  sans_reponse: number;
  utiles: number;
  inutiles: number;
  questions: QuestionSansReponse[];
  sujets: Sujet[];
};

const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function getRapport(jours: number): Promise<{ rapport?: Rapport; error?: string }> {
  if (!supabase) return { error: "Base de données non connectée." };
  const fin = new Date(Date.now() + 3 * 3_600_000); // jour courant à Djibouti
  const debut = new Date(fin.getTime() - (jours - 1) * 86_400_000);
  const { data, error } = await supabase.rpc("assistant_rapport", { debut: iso(debut), fin: iso(fin) });
  if (error) return { error: "Rapport indisponible pour le moment." };
  return { rapport: data as Rapport };
}

export async function marquerTraitee(question: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.rpc("assistant_question_traitee", { q: question });
  return !error;
}
