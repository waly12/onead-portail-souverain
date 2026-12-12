-- 0019 — Texte de présentation affiché sur la page d'accueil (bloc « À propos »).
-- Même type que identite.historique (jsonb FR/EN/AR) ; si vide, le texte par défaut est affiché.
alter table public.identite add column if not exists presentation jsonb;
