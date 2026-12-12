-- 0025 — Statistiques de visite consultables par tous les comptes de la régie
-- (administrateurs et éditeurs).

create or replace function public.statistiques_visites(debut date, fin date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role in ('admin', 'editor')) then
    raise exception 'Accès réservé aux comptes de la régie' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'visiteurs',  (select count(distinct (v.jour, v.visiteur)) from visite v where v.jour between debut and fin),
    'pages_vues', (select count(*) from visite v where v.jour between debut and fin),
    'par_jour', coalesce((
      select jsonb_agg(jsonb_build_object('jour', d.jour, 'visiteurs', coalesce(a.visiteurs, 0), 'pages_vues', coalesce(a.pages_vues, 0)) order by d.jour)
      from (select g::date as jour from generate_series(debut, fin, interval '1 day') g) d
      left join (
        select v.jour, count(distinct v.visiteur) as visiteurs, count(*) as pages_vues
        from visite v where v.jour between debut and fin group by v.jour
      ) a on a.jour = d.jour), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(x) from (
        select v.chemin as libelle, count(*) as total from visite v
        where v.jour between debut and fin group by v.chemin order by total desc limit 10) x), '[]'::jsonb),
    'langues', coalesce((
      select jsonb_agg(x) from (
        select v.langue as libelle, count(*) as total from visite v
        where v.jour between debut and fin group by v.langue order by total desc) x), '[]'::jsonb),
    'appareils', coalesce((
      select jsonb_agg(x) from (
        select v.appareil as libelle, count(*) as total from visite v
        where v.jour between debut and fin group by v.appareil order by total desc) x), '[]'::jsonb),
    'origines', coalesce((
      select jsonb_agg(x) from (
        select v.origine as libelle, count(*) as total from visite v
        where v.jour between debut and fin and v.origine is not null
        group by v.origine order by total desc limit 8) x), '[]'::jsonb)
  );
end $$;

revoke all on function public.statistiques_visites(date, date) from public, anon;
grant execute on function public.statistiques_visites(date, date) to authenticated;
