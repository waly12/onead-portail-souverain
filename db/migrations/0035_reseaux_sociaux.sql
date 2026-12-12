-- 0035 — Réseaux sociaux administrables (Réglages, Identité ONEAD).
-- Une icône s'affiche dans le pied de page seulement si son lien est renseigné.
-- Idempotent : reprend les liens existants ; LinkedIn est à renseigner en régie.

alter table public.identite
  add column if not exists reseau_facebook text,
  add column if not exists reseau_x        text,
  add column if not exists reseau_youtube  text,
  add column if not exists reseau_linkedin text;

update public.identite
   set reseau_facebook = coalesce(nullif(btrim(reseau_facebook), ''), 'https://www.facebook.com/ONEAD.DJIBOUTI'),
       reseau_x        = coalesce(nullif(btrim(reseau_x), ''),        'https://twitter.com/ONEAD_Djibouti'),
       reseau_youtube  = coalesce(nullif(btrim(reseau_youtube), ''),  'https://www.youtube.com/@ONEADDjibouti')
 where id = 1;
