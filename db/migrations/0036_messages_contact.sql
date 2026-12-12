-- 0036 — Formulaire de contact.
--   message_contact : messages envoyés depuis la page Contact, consultables en régie (« Messages reçus »).
--   identite.contact_destinataire : adresse de réception par e-mail (si vide, e-mail de l'Identité).
-- L'envoi par e-mail utilise le serveur SMTP configuré dans l'environnement (SMTP_HOST, SMTP_PORT, SMTP_USER,
-- SMTP_PASS, SMTP_ADMIN_EMAIL). Sans SMTP, les messages restent enregistrés et lisibles en régie.
-- Écriture par le serveur du portail uniquement. Idempotent.

create table if not exists public.message_contact (
  id          uuid primary key default gen_random_uuid(),
  nom         text not null,
  telephone   text,
  email       text not null,
  sujet       text,
  message     text not null,
  langue      text,
  statut      text not null default 'nouveau' check (statut in ('nouveau', 'traite', 'archive')),
  envoi_email text not null default 'non' check (envoi_email in ('oui', 'non', 'echec')),
  note        text,
  ordre       int  not null default 0,
  owner_id    uuid references auth.users(id) on delete set null,
  created_by  uuid references auth.users(id) on delete set null,
  updated_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index if not exists message_contact_deleted_idx on public.message_contact (deleted_at);
create index if not exists message_contact_created_idx on public.message_contact (created_at desc);

drop trigger if exists tg_ins on public.message_contact;
create trigger tg_ins before insert on public.message_contact for each row execute function public.tg_row_insert();
drop trigger if exists tg_upd on public.message_contact;
create trigger tg_upd before update on public.message_contact for each row execute function public.tg_row_update();

alter table public.message_contact enable row level security;
revoke all on public.message_contact from anon;

-- Lecture et suivi (statut, note) : comptes de la régie. Suppression : administrateurs.
drop policy if exists message_contact_read on public.message_contact;
create policy message_contact_read on public.message_contact for select to authenticated
  using ((select public.est_compte_regie()));

drop policy if exists message_contact_update on public.message_contact;
create policy message_contact_update on public.message_contact for update to authenticated
  using ((select public.est_compte_regie()))
  with check ((select public.est_compte_regie()));

drop policy if exists message_contact_delete on public.message_contact;
create policy message_contact_delete on public.message_contact for delete to authenticated
  using (public.is_admin());

-- Adresse de réception, réglable en régie (Identité ONEAD).
alter table public.identite add column if not exists contact_destinataire text;

-- Nom, sigle et plan stratégique de l'Identité : affichés sur le site, en FR / EN / AR (text → jsonb).
-- EN/AR : traduction d'origine si le FR n'a pas été modifié, sinon la valeur saisie (à traduire en régie).
do $$
declare
  c record;
begin
  for c in select * from (values
    ('nom',   'Office National de l''Eau et de l''Assainissement de Djibouti',
              'National Office for Water and Sanitation of Djibouti', 'المكتب الوطني للمياه والتطهير بجيبوتي'),
    ('sigle', 'ONEAD', 'ONEAD', 'أونياد'),
    ('plan',  'ONEAD 2035 — Plan de transformation stratégique',
              'ONEAD 2035 — Strategic Transformation Plan', 'أونياد 2035 — خطة التحول الاستراتيجي')
  ) as v(col, fr, en, ar) loop
    if (select data_type from information_schema.columns
         where table_schema = 'public' and table_name = 'identite' and column_name = c.col) = 'text' then
      execute format($f$
        alter table public.identite alter column %1$I type jsonb using (
          case when coalesce(nullif(btrim(%1$I), ''), %2$L) = %2$L
            then jsonb_build_object('fr', %2$L, 'en', %3$L, 'ar', %4$L)
            else jsonb_build_object('fr', btrim(%1$I), 'en', btrim(%1$I), 'ar', btrim(%1$I))
          end)$f$, c.col, c.fr, c.en, c.ar);
    end if;
  end loop;
end $$;
