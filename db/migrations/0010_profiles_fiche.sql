-- 0010 — Fiche agent : champs de public.profiles pour l'écran « Mon profil » de la régie.
-- Ajout de colonnes uniquement, aucune donnée existante n'est modifiée.

alter table public.profiles
  add column if not exists fonction    text,
  add column if not exists tel_fixe    text,
  add column if not exists tel_mobile  text,
  add column if not exists email_perso text,
  add column if not exists bio         text,
  add column if not exists avatar_url  text;

-- RLS : chaque agent peut modifier son propre profil ; les policies existantes sont conservées.
do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_self_update'
  ) then
    create policy profiles_self_update on public.profiles
      for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;
