// Types partagés de l'admin du Portail (modèle 2 rôles + ownership, appliqué par la RLS).
export type Role = "admin" | "editor";

export type Session = {
  userId: string;
  role: Role;
  name: string;
  ts: number;
  mustChange?: boolean; // 1ʳᵉ connexion : doit remplacer le mot de passe temporaire avant d'accéder à l'admin.
  avatarUrl?: string | null; // photo de profil (fiche agent « Mon profil ») — affichée dans l'en-tête.
  isSuper?: boolean; // super-admin : seul niveau autorisé à gérer les comptes (module Agents).
};

// Ligne persistée. owner null : contenu système, géré par l'admin ; owner = userId : ligne créée
// par un éditeur, seul autorisé à la modifier avec l'admin.
export type Row = {
  id: string;
  owner: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  [k: string]: unknown;
};

export type Db = Record<string, Row[]>;
