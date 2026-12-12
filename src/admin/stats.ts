"use client";
// Statistiques de visite agrégées (fonction SQL réservée aux comptes de la régie).
import { supabase } from "@/lib/supabase/client";

export type Part = { libelle: string | null; total: number };
export type Jour = { jour: string; visiteurs: number; pages_vues: number };
export type Stats = {
  visiteurs: number;
  pages_vues: number;
  par_jour: Jour[];
  pages: Part[];
  langues: Part[];
  appareils: Part[];
  origines: Part[];
};

const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function getStats(jours: number): Promise<{ stats?: Stats; error?: string }> {
  if (!supabase) return { error: "Base de données non connectée." };
  const fin = new Date(Date.now() + 3 * 3_600_000); // jour courant à Djibouti
  const debut = new Date(fin.getTime() - (jours - 1) * 86_400_000);
  const { data, error } = await supabase.rpc("statistiques_visites", { debut: iso(debut), fin: iso(fin) });
  if (error) return { error: "Statistiques indisponibles pour le moment." };
  return { stats: data as Stats };
}
