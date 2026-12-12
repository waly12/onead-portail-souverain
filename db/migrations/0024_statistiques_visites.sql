-- 0024 — Statistiques de visite du site public, sans cookie.
-- visite : une ligne par page vue. `visiteur` est une empreinte anonyme recalculée chaque
-- jour (aucune adresse IP ni donnée personnelle stockée). Écriture par le serveur du
-- portail uniquement ; lecture agrégée via statistiques_visites(), réservée aux administrateurs.

create table if not exists public.visite (
  id        bigint generated always as identity primary key,
  jour      date not null default ((now() at time zone 'Africa/Djibouti')::date),
  cree_le   timestamptz not null default now(),
  visiteur  text not null,
  chemin    text not null,
  langue    text,
  appareil  text,
  origine   text
);

create index if not exists visite_jour_idx on public.visite (jour);

alter table public.visite enable row level security;
revoke all on public.visite from anon, authenticated;

create or replace function public.statistiques_visites(debut date, fin date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Accès réservé aux administrateurs' using errcode = '42501';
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
