-- 0034 — Page Actualités & alertes : affichage piloté en régie, masqué par défaut.
--   meteo_ressource   : bandeau « Météo de la Ressource », en attendant sa connexion au service de suivi.
--   recherche_travaux : recherche « Y a-t-il des travaux dans ma rue ? » (onglet Info-Réseau).
-- Idempotent.

alter table public.site_settings
  add column if not exists meteo_ressource   boolean not null default false,
  add column if not exists recherche_travaux boolean not null default false;
