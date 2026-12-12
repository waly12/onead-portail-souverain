-- 0022 — « Espace Client & raccourcis » administrable (Réglages), dans site_settings (id = 1) :
--   espace_client_libelle / espace_client_url : bouton « Espace Client »
--   raccourcis_titre : titre de la barre de raccourcis de l'accueil
--   raccourciN_libelle / raccourciN_url (N = 1..3) : les 3 raccourcis de l'accueil
-- Adresse vide → comportement par défaut. Seules les adresses https:// sont prises en compte.
-- Le titre de la barre est repris depuis « Libellés & titres » s'il y était personnalisé.
-- Idempotent.

alter table public.site_settings
  add column if not exists espace_client_libelle jsonb not null default '{}'::jsonb,
  add column if not exists espace_client_url     text,
  add column if not exists raccourcis_titre      jsonb not null default '{}'::jsonb,
  add column if not exists raccourci1_libelle    jsonb not null default '{}'::jsonb,
  add column if not exists raccourci1_url        text,
  add column if not exists raccourci2_libelle    jsonb not null default '{}'::jsonb,
  add column if not exists raccourci2_url        text,
  add column if not exists raccourci3_libelle    jsonb not null default '{}'::jsonb,
  add column if not exists raccourci3_url        text;

update public.site_settings s
   set espace_client_libelle = case when s.espace_client_libelle = '{}'::jsonb
         then jsonb_build_object('fr', 'Espace Client', 'en', 'Client Area', 'ar', 'فضاء العميل') else s.espace_client_libelle end,
       raccourcis_titre = case when s.raccourcis_titre = '{}'::jsonb
         then jsonb_build_object('fr', 'Je souhaite...', 'en', 'I want to...', 'ar', 'أرغب في...')
              || coalesce((select jsonb_object_agg(e.key, e.value)
                             from public.page_text pt, jsonb_each_text(pt.valeur) e
                            where pt.cle = 'home.quickactions.heading' and pt.deleted_at is null
                              and btrim(e.value) <> ''), '{}'::jsonb)
         else s.raccourcis_titre end,
       raccourci1_libelle = case when s.raccourci1_libelle = '{}'::jsonb
         then jsonb_build_object('fr', 'Ouvrir un abonnement', 'en', 'Open an account', 'ar', 'فتح اشتراك جديد') else s.raccourci1_libelle end,
       raccourci2_libelle = case when s.raccourci2_libelle = '{}'::jsonb
         then jsonb_build_object('fr', 'Signaler une fuite', 'en', 'Report a leak', 'ar', 'الإبلاغ عن تسرّب') else s.raccourci2_libelle end,
       raccourci3_libelle = case when s.raccourci3_libelle = '{}'::jsonb
         then jsonb_build_object('fr', 'Suivre une demande', 'en', 'Track a request', 'ar', 'متابعة طلب') else s.raccourci3_libelle end
 where s.id = 1;

-- Le titre de la barre se règle dans « Espace Client & raccourcis ».
delete from public.page_text where cle = 'home.quickactions.heading';
