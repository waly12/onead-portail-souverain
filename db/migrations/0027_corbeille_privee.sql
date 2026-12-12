-- 0027 — Corbeille privée : le public ne lit pas les contenus supprimés.
-- Les comptes de la régie gardent l'accès à la corbeille (restauration).
-- S'applique à toute table de contenu ayant une colonne deleted_at et une règle de lecture <table>_read.

create or replace function public.est_compte_regie()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.user_id = auth.uid());
$$;

do $$
declare t text;
begin
  for t in
    select c.table_name
    from information_schema.columns c
    join pg_policies p on p.schemaname = 'public' and p.tablename = c.table_name and p.policyname = c.table_name || '_read'
    where c.table_schema = 'public' and c.column_name = 'deleted_at'
  loop
    execute format('drop policy %I on public.%I;', t || '_read', t);
    execute format(
      'create policy %I on public.%I for select using (deleted_at is null or (select public.est_compte_regie()));',
      t || '_read', t);
  end loop;
end $$;
