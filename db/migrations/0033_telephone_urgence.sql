-- 0033 — Téléphone d'urgence administrable (Réglages, Identité ONEAD).
-- Affiché dans les encarts « Une coupure imprévue ? » de l'onglet et de la page Info-Réseau.
-- Idempotent.

alter table public.identite add column if not exists telephone_urgence text;

update public.identite
   set telephone_urgence = '21 35 31 07'
 where id = 1 and coalesce(telephone_urgence, '') = '';
