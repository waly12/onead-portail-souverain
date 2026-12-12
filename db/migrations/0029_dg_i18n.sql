-- 0029 — Nom et titre du Directeur Général administrables en FR / EN / AR.
--   direction_generale.directeur, direction_generale.titre : text → jsonb multilingue
-- Pré-rempli : FR = valeur en base (sinon texte du site), EN/AR = textes du site.
-- Idempotent : les conversions ne s'appliquent que si la colonne est encore en text.

do $$
begin
  if (select data_type from information_schema.columns
       where table_schema = 'public' and table_name = 'direction_generale' and column_name = 'directeur') = 'text' then
    alter table public.direction_generale alter column directeur type jsonb using jsonb_build_object(
      'fr', coalesce(nullif(btrim(directeur), ''), 'Mohamed Fouad Abdo'),
      'en', 'Mohamed Fouad Abdo',
      'ar', 'محمد فؤاد عبدو');
  end if;

  if (select data_type from information_schema.columns
       where table_schema = 'public' and table_name = 'direction_generale' and column_name = 'titre') = 'text' then
    alter table public.direction_generale alter column titre type jsonb using jsonb_build_object(
      'fr', coalesce(nullif(btrim(titre), ''), 'Directeur Général'),
      'en', 'Director-General',
      'ar', 'المدير العام');
  end if;
end $$;
