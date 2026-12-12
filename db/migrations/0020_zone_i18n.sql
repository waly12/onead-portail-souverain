-- 0020 — Zones et agences multilingues (nom, agence : text → jsonb {fr,en,ar}).
-- Rend « Nos agences régionales » (page /contact) administrable en trois langues.
-- Le code applicatif lit ces colonnes en jsonb.

-- 1) Conversion en jsonb {fr: <valeur actuelle>}
alter table public.zone
  alter column nom type jsonb using jsonb_build_object('fr', nom),
  alter column agence type jsonb using
    (case when agence is null then null else jsonb_build_object('fr', agence) end);

-- 2) Traductions EN et AR des agences existantes, repérées par leur nom FR
update public.zone set
  nom    = nom    || '{"en":"Djibouti City","ar":"مدينة جيبوتي"}'::jsonb,
  agence = agence || '{"en":"Central Agency","ar":"الوكالة المركزية"}'::jsonb
  where nom->>'fr' = 'Djibouti-ville';

update public.zone set
  nom    = nom    || '{"en":"Balbala","ar":"بلبلا"}'::jsonb,
  agence = agence || '{"en":"Balbala Agency","ar":"وكالة بلبلا"}'::jsonb
  where nom->>'fr' = 'Balbala';

update public.zone set
  nom    = nom    || '{"en":"Arta","ar":"عرتا"}'::jsonb,
  agence = agence || '{"en":"Arta Agency","ar":"وكالة عرتا"}'::jsonb
  where nom->>'fr' = 'Arta';

update public.zone set
  nom    = nom    || '{"en":"Ali Sabieh","ar":"علي صبيح"}'::jsonb,
  agence = agence || '{"en":"Ali Sabieh Agency","ar":"وكالة علي صبيح"}'::jsonb
  where nom->>'fr' = 'Ali Sabieh';

update public.zone set
  nom    = nom    || '{"en":"Dikhil","ar":"دخيل"}'::jsonb,
  agence = agence || '{"en":"Dikhil Agency","ar":"وكالة دخيل"}'::jsonb
  where nom->>'fr' = 'Dikhil';

update public.zone set
  nom    = nom    || '{"en":"Tadjourah","ar":"تاجورة"}'::jsonb,
  agence = agence || '{"en":"Tadjourah Agency","ar":"وكالة تاجورة"}'::jsonb
  where nom->>'fr' = 'Tadjourah';

update public.zone set
  nom    = nom    || '{"en":"Obock","ar":"أوبوك"}'::jsonb,
  agence = agence || '{"en":"Obock Agency","ar":"وكالة أوبوك"}'::jsonb
  where nom->>'fr' = 'Obock';
