-- 0016 — Titres « À propos » : mise en corbeille des surcharges page_text « about.missions.title »
-- et « about.values.title », pour afficher « Nos missions principales » et « Vision 2040 ».
-- Réversible (deleted_at = null).

update public.page_text
   set deleted_at = now()
 where cle in ('about.missions.title', 'about.values.title')
   and deleted_at is null;
