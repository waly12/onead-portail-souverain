-- 0026 — Statistiques : résumé quotidien et compteur public de visiteurs.
-- Le détail des visites est conservé 90 jours ; au-delà, chaque journée est résumée
-- (visite_jour, visite_repartition) puis le détail est supprimé. Les chiffres restent exacts
-- et l'historique ne pèse que quelques Mo par an.
-- Compteur public : affiché en pied de page si activé en régie et si le seuil est atteint.

create table if not exists public.visite_jour (
  jour        date primary key,
  visiteurs   integer not null default 0,
  pages_vues  integer not null default 0
);

create table if not exists public.visite_repartition (
  jour       date not null,
  dimension  text not null check (dimension in ('page', 'langue', 'appareil', 'origine')),
  libelle    text not null default '',
  total      integer not null default 0,
  primary key (jour, dimension, libelle)
);

alter table public.visite_jour enable row level security;
alter table public.visite_repartition enable row level security;
revoke all on public.visite_jour, public.visite_repartition from anon, authenticated;

alter table public.site_settings
  add column if not exists compteur_visiteurs boolean not null default false,
  add column if not exists compteur_seuil     integer default 1000;

-- Résume les journées de plus de `garder_jours` jours puis en supprime le détail.
create or replace function public.resumer_visites(garder_jours integer default 90)
returns void language plpgsql security definer set search_path = public as $$
declare
  limite date := (now() at time zone 'Africa/Djibouti')::date - garder_jours;
begin
  if not pg_try_advisory_xact_lock(hashtext('resumer_visites')) then
    return;
  end if;

  insert into visite_jour (jour, visiteurs, pages_vues)
  select v.jour, count(distinct v.visiteur), count(*) from visite v where v.jour < limite group by v.jour
  on conflict (jour) do update
    set visiteurs = visite_jour.visiteurs + excluded.visiteurs,
        pages_vues = visite_jour.pages_vues + excluded.pages_vues;

  insert into visite_repartition (jour, dimension, libelle, total)
  select jour, dimension, libelle, count(*) from (
    select v.jour, 'page' as dimension, v.chemin as libelle from visite v where v.jour < limite
    union all select v.jour, 'langue', coalesce(v.langue, '') from visite v where v.jour < limite
    union all select v.jour, 'appareil', coalesce(v.appareil, '') from visite v where v.jour < limite
    union all select v.jour, 'origine', v.origine from visite v where v.jour < limite and v.origine is not null
  ) d group by jour, dimension, libelle
  on conflict (jour, dimension, libelle) do update set total = visite_repartition.total + excluded.total;

  delete from visite where jour < limite;
end $$;

revoke all on function public.resumer_visites(integer) from public, anon, authenticated;
grant execute on function public.resumer_visites(integer) to service_role;

-- Répartition (pages, langues, appareils, provenance) : résumé + détail récent.
create or replace function public.repartition_visites(dim text, debut date, fin date, nb integer)
returns jsonb language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(x), '[]'::jsonb) from (
    select libelle, sum(total)::integer as total from (
      select r.libelle, r.total from visite_repartition r
      where r.dimension = dim and r.jour between debut and fin
      union all
      select case dim when 'page' then v.chemin when 'langue' then coalesce(v.langue, '')
                      when 'appareil' then coalesce(v.appareil, '') else v.origine end, 1
      from visite v where v.jour between debut and fin
    ) u where libelle is not null
    group by libelle order by total desc limit nb
  ) x;
$$;

revoke all on function public.repartition_visites(text, date, date, integer) from public, anon, authenticated;

create or replace function public.statistiques_visites(debut date, fin date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role in ('admin', 'editor')) then
    raise exception 'Accès réservé aux comptes de la régie' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'visiteurs',
      coalesce((select sum(j.visiteurs) from visite_jour j where j.jour between debut and fin), 0)
      + (select count(distinct (v.jour, v.visiteur)) from visite v where v.jour between debut and fin),
    'pages_vues',
      coalesce((select sum(j.pages_vues) from visite_jour j where j.jour between debut and fin), 0)
      + (select count(*) from visite v where v.jour between debut and fin),
    'par_jour', coalesce((
      select jsonb_agg(jsonb_build_object('jour', d.jour, 'visiteurs', coalesce(a.visiteurs, 0), 'pages_vues', coalesce(a.pages_vues, 0)) order by d.jour)
      from (select g::date as jour from generate_series(debut, fin, interval '1 day') g) d
      left join (
        select u.jour, sum(u.visiteurs)::integer as visiteurs, sum(u.pages_vues)::integer as pages_vues from (
          select j.jour, j.visiteurs, j.pages_vues from visite_jour j where j.jour between debut and fin
          union all
          select v.jour, count(distinct v.visiteur), count(*) from visite v where v.jour between debut and fin group by v.jour
        ) u group by u.jour
      ) a on a.jour = d.jour), '[]'::jsonb),
    'pages',     repartition_visites('page', debut, fin, 10),
    'langues',   repartition_visites('langue', debut, fin, 10),
    'appareils', repartition_visites('appareil', debut, fin, 10),
    'origines',  repartition_visites('origine', debut, fin, 8)
  );
end $$;

revoke all on function public.statistiques_visites(date, date) from public, anon;
grant execute on function public.statistiques_visites(date, date) to authenticated;

-- Compteur public : total des visiteurs depuis le début du comptage.
create or replace function public.total_visiteurs()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'total', coalesce((select sum(j.visiteurs) from visite_jour j), 0)
             + (select count(distinct (v.jour, v.visiteur)) from visite v),
    'depuis', least((select min(j.jour) from visite_jour j), (select min(v.jour) from visite v))
  );
$$;

revoke all on function public.total_visiteurs() from public;
grant execute on function public.total_visiteurs() to anon, authenticated;
