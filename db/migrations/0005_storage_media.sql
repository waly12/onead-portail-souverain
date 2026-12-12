-- 0005 — Storage : bucket « media » pour les fichiers de l'administration (images, logos, PDF).
-- Lecture publique ; écriture (upload, remplacement, suppression) réservée aux utilisateurs authentifiés.

-- Crée le bucket public s'il n'existe pas.
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media_read_public" on storage.objects;
create policy "media_read_public" on storage.objects
  for select using ( bucket_id = 'media' );

-- Écriture : comptes de la régie (administrateurs et éditeurs).
drop policy if exists "media_insert_auth" on storage.objects;
create policy "media_insert_auth" on storage.objects
  for insert to authenticated with check ( bucket_id = 'media' );

drop policy if exists "media_update_auth" on storage.objects;
create policy "media_update_auth" on storage.objects
  for update to authenticated using ( bucket_id = 'media' ) with check ( bucket_id = 'media' );

drop policy if exists "media_delete_auth" on storage.objects;
create policy "media_delete_auth" on storage.objects
  for delete to authenticated using ( bucket_id = 'media' );
