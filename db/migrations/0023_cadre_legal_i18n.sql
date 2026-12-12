-- 0023 — « Statut & cadre légal » administrable en FR / EN / AR.
--   identite.statut, identite.creation : text → jsonb multilingue
--   identite.organisation (nouveau)    : texte d'organisation (décret), jsonb multilingue
--   direction_generale.tutelle         : text → jsonb multilingue
-- Pré-rempli : FR = valeur en base (sinon texte du site), EN/AR = textes du site.
-- identite.origine n'est plus affichée (colonne conservée, aucune perte de données).
-- Idempotent : les conversions ne s'appliquent que si la colonne est encore en text.

do $$
begin
  if (select data_type from information_schema.columns
       where table_schema = 'public' and table_name = 'identite' and column_name = 'statut') = 'text' then
    alter table public.identite alter column statut type jsonb using jsonb_build_object(
      'fr', coalesce(nullif(btrim(statut), ''), 'Établissement Public à caractère Industriel et Commercial (EPIC)'),
      'en', 'Public Establishment of an Industrial and Commercial nature (EPIC)',
      'ar', 'مؤسسة عمومية ذات طابع صناعي وتجاري');
  end if;

  if (select data_type from information_schema.columns
       where table_schema = 'public' and table_name = 'identite' and column_name = 'creation') = 'text' then
    alter table public.identite alter column creation type jsonb using jsonb_build_object(
      'fr', coalesce(nullif(btrim(creation), ''), 'Loi n°145/AN/06/5ème L du 1er juin 2006'),
      'en', 'Law No. 145/AN/06/5th L of 1 June 2006',
      'ar', 'القانون رقم 145/AN/06/5 بتاريخ 1 يونيو 2006');
  end if;

  if (select data_type from information_schema.columns
       where table_schema = 'public' and table_name = 'direction_generale' and column_name = 'tutelle') = 'text' then
    alter table public.direction_generale alter column tutelle type jsonb using jsonb_build_object(
      'fr', coalesce(nullif(btrim(tutelle), ''), 'Ministère de l''Agriculture, de l''Eau, de la Pêche et de l''Élevage (MAEM)'),
      'en', 'Ministry of Agriculture, Water, Fisheries and Livestock',
      'ar', 'وزارة الفلاحة والمياه والصيد البحري والثروة الحيوانية');
  end if;
end $$;

alter table public.identite add column if not exists organisation jsonb not null default '{}'::jsonb;

update public.identite
   set organisation = jsonb_build_object(
         'fr', 'Décret n°2007-0129/PR/MAEM',
         'en', 'Decree No. 2007-0129/PR/MAEM',
         'ar', 'المرسوم رقم 2007-0129/PR/MAEM')
 where id = 1 and organisation = '{}'::jsonb;
