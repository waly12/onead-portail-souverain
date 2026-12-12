-- 0028 — Brouillons privés : le public ne lit ni les brouillons ni la corbeille des rubriques
-- à statut de publication (actualités, galerie à la une, FAQ, pages légales, albums).
-- Les comptes de la régie gardent l'accès complet.

create or replace function public.est_compte_regie()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.user_id = auth.uid());
$$;

do $$
declare t text;
begin
  foreach t in array array['actualite', 'hero_galerie', 'faq', 'page_legale', 'album'] loop
    execute format('drop policy if exists %I on public.%I;', t || '_read', t);
    execute format(
      'create policy %I on public.%I for select using ((deleted_at is null and coalesce(statut, '''') <> ''brouillon'') or (select public.est_compte_regie()));',
      t || '_read', t);
  end loop;
end $$;
