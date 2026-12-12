-- 0014 — Contact « Marchés publics » administrable, dans site_settings (« Réglages du site ») :
--   - marches_email       : adresse de contact affichée dans « Ressources officielles »
--   - marches_portail_url : lien « Portail national des marchés publics »
--   - marches_avis_url    : lien « Avis d'appel d'offres »
-- Le site applique une valeur par défaut si un champ est vide. Ajouts uniquement, idempotent.

alter table public.site_settings add column if not exists marches_email text;
alter table public.site_settings add column if not exists marches_portail_url text;
alter table public.site_settings add column if not exists marches_avis_url text;

-- Pré-remplit l'email de contact s'il n'est pas déjà renseigné.
insert into public.site_settings (id) values (1) on conflict (id) do nothing;
update public.site_settings
   set marches_email = coalesce(nullif(marches_email, ''), 'achat@onead.dj')
 where id = 1;
