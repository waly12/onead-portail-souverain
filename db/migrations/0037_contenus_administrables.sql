-- 0037 — Contenus administrables : pied de page, horaires, organigramme, Marchés publics.
--   identite.pied_de_page : texte de présentation du pied de page (FR / EN / AR)
--   identite.horaires     : horaires d'ouverture, une ligne par créneau (page Contact)
--   direction.type        : « direction » ou « rattache » (service rattaché à la Direction Générale)
--   direction.services    : services d'une direction, un par ligne (organigramme de la page Gouvernance)
--   page_text « marches.* » : textes « Cadre » et « Comment participer » de la page Marchés publics
-- Aucune donnée saisie en régie n'est modifiée : seuls les champs vides sont pré-remplis avec le texte
-- par défaut du site, et les services rattachés ne sont ajoutés que s'ils n'existent pas.
-- Idempotent.

-- Identité
alter table public.identite
  add column if not exists pied_de_page jsonb not null default '{}'::jsonb,
  add column if not exists horaires     jsonb not null default '{}'::jsonb;

update public.identite
   set pied_de_page = jsonb_build_object('fr', 'Office National de l''Eau et de l''Assainissement de Djibouti. EPIC créé par la loi n°145/AN/06. Notre mission : la production, la distribution d''eau potable et l''assainissement pour tous les citoyens.', 'en', 'National Office for Water and Sanitation of Djibouti. A public establishment (EPIC) created by Law No. 145/AN/06. Our mission: the production and distribution of drinking water and sanitation for all citizens.', 'ar', 'المكتب الوطني للمياه والتطهير بجيبوتي. مؤسسة عمومية ذات طابع صناعي وتجاري أُنشئت بموجب القانون رقم 145/AN/06. مهمتنا: إنتاج وتوزيع مياه الشرب وخدمات التطهير لفائدة جميع المواطنين.')
 where id = 1 and pied_de_page = '{}'::jsonb;

update public.identite
   set horaires = jsonb_build_object('fr', 'Dim — Jeu : 7h30 — 14h30
Ven — Sam : Fermé', 'en', 'Sun — Thu: 7:30 a.m. — 2:30 p.m.
Fri — Sat: Closed', 'ar', 'الأحد — الخميس: 7:30 — 14:30
الجمعة — السبت: مغلق')
 where id = 1 and horaires = '{}'::jsonb;

-- Gouvernance : type et services des directions
alter table public.direction
  add column if not exists type     text  not null default 'direction',
  add column if not exists services jsonb not null default '{}'::jsonb;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'direction_type_check') then
    alter table public.direction add constraint direction_type_check check (type in ('direction', 'rattache'));
  end if;
end $$;

update public.direction
   set services = jsonb_build_object('fr', 'Service Production
Service Distribution
Services Généraux', 'en', 'Production Service
Distribution Service
General Services', 'ar', 'دائرة الإنتاج
دائرة التوزيع
الدوائر العامة')
 where sigle = 'DETE' and services = '{}'::jsonb;

update public.direction
   set services = jsonb_build_object('fr', 'Exploitation & maintenance des stations
Exploitation & maintenance des réseaux', 'en', 'Stations operation & maintenance
Networks operation & maintenance', 'ar', 'استغلال وصيانة المحطات
استغلال وصيانة الشبكات')
 where sigle = 'DETA' and services = '{}'::jsonb;

update public.direction
   set services = jsonb_build_object('fr', 'Études, contrôle & programmation
Bureau des projets', 'en', 'Studies, control & planning
Projects office', 'ar', 'الدراسات والمراقبة والبرمجة
مكتب المشاريع')
 where sigle = 'DEP' and services = '{}'::jsonb;

update public.direction
   set services = jsonb_build_object('fr', 'Service Commercial', 'en', 'Commercial Service', 'ar', 'الدائرة التجارية')
 where sigle = 'DC' and services = '{}'::jsonb;

update public.direction
   set services = jsonb_build_object('fr', 'Service Ressources Humaines', 'en', 'Human Resources Service', 'ar', 'دائرة الموارد البشرية')
 where sigle = 'DRH' and services = '{}'::jsonb;

update public.direction
   set services = jsonb_build_object('fr', 'Budget & finances
Comptabilité générale
Trésorerie clients
Comptabilité matière
Service Recouvrement', 'en', 'Budget & finance
General accounting
Customer treasury
Materials accounting
Collections Service', 'ar', 'الميزانية والمالية
المحاسبة العامة
خزينة الزبائن
محاسبة المواد
دائرة التحصيل')
 where sigle = 'AC' and services = '{}'::jsonb;

-- Services rattachés à la Direction Générale (ajoutés seulement s'ils n'existent pas déjà)
insert into public.direction (sigle, type, nom, role, ordre)
select v.sigle, 'rattache', v.nom, v.role, v.ordre
from (values
  ('SI', jsonb_build_object('fr', 'Service Informatique', 'en', 'IT Department', 'ar', 'مصلحة المعلوميات'), jsonb_build_object('fr', 'Systèmes d''information, digitalisation et applications métier', 'en', 'Information systems, digitalisation and business applications', 'ar', 'نظم المعلومات والرقمنة والتطبيقات المهنية'), 101),
  ('SJ', jsonb_build_object('fr', 'Service Juridique', 'en', 'Legal Department', 'ar', 'المصلحة القانونية'), jsonb_build_object('fr', 'Affaires juridiques, marchés et contentieux', 'en', 'Legal affairs, procurement and disputes', 'ar', 'الشؤون القانونية والصفقات والمنازعات'), 102),
  ('SA', jsonb_build_object('fr', 'Service d''Approvisionnement', 'en', 'Procurement Department', 'ar', 'دائرة التموين'), '{}'::jsonb, 103),
  ('SCOM', jsonb_build_object('fr', 'Service Communication', 'en', 'Communication Department', 'ar', 'دائرة الاتصال'), '{}'::jsonb, 104)
) as v(sigle, nom, role, ordre)
where not exists (select 1 from public.direction d where d.sigle = v.sigle);

-- Marchés publics : textes modifiables dans « Libellés & titres » (vide = texte par défaut du site).
-- Dans le détail de l'étape 1, {email} est remplacé par l'e-mail « marchés » des Réglages.
insert into public.page_text (cle, libelle, groupe, valeur, ordre)
select v.cle, v.libelle, 'marches', '{}'::jsonb, v.ordre
from (values
  ('marches.framework.text', 'Marchés publics — Texte « Cadre & transparence »', 201),
  ('marches.steps.retrait.title', 'Marchés publics — Étape 1 : Titre', 202),
  ('marches.steps.retrait.desc', 'Marchés publics — Étape 1 : Résumé', 203),
  ('marches.steps.retrait.detail', 'Marchés publics — Étape 1 : Détail (au clic)', 204),
  ('marches.steps.preparation.title', 'Marchés publics — Étape 2 : Titre', 205),
  ('marches.steps.preparation.desc', 'Marchés publics — Étape 2 : Résumé', 206),
  ('marches.steps.preparation.detail', 'Marchés publics — Étape 2 : Détail (au clic)', 207),
  ('marches.steps.depot.title', 'Marchés publics — Étape 3 : Titre', 208),
  ('marches.steps.depot.desc', 'Marchés publics — Étape 3 : Résumé', 209),
  ('marches.steps.depot.detail', 'Marchés publics — Étape 3 : Détail (au clic)', 210)
) as v(cle, libelle, ordre)
where not exists (select 1 from public.page_text pt where pt.cle = v.cle);
