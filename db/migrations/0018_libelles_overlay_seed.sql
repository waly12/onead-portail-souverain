-- 0018 — « Libellés & titres » : clés page_text pour les titres de l'accueil et les libellés du menu.
-- Une valeur vide affiche la traduction par défaut. Fixe aussi les deux titres « À propos ».
-- Idempotent (unicité de `cle`).

insert into public.page_text (cle, libelle, groupe, valeur, ordre)
select v.cle, v.libelle, v.groupe, '{}'::jsonb, v.ordre
from (values
  -- Accueil
  ('home.hero.badge',           'Accueil — Badge (héros)',              'accueil',  1),
  ('home.hero.subtitle',        'Accueil — Sous-titre (héros)',         'accueil',  2),
  ('home.quickactions.heading', 'Accueil — Titre « Actions rapides »',  'accueil',  3),
  ('home.chiffres.title',       'Accueil — Titre « Chiffres clés »',    'accueil',  4),
  ('home.chiffres.subtitle',    'Accueil — Sous-titre « Chiffres »',    'accueil',  5),
  ('home.apropos.badge',        'Accueil — Badge « À propos »',         'accueil',  6),
  ('home.apropos.title',        'Accueil — Titre « À propos »',         'accueil',  7),
  ('home.services.title',       'Accueil — Titre « Services »',         'accueil',  8),
  ('home.services.subtitle',    'Accueil — Sous-titre « Services »',    'accueil',  9),
  ('home.bonsgestes.title',     'Accueil — Titre « Bons gestes »',      'accueil', 10),
  ('home.bonsgestes.subtitle',  'Accueil — Sous-titre « Bons gestes »', 'accueil', 11),
  ('home.actualites.title',     'Accueil — Titre « Actualités »',       'accueil', 12),
  ('home.actualites.subtitle',  'Accueil — Sous-titre « Actualités »',  'accueil', 13),
  ('home.contact.title',        'Accueil — Titre « Contact »',          'accueil', 14),
  ('home.contact.subtitle',     'Accueil — Sous-titre « Contact »',     'accueil', 15),
  ('home.cta.title',            'Accueil — Titre (bandeau final)',      'accueil', 16),
  ('home.cta.subtitle',         'Accueil — Sous-titre (bandeau final)', 'accueil', 17),
  -- Menu
  ('nav.groups.onead',       'Menu — Groupe « L''ONEAD »',          'menu', 50),
  ('nav.groups.services',    'Menu — Groupe « Services »',          'menu', 51),
  ('nav.groups.inforeseau',  'Menu — Groupe « Info-réseau »',       'menu', 52),
  ('nav.groups.aide',        'Menu — Groupe « Aide »',              'menu', 53),
  ('nav.items.apropos',      'Menu — « À propos »',                 'menu', 54),
  ('nav.items.projets',      'Menu — « Nos projets »',              'menu', 55),
  ('nav.items.gouvernance',  'Menu — « Gouvernance »',              'menu', 56),
  ('nav.items.marches',      'Menu — « Marchés publics »',          'menu', 57),
  ('nav.items.publications', 'Menu — « Publications »',             'menu', 58),
  ('nav.items.medias',       'Menu — « Médiathèque »',              'menu', 59),
  ('nav.items.services',     'Menu — « Nos services »',             'menu', 60),
  ('nav.items.coupures',     'Menu — « Coupures & interventions »', 'menu', 61),
  ('nav.items.actualites',   'Menu — « Actualités & alertes »',     'menu', 62),
  ('nav.items.faq',          'Menu — « FAQ »',                      'menu', 63),
  ('nav.items.contact',      'Menu — « Nous contacter »',           'menu', 64),
  ('nav.items.fuite',        'Menu — « Signaler une fuite »',       'menu', 65)
) as v(cle, libelle, groupe, ordre)
where not exists (select 1 from public.page_text pt where pt.cle = v.cle);

-- Titres « À propos » (réactivés s'ils étaient en corbeille).
update public.page_text
   set valeur = jsonb_build_object('fr', 'Nos missions principales', 'en', 'Our main missions', 'ar', 'مهامنا الرئيسية'),
       deleted_at = null
 where cle = 'about.missions.title';

update public.page_text
   set valeur = jsonb_build_object('fr', 'Vision 2040', 'en', 'Vision 2040', 'ar', 'رؤية 2040'),
       deleted_at = null
 where cle = 'about.values.title';
