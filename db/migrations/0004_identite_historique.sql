-- 0004 — Histoire de l'ONEAD : récit narratif (i18n) sur le singleton identite.
-- Colonne jsonb {fr,ar,en} ; si elle est vide, la page À propos affiche le texte par défaut.
alter table public.identite add column if not exists historique jsonb;
