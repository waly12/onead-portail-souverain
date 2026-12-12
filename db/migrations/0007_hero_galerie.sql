-- 0007 — Galerie « à la une » de l'accueil : carrousel de photos (visites, événements, projets).
-- Les coupures et alertes restent dans le bandeau. Même modèle que `actualite` : i18n jsonb,
-- statut, ordre, soft-delete, RLS (lecture ouverte, écriture admin ou propriétaire).

create table if not exists public.hero_galerie (
  id          uuid primary key default gen_random_uuid(),
  titre       jsonb not null default '{}'::jsonb,   -- i18n {fr,ar,en}
  categorie   text,                                 -- badge optionnel (ex. « Événement »)
  image       text,                                 -- photo (URL storage ou /news/*.webp)
  lien        text,                                 -- lien vers la page de l'actualité
  statut      text not null default 'brouillon' check (statut in ('brouillon','publie','archive')),
  ordre       int  not null default 0,
  owner_id    uuid references auth.users(id) on delete set null,
  created_by  uuid references auth.users(id) on delete set null,
  updated_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

drop trigger if exists tg_ins on public.hero_galerie;
create trigger tg_ins before insert on public.hero_galerie for each row execute function public.tg_row_insert();
drop trigger if exists tg_upd on public.hero_galerie;
create trigger tg_upd before update on public.hero_galerie for each row execute function public.tg_row_update();

-- RLS : lecture publique ; écriture par les administrateurs ou le propriétaire.
alter table public.hero_galerie enable row level security;

drop policy if exists hero_galerie_read on public.hero_galerie;
create policy hero_galerie_read on public.hero_galerie for select using (true);

drop policy if exists hero_galerie_insert on public.hero_galerie;
create policy hero_galerie_insert on public.hero_galerie for insert to authenticated
  with check (public.is_admin() or owner_id = auth.uid());

drop policy if exists hero_galerie_update on public.hero_galerie;
create policy hero_galerie_update on public.hero_galerie for update to authenticated
  using (public.is_admin() or owner_id = auth.uid())
  with check (public.is_admin() or owner_id = auth.uid());

drop policy if exists hero_galerie_delete on public.hero_galerie;
create policy hero_galerie_delete on public.hero_galerie for delete to authenticated
  using (public.is_admin() or owner_id = auth.uid());
