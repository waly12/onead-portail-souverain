-- 0012 — Rubriques institutionnelles (gouvernance, légal, missions, valeurs, textes de page, zones,
-- services, projets, avis) en écriture réservée aux administrateurs ; l'éditeur garde la lecture.
-- Les autres contenus restent modifiables par leur propriétaire.
-- Idempotent : ignore les tables absentes, remplace toutes les policies d'écriture et garde les SELECT.

do $$
declare t text; pol record;
begin
  foreach t in array array[
    'direction','page_legale','zone','service','projet','avis_marche','mission','valeur','page_text'
  ] loop
    if to_regclass('public.'||t) is null then continue; end if;
    execute format('alter table public.%I enable row level security;', t);

    -- Retire les policies INSERT, UPDATE, DELETE et ALL existantes.
    for pol in
      select policyname from pg_policies
      where schemaname = 'public' and tablename = t and cmd <> 'SELECT'
    loop
      execute format('drop policy %I on public.%I;', pol.policyname, t);
    end loop;

    -- Écriture réservée au rôle admin (super-admin compris).
    execute format('drop policy if exists %I on public.%I;', t||'_write', t);
    execute format(
      $p$create policy %I on public.%I for all to authenticated
         using (public.is_admin()) with check (public.is_admin());$p$,
      t||'_write', t
    );
  end loop;
end $$;
