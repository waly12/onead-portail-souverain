-- 0009 — Suppression de la rubrique « Tarifs / grille tarifaire ».
-- Aucune autre table ne référence ces deux tables : le DROP CASCADE ne retire que leurs
-- policies, triggers et droits. Idempotent.

begin;

drop table if exists public.tarif cascade;
drop table if exists public.frais_tarifaires cascade;

commit;

-- Vérification : les requêtes suivantes doivent renvoyer NULL.
-- select to_regclass('public.tarif');            -- attendu: NULL
-- select to_regclass('public.frais_tarifaires'); -- attendu: NULL
