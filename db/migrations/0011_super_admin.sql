-- 0011 — Niveau « super-admin » pour la gestion des comptes, et modification de son propre profil.
-- Ajouts uniquement, aucune donnée modifiée.

-- Seul le super-admin gère les comptes (module « Agents ») ; le rôle admin/editor et les droits sur le contenu sont inchangés.
alter table public.profiles
  add column if not exists is_super boolean not null default false;

-- Chaque compte, éditeurs compris, peut modifier son propre profil.
do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_self_update'
  ) then
    create policy profiles_self_update on public.profiles
      for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
