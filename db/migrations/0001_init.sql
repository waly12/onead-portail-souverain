-- 0001 — Schéma initial du Portail ONEAD (PostgreSQL).
--
-- Conventions :
--   - i18n : champ traduisible = jsonb {fr, ar, en} ; le FR est la langue source.
--   - statut : brouillon | publie | archive.
--   - deleted_at : corbeille (soft-delete ; NULL = actif). ordre : tri manuel.
--   - source / verifie_* : traçabilité des données régulées.
--
-- Rôles et propriété :
--   - profiles.role : 'admin' (accès complet) | 'editor'.
--   - owner_id : NULL = contenu système (seed, géré par l'admin) ; sinon auteur.
--   - RLS : lecture ouverte ; écriture admin partout, éditeur sur ses lignes.
--     Voir la note de durcissement en fin de fichier.

create extension if not exists "pgcrypto";

-- Réinitialisation : supprime les tables du Portail avant recréation.
-- Destructif : à n'utiliser que pour initialiser une base vide.
drop table if exists
  public.actualite, public.media, public.projet, public.partenaire, public.jalon,
  public.avis_marche, public.direction, public.page_legale, public.kpi_prospero,
  public.qualite_mesure, public.qualite_historique, public.zone, public.tarif,
  public.service, public.bon_geste, public.faq, public.publication,
  public.identite, public.direction_generale, public.chiffres_cles,
  public.frais_tarifaires, public.site_settings, public.profiles
cascade;

-- Rôles (profils)
create table if not exists public.profiles (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  role         text not null default 'editor' check (role in ('admin','editor')),
  display_name text,
  created_at   timestamptz not null default now()
);

-- Indique si l'utilisateur courant est admin ; SECURITY DEFINER évite la récursion RLS.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin');
$$;

-- INSERT : renseigne owner_id s'il est absent, created_by/updated_by et les dates.
create or replace function public.tg_row_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.owner_id is null then new.owner_id := auth.uid(); end if;
  new.created_by := auth.uid();
  new.updated_by := auth.uid();
  new.created_at := now();
  new.updated_at := now();
  return new;
end;
$$;

-- UPDATE : rafraîchit updated_at/updated_by.
create or replace function public.tg_row_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

-- UPDATE singleton (pas d'owner) : updated_at/updated_by seulement.
create or replace function public.tg_singleton_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

-- Colonnes communes à chaque table de contenu :
-- ordre, owner_id, created_by, updated_by, created_at, updated_at, deleted_at.

-- Communication
create table if not exists public.actualite (
  id           uuid primary key default gen_random_uuid(),
  titre        jsonb not null default '{}'::jsonb,
  description  jsonb not null default '{}'::jsonb,
  type         text,
  zone         text,
  date_publication date,
  criticite    text not null default 'normal' check (criticite in ('normal','perturbation','coupure','urgence')),
  date_fin     date,
  image        text,
  statut       text not null default 'brouillon' check (statut in ('brouillon','publie','archive')),
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create table if not exists public.media (
  id           uuid primary key default gen_random_uuid(),
  titre        text,
  type         text not null default 'image' check (type in ('image','pdf')),
  chemin       text,
  alt          jsonb not null default '{}'::jsonb,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

-- Institutionnel
create table if not exists public.projet (
  id           uuid primary key default gen_random_uuid(),
  titre        jsonb not null default '{}'::jsonb,
  description  jsonb not null default '{}'::jsonb,
  financement  text,
  statut       text,
  date_periode text,
  zone         text,
  phare        boolean not null default false,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create table if not exists public.partenaire (
  id           uuid primary key default gen_random_uuid(),
  nom          text not null,
  type         text,
  description  jsonb not null default '{}'::jsonb,
  site         text,
  logo         text,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create table if not exists public.jalon (
  id           uuid primary key default gen_random_uuid(),
  annee        text,
  evenement    jsonb not null default '{}'::jsonb,
  fait         boolean not null default false,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create table if not exists public.avis_marche (
  id           uuid primary key default gen_random_uuid(),
  objet        jsonb not null default '{}'::jsonb,
  financement  text,
  date_limite  date,
  statut       text not null default 'ouvert' check (statut in ('ouvert','clos','attribue')),
  lien         text,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create table if not exists public.direction (
  id           uuid primary key default gen_random_uuid(),
  sigle        text,
  nom          jsonb not null default '{}'::jsonb,
  responsable  text,
  role         jsonb not null default '{}'::jsonb,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create table if not exists public.page_legale (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique,
  titre        jsonb not null default '{}'::jsonb,
  contenu      jsonb not null default '{}'::jsonb,
  statut       text not null default 'brouillon' check (statut in ('brouillon','publie','archive')),
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

-- Performance
create table if not exists public.kpi_prospero (
  id           uuid primary key default gen_random_uuid(),
  label        jsonb not null default '{}'::jsonb,
  categorie    text,
  unite        text,
  baseline     text,
  cible        text,
  actuel       numeric,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

-- Réseau
create table if not exists public.qualite_mesure (
  id             uuid primary key default gen_random_uuid(),
  zone           text,
  date_campagne  date,
  ph             numeric,
  turbidite      numeric,
  chlore_residuel numeric,
  coliformes     numeric,
  conformite     boolean not null default true,
  source         text,
  ordre          int  not null default 0,
  owner_id       uuid references auth.users(id) on delete set null,
  created_by     uuid references auth.users(id) on delete set null,
  updated_by     uuid references auth.users(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  deleted_at     timestamptz
);

create table if not exists public.qualite_historique (
  id                    uuid primary key default gen_random_uuid(),
  mois                  text,
  conformite_bact       numeric,
  conformite_phys_chem  numeric,
  nb_analyses           int,
  ordre                 int  not null default 0,
  owner_id              uuid references auth.users(id) on delete set null,
  created_by            uuid references auth.users(id) on delete set null,
  updated_by            uuid references auth.users(id) on delete set null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  deleted_at            timestamptz
);

create table if not exists public.zone (
  id           uuid primary key default gen_random_uuid(),
  nom          text not null,
  agence       text,
  abonnes      int,
  lat          numeric,
  lng          numeric,
  statut       text not null default 'nominal' check (statut in ('nominal','perturbation','coupure')),
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create table if not exists public.tarif (
  id           uuid primary key default gen_random_uuid(),
  categorie    text not null default 'domestique' check (categorie in ('domestique','professionnel')),
  tranche      text,
  prix         numeric,
  label        jsonb not null default '{}'::jsonb,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

-- Civique
create table if not exists public.service (
  id           uuid primary key default gen_random_uuid(),
  titre        jsonb not null default '{}'::jsonb,
  description  jsonb not null default '{}'::jsonb,
  icone        text,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create table if not exists public.bon_geste (
  id           uuid primary key default gen_random_uuid(),
  titre        jsonb not null default '{}'::jsonb,
  description  jsonb not null default '{}'::jsonb,
  economie     text,
  icone        text,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create table if not exists public.faq (
  id           uuid primary key default gen_random_uuid(),
  question     jsonb not null default '{}'::jsonb,
  reponse      jsonb not null default '{}'::jsonb,
  statut       text not null default 'brouillon' check (statut in ('brouillon','publie','archive')),
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

create table if not exists public.publication (
  id           uuid primary key default gen_random_uuid(),
  titre        jsonb not null default '{}'::jsonb,
  description  jsonb not null default '{}'::jsonb,
  theme        text,
  date_annee   text,
  lien         text,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

-- Réglages globaux (une ligne par table, modifiables par les administrateurs)
create table if not exists public.identite (
  id                      int primary key default 1 check (id = 1),
  nom                     text,
  sigle                   text,
  statut                  text,
  creation                text,
  origine                 text,
  siege                   text,
  telephones              text,
  telephone_communication text,
  email                   text,
  site                    text,
  app_mobile              text,
  plan                    text,
  updated_at              timestamptz not null default now(),
  updated_by              uuid references auth.users(id) on delete set null
);

create table if not exists public.direction_generale (
  id           int primary key default 1 check (id = 1),
  directeur    text,
  titre        text,
  distinction  text,
  tutelle      text,
  updated_at   timestamptz not null default now(),
  updated_by   uuid references auth.users(id) on delete set null
);

create table if not exists public.chiffres_cles (
  id                     int primary key default 1 check (id = 1),
  stations_pompage       int,
  reservoirs_reprise     int,
  chateaux_eau           int,
  reservoirs_stockage    int,
  reseau_eau_km          int,
  reseau_assain_km       int,
  production_jour        text,
  production_regions     text,
  besoin_estime          text,
  dessalement_doraleh    text,
  station_epuration_douda text,
  updated_at             timestamptz not null default now(),
  updated_by             uuid references auth.users(id) on delete set null
);

create table if not exists public.frais_tarifaires (
  id                        int primary key default 1 check (id = 1),
  branchement_neuf          int,
  ouverture_compteur        int,
  depot_garantie            int,
  redevance_assainissement  int,
  en_vigueur_depuis         date,
  updated_at                timestamptz not null default now(),
  updated_by                uuid references auth.users(id) on delete set null
);

create table if not exists public.site_settings (
  id               int primary key default 1 check (id = 1),
  meta_title       text,
  meta_description text,
  abonnes_actifs   int,
  prochain_releve  date,
  updated_at       timestamptz not null default now(),
  updated_by       uuid references auth.users(id) on delete set null
);

-- Index
do $$
declare t text;
begin
  foreach t in array array[
    'actualite','media','projet','partenaire','jalon','avis_marche','direction','page_legale',
    'kpi_prospero','qualite_mesure','qualite_historique','zone','tarif','service','bon_geste','faq','publication'
  ] loop
    execute format('create index if not exists %I on public.%I (deleted_at);', t||'_deleted_idx', t);
    execute format('create index if not exists %I on public.%I (owner_id);',   t||'_owner_idx',   t);
    execute format('create index if not exists %I on public.%I (ordre);',      t||'_ordre_idx',   t);
  end loop;
end $$;

-- Triggers
do $$
declare t text;
begin
  foreach t in array array[
    'actualite','media','projet','partenaire','jalon','avis_marche','direction','page_legale',
    'kpi_prospero','qualite_mesure','qualite_historique','zone','tarif','service','bon_geste','faq','publication'
  ] loop
    execute format('drop trigger if exists tg_ins on public.%I; create trigger tg_ins before insert on public.%I for each row execute function public.tg_row_insert();', t, t);
    execute format('drop trigger if exists tg_upd on public.%I; create trigger tg_upd before update on public.%I for each row execute function public.tg_row_update();', t, t);
  end loop;
  foreach t in array array['identite','direction_generale','chiffres_cles','frais_tarifaires','site_settings'] loop
    execute format('drop trigger if exists tg_upd on public.%I; create trigger tg_upd before update on public.%I for each row execute function public.tg_singleton_update();', t, t);
  end loop;
end $$;

-- Row Level Security
alter table public.profiles enable row level security;
drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists profiles_admin_write on public.profiles;
create policy profiles_admin_write on public.profiles for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Contenu : lecture ouverte ; écriture par les administrateurs, ou par l'éditeur sur ses lignes.
do $$
declare t text;
begin
  foreach t in array array[
    'actualite','media','projet','partenaire','jalon','avis_marche','direction','page_legale',
    'kpi_prospero','qualite_mesure','qualite_historique','zone','tarif','service','bon_geste','faq','publication'
  ] loop
    execute format('alter table public.%I enable row level security;', t);

    execute format('drop policy if exists %I on public.%I;', t||'_read', t);
    execute format('create policy %I on public.%I for select using (true);', t||'_read', t);

    execute format('drop policy if exists %I on public.%I;', t||'_insert', t);
    execute format($p$create policy %I on public.%I for insert to authenticated
      with check (public.is_admin() or owner_id = auth.uid());$p$, t||'_insert', t);

    execute format('drop policy if exists %I on public.%I;', t||'_update', t);
    execute format($p$create policy %I on public.%I for update to authenticated
      using (public.is_admin() or owner_id = auth.uid())
      with check (public.is_admin() or owner_id = auth.uid());$p$, t||'_update', t);

    execute format('drop policy if exists %I on public.%I;', t||'_delete', t);
    execute format($p$create policy %I on public.%I for delete to authenticated
      using (public.is_admin() or owner_id = auth.uid());$p$, t||'_delete', t);
  end loop;
end $$;

-- Réglages globaux : lecture publique ; écriture par les administrateurs.
do $$
declare t text;
begin
  foreach t in array array['identite','direction_generale','chiffres_cles','frais_tarifaires','site_settings'] loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('drop policy if exists %I on public.%I;', t||'_read', t);
    execute format('create policy %I on public.%I for select using (true);', t||'_read', t);
    execute format('drop policy if exists %I on public.%I;', t||'_write', t);
    execute format($p$create policy %I on public.%I for all to authenticated
      using (public.is_admin()) with check (public.is_admin());$p$, t||'_write', t);
  end loop;
end $$;

-- Ligne unique (id = 1) de chaque réglage ; les valeurs sont fournies par le seed.
insert into public.identite (id) values (1) on conflict (id) do nothing;
insert into public.direction_generale (id) values (1) on conflict (id) do nothing;
insert into public.chiffres_cles (id) values (1) on conflict (id) do nothing;
insert into public.frais_tarifaires (id) values (1) on conflict (id) do nothing;
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- Premier administrateur : après création des comptes dans Auth, attribuer les rôles :
--   insert into public.profiles (user_id, role, display_name)
--     select id, 'admin', 'Super-administrateur' from auth.users where email = '<email admin>'
--     on conflict (user_id) do update set role = 'admin';
--   (idem avec role = 'editor' pour un éditeur)
--
-- La lecture anonyme ouverte ici est restreinte par 0027 (corbeille) et 0028 (brouillons).
