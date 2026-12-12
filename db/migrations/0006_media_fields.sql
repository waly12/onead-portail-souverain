-- 0006 — Champs média : visuels des projets et services, photos des responsables et du Directeur Général,
-- PDF téléversés pour les publications et les avis de marché. Colonnes texte (chemin ou URL). Idempotent.
alter table public.projet             add column if not exists image   text;
alter table public.service            add column if not exists image   text;
alter table public.direction          add column if not exists photo   text;
alter table public.direction_generale add column if not exists photo   text;
alter table public.publication        add column if not exists fichier text;
alter table public.avis_marche        add column if not exists fichier text;
