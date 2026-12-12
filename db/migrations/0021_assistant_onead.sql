-- 0021 — Textes de l'assistant ONEAD administrables (Réglages, rubrique « Assistant ONEAD »),
-- stockés dans site_settings (id = 1) :
--   assistant_nom     text  — nom affiché (toutes langues)
--   assistant_statut  jsonb — ligne sous le nom {fr,en,ar}
--   assistant_accueil jsonb — message d'accueil {fr,en,ar}
-- Pré-rempli avec les textes du site ; un champ vide affiche le texte par défaut.
-- Supprime les entrées « assistant.* » de page_text. Idempotent.

alter table public.site_settings
  add column if not exists assistant_nom     text,
  add column if not exists assistant_statut  jsonb not null default '{}'::jsonb,
  add column if not exists assistant_accueil jsonb not null default '{}'::jsonb;

update public.site_settings
   set assistant_nom     = coalesce(nullif(assistant_nom, ''), 'NEA'),
       assistant_statut  = case when assistant_statut  = '{}'::jsonb then jsonb_build_object('fr', 'Assistant ONEAD · En ligne', 'en', 'ONEAD Assistant · Online', 'ar', 'مساعد ONEAD · متصل') else assistant_statut end,
       assistant_accueil = case when assistant_accueil = '{}'::jsonb then jsonb_build_object('fr', 'Bonjour, je suis NEA, l''assistant ONEAD. Je peux vous renseigner sur vos factures, les coupures d''eau, un branchement, les contacts… Posez votre question.', 'en', 'Hello, I''m NEA, the ONEAD assistant. I can help you with bills, water cuts, a new connection, contacts… Ask your question.', 'ar', 'مرحباً، أنا NEA، مساعد ONEAD. يمكنني مساعدتك بخصوص الفواتير، انقطاع الماء، التوصيل الجديد، وسائل الاتصال… اطرح سؤالك.') else assistant_accueil end
 where id = 1;

delete from public.page_text where cle like 'assistant.%';
