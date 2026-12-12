-- 0013 — Albums (galeries par événement) et « à la une » multi-photos.
--   - Table `album` : regroupe les photos et vidéos d'un événement, consultable depuis la
--     médiathèque. Même modèle que hero_galerie.
--   - `media.album_id` : rattache un média à un album (null = médiathèque générale).
--   - `hero_galerie.images` : plusieurs photos pour une même info à la une (tableau d'URLs).
-- Ajouts uniquement, idempotent.

create table if not exists public.album (
  id          uuid primary key default gen_random_uuid(),
  titre       jsonb not null default '{}'::jsonb,   -- i18n {fr,ar,en}
  slug        text unique,                          -- identifiant URL : /medias/<slug>
  description jsonb not null default '{}'::jsonb,   -- i18n {fr,ar,en}
  couverture  text,                                 -- vignette du dossier
  date_album  date,                                 -- date de l'événement
  statut      text not null default 'brouillon' check (statut in ('brouillon','publie','archive')),
  ordre       int  not null default 0,
  owner_id    uuid references auth.users(id) on delete set null,
  created_by  uuid references auth.users(id) on delete set null,
  updated_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

drop trigger if exists tg_ins on public.album;
create trigger tg_ins before insert on public.album for each row execute function public.tg_row_insert();
drop trigger if exists tg_upd on public.album;
create trigger tg_upd before update on public.album for each row execute function public.tg_row_update();

alter table public.album enable row level security;

drop policy if exists album_read on public.album;
create policy album_read on public.album for select using (true);

drop policy if exists album_insert on public.album;
create policy album_insert on public.album for insert to authenticated
  with check (public.is_admin() or owner_id = auth.uid());

drop policy if exists album_update on public.album;
create policy album_update on public.album for update to authenticated
  using (public.is_admin() or owner_id = auth.uid())
  with check (public.is_admin() or owner_id = auth.uid());

drop policy if exists album_delete on public.album;
create policy album_delete on public.album for delete to authenticated
  using (public.is_admin() or owner_id = auth.uid());

-- Supprimer un album conserve ses médias, qui reviennent dans la médiathèque générale.
alter table public.media add column if not exists album_id uuid references public.album(id) on delete set null;
create index if not exists media_album_id_idx on public.media (album_id);

-- Plusieurs photos pour une même info à la une (tableau JSON d'URL) ; si null, `image` est utilisée.
alter table public.hero_galerie add column if not exists images jsonb;
