-- 0002 — Médiathèque : type « video » (YouTube) en plus de image et pdf ; `chemin` porte l'URL YouTube.
-- La contrainte CHECK doit couvrir les options de la régie, sinon l'insertion est rejetée.
alter table public.media drop constraint if exists media_type_check;
alter table public.media add constraint media_type_check check (type = any (array['image', 'pdf', 'video']));
