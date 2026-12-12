-- 0003 — Mot du Directeur Général : champ texte long (i18n) sur le singleton direction_generale.
-- Colonne jsonb {fr,ar,en} ; si elle est vide, la section publique est masquée.
alter table public.direction_generale add column if not exists message jsonb;
