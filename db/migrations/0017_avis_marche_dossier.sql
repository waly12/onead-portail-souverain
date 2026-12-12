-- 0017 — Appels d'offres : dossier téléchargeable et fiche détail.
-- Colonnes ajoutées à `avis_marche` (lecture publique, écriture réservée aux administrateurs) :
--   - reference        : n° de l'avis (ex. AO-2026-012)
--   - type_marche      : travaux / fournitures / services / prestations intellectuelles
--   - date_publication : date de publication de l'avis
--   - documents        : jsonb [{nom, url}] — cahier des charges, règlement, annexes
--   - pieces           : jsonb i18n — pièces à fournir, instructions de dépôt
-- La colonne `fichier` (PDF unique) est conservée. Ajouts uniquement, idempotent.

alter table public.avis_marche add column if not exists reference        text;
alter table public.avis_marche add column if not exists type_marche      text;
alter table public.avis_marche add column if not exists date_publication date;
alter table public.avis_marche add column if not exists documents        jsonb;
alter table public.avis_marche add column if not exists pieces           jsonb;
