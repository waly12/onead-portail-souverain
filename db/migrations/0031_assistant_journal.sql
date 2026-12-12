-- 0031 — Questions des visiteurs à l'assistant NEA, pour améliorer ses réponses.
-- assistant_evenement : une ligne par réponse donnée, question sans réponse ou avis (utile / inutile).
-- Anonyme : aucun identifiant de visiteur ; les chiffres des questions sont masqués par le serveur.
-- Écriture par le serveur du portail uniquement ; détail conservé 90 jours.

create table if not exists public.assistant_evenement (
  id          bigint generated always as identity primary key,
  jour        date not null default ((now() at time zone 'Africa/Djibouti')::date),
  cree_le     timestamptz not null default now(),
  type        text not null check (type in ('repondu', 'sans_reponse', 'utile', 'inutile')),
  reponse_id  uuid references public.assistant_reponse(id) on delete set null,
  question    text,
  langue      text
);

create index if not exists assistant_evenement_jour_idx on public.assistant_evenement (jour);

alter table public.assistant_evenement enable row level security;
revoke all on public.assistant_evenement from anon, authenticated;

-- Rapport pour la régie (tous les comptes).
create or replace function public.assistant_rapport(debut date, fin date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.est_compte_regie() then
    raise exception 'Accès réservé à la régie' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'repondues',    (select count(*) from assistant_evenement e where e.jour between debut and fin and e.type = 'repondu'),
    'sans_reponse', (select count(*) from assistant_evenement e where e.jour between debut and fin and e.type = 'sans_reponse'),
    'utiles',       (select count(*) from assistant_evenement e where e.jour between debut and fin and e.type = 'utile'),
    'inutiles',     (select count(*) from assistant_evenement e where e.jour between debut and fin and e.type = 'inutile'),
    'questions', coalesce((
      select jsonb_agg(x) from (
        select min(e.question) as question, min(e.langue) as langue, count(*) as total, max(e.jour) as dernier
        from assistant_evenement e
        where e.jour between debut and fin and e.type = 'sans_reponse' and e.question is not null
        group by lower(e.question) order by total desc, dernier desc limit 50) x), '[]'::jsonb),
    'sujets', coalesce((
      select jsonb_agg(x) from (
        select e.reponse_id as id, r.question->>'fr' as question,
               count(*) filter (where e.type = 'repondu') as total,
               count(*) filter (where e.type = 'utile') as utiles,
               count(*) filter (where e.type = 'inutile') as inutiles
        from assistant_evenement e join assistant_reponse r on r.id = e.reponse_id
        where e.jour between debut and fin and e.type in ('repondu', 'utile', 'inutile')
        group by e.reponse_id, r.question order by total desc limit 30) x), '[]'::jsonb)
  );
end $$;

revoke all on function public.assistant_rapport(date, date) from public, anon;
grant execute on function public.assistant_rapport(date, date) to authenticated;

-- Retire une question sans réponse de la liste, une fois traitée.
create or replace function public.assistant_question_traitee(q text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.est_compte_regie() then
    raise exception 'Accès réservé à la régie' using errcode = '42501';
  end if;
  delete from assistant_evenement where type = 'sans_reponse' and lower(question) = lower(q);
end $$;

revoke all on function public.assistant_question_traitee(text) from public, anon;
grant execute on function public.assistant_question_traitee(text) to authenticated;

-- Purge du détail de plus de 90 jours (appelée par le serveur du portail).
create or replace function public.purger_assistant()
returns void language sql security definer set search_path = public as $$
  delete from assistant_evenement where jour < ((now() at time zone 'Africa/Djibouti')::date - 90);
$$;

revoke all on function public.purger_assistant() from public, anon, authenticated;
grant execute on function public.purger_assistant() to service_role;
