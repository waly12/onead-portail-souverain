-- 0008 — Page « À propos » administrable.
--   - public.mission   : cartes « Nos missions »
--   - public.valeur    : cartes « Nos valeurs »
--   - public.page_text : textes d'interface modifiables, par clé (jsonb i18n)
-- Même modèle que les tables de contenu de 0001. Idempotent.

-- Missions
create table if not exists public.mission (
  id           uuid primary key default gen_random_uuid(),
  titre        jsonb not null default '{}'::jsonb,
  description  jsonb not null default '{}'::jsonb,
  icone        text,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

-- Valeurs
create table if not exists public.valeur (
  id           uuid primary key default gen_random_uuid(),
  titre        jsonb not null default '{}'::jsonb,
  description  jsonb not null default '{}'::jsonb,
  icone        text,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

-- Textes de page : cle = identifiant stable utilisé par le code (ex. "about.hero.title"),
-- libelle = nom affiché en régie, groupe = page ou section, valeur = {fr, ar, en}.
-- Une langue vide affiche la traduction par défaut.
create table if not exists public.page_text (
  id           uuid primary key default gen_random_uuid(),
  cle          text not null unique,
  libelle      text,
  groupe       text,
  valeur       jsonb not null default '{}'::jsonb,
  ordre        int  not null default 0,
  owner_id     uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  deleted_at   timestamptz
);

-- Index, triggers et RLS, comme les contenus de 0001
do $$
declare t text;
begin
  foreach t in array array['mission','valeur','page_text'] loop
    execute format('create index if not exists %I on public.%I (deleted_at);', t||'_deleted_idx', t);
    execute format('create index if not exists %I on public.%I (ordre);',      t||'_ordre_idx',   t);
    execute format('create index if not exists %I on public.%I (owner_id);',   t||'_owner_idx',   t);

    execute format('drop trigger if exists tg_ins on public.%I; create trigger tg_ins before insert on public.%I for each row execute function public.tg_row_insert();', t, t);
    execute format('drop trigger if exists tg_upd on public.%I; create trigger tg_upd before update on public.%I for each row execute function public.tg_row_update();', t, t);

    execute format('alter table public.%I enable row level security;', t);

    execute format('drop policy if exists %I on public.%I;', t||'_read', t);
    execute format('create policy %I on public.%I for select using (true);', t||'_read', t);

    execute format('drop policy if exists %I on public.%I;', t||'_insert', t);
    execute format($p$create policy %I on public.%I for insert to authenticated
      with check (public.is_admin() or owner_id = auth.uid());$p$, t||'_insert', t);

    execute format('drop policy if exists %I on public.%I;', t||'_update', t);
    execute format($p$create policy %I on public.%I for update to authenticated
      using (public.is_admin() or owner_id = auth.uid())
      with check (public.is_admin() or owner_id = auth.uid());$p$, t||'_update', t);

    execute format('drop policy if exists %I on public.%I;', t||'_delete', t);
    execute format($p$create policy %I on public.%I for delete to authenticated
      using (public.is_admin() or owner_id = auth.uid());$p$, t||'_delete', t);
  end loop;
end $$;

-- Contenu initial, inséré uniquement si les tables sont vides.
-- Missions
insert into public.mission (titre, description, icone, ordre)
select * from (values
  ('{"fr":"Production d''eau potable","ar":"إنتاج مياه الشرب","en":"Drinking-water production"}'::jsonb,
   '{"fr":"Exploitation de 11 stations de pompage, 3 châteaux d''eau et de l''usine de dessalement de Doraleh (45 000 m³/jour).","ar":"استغلال 11 محطة ضخ، و3 خزانات مائية علوية، ومحطة تحلية المياه بدوراليه (45 000 م³ يوميًا).","en":"Operation of 11 pumping stations, 3 water towers and the Doraleh desalination plant (45,000 m³/day)."}'::jsonb,
   'droplet', 1),
  ('{"fr":"Distribution réseau","ar":"التوزيع عبر الشبكة","en":"Network distribution"}'::jsonb,
   '{"fr":"Gestion de plus de 600 km de réseau de distribution pour acheminer l''eau potable dans les 7 régions du pays.","ar":"تدبير أكثر من 600 كلم من شبكة التوزيع لإيصال مياه الشرب إلى مناطق البلاد السبع.","en":"Management of more than 600 km of distribution network to deliver drinking water across the country''s 7 regions."}'::jsonb,
   'target', 2),
  ('{"fr":"Qualité & Conformité OMS","ar":"الجودة والمطابقة لمعايير الصحة العالمية","en":"Quality & WHO Compliance"}'::jsonb,
   '{"fr":"Analyses bactériologiques et physicochimiques régulières. Conformité aux normes internationales de l''OMS.","ar":"تحاليل بكتريولوجية وفيزيوكيميائية منتظمة، ومطابقة للمعايير الدولية لمنظمة الصحة العالمية.","en":"Regular bacteriological and physico-chemical testing. Compliance with WHO international standards."}'::jsonb,
   'shield', 3),
  ('{"fr":"Gestion clientèle","ar":"تدبير الزبناء","en":"Customer management"}'::jsonb,
   '{"fr":"Service commercial, facturation, recouvrement et gestion des contrats pour environ 57 083 abonnés.","ar":"المصلحة التجارية، والفوترة، والتحصيل، وتدبير العقود لفائدة حوالي 57 083 مشترك.","en":"Sales, billing, collection and contract management for around 57,083 subscribers."}'::jsonb,
   'users', 4),
  ('{"fr":"Assainissement","ar":"التطهير","en":"Sanitation"}'::jsonb,
   '{"fr":"Collecte et traitement des eaux usées via les stations d''épuration de Douda (80 000 éq.-hab.) et Balbala.","ar":"جمع ومعالجة المياه العادمة عبر محطتي التصفية بدودا (80 000 معادل-ساكن) وبلبلا.","en":"Collection and treatment of wastewater via the Douda (80,000 PE) and Balbala treatment plants."}'::jsonb,
   'building2', 5),
  ('{"fr":"Modernisation (ONEAD 2035)","ar":"التحديث (أونياد 2035)","en":"Modernisation (ONEAD 2035)"}'::jsonb,
   '{"fr":"Transformation stratégique avec Veolia/Seureca : digitalisation, réduction des pertes, renforcement des capacités.","ar":"تحوّل استراتيجي بشراكة مع Veolia/Seureca: الرقمنة، وتقليص الضياعات، وتقوية القدرات.","en":"Strategic transformation with Veolia/Seureca: digitalisation, loss reduction and capacity building."}'::jsonb,
   'award', 6)
) as v(titre, description, icone, ordre)
where not exists (select 1 from public.mission);

-- Valeurs
insert into public.valeur (titre, description, icone, ordre)
select * from (values
  ('{"fr":"Service public","ar":"المرفق العمومي","en":"Public service"}'::jsonb,
   '{"fr":"L''eau est un droit fondamental pour chaque citoyen djiboutien.","ar":"الماء حق أساسي لكل مواطن جيبوتي.","en":"Water is a fundamental right for every Djiboutian citizen."}'::jsonb,
   'droplet', 1),
  ('{"fr":"Transparence","ar":"الشفافية","en":"Transparency"}'::jsonb,
   '{"fr":"Facturation claire, données accessibles, relation de confiance.","ar":"فوترة واضحة، ومعطيات متاحة، وعلاقة ثقة.","en":"Clear billing, accessible data, a relationship of trust."}'::jsonb,
   'shield', 2),
  ('{"fr":"Durabilité","ar":"الاستدامة","en":"Sustainability"}'::jsonb,
   '{"fr":"Dessalement, réutilisation des eaux, protection de l''environnement.","ar":"تحلية المياه، وإعادة استعمال المياه، وحماية البيئة.","en":"Desalination, water reuse and environmental protection."}'::jsonb,
   'globe', 3),
  ('{"fr":"Innovation","ar":"الابتكار","en":"Innovation"}'::jsonb,
   '{"fr":"ONEAD Mobile, digitalisation, contrat AEX avec Veolia.","ar":"تطبيق أونياد للهاتف، والرقمنة، وعقد المساعدة على الاستغلال مع Veolia.","en":"ONEAD Mobile, digitalisation and the AEX contract with Veolia."}'::jsonb,
   'zap', 4)
) as v(titre, description, icone, ordre)
where not exists (select 1 from public.valeur);

-- Textes de la page « À propos » ; cle unique, donc pas de doublon en cas de réexécution.
insert into public.page_text (cle, libelle, groupe, valeur, ordre) values
  ('about.hero.title',       'À propos — Titre (hero)',        'apropos',
   '{"fr":"À propos de l''ONEAD","ar":"عن أونياد","en":"About ONEAD"}'::jsonb, 1),
  ('about.hero.subtitle',    'À propos — Sous-titre (hero)',   'apropos',
   '{"fr":"{nom} — Au service des citoyens djiboutiens depuis 2006.","ar":"{nom} — في خدمة المواطنين الجيبوتيين منذ سنة 2006.","en":"{nom} — Serving Djiboutian citizens since 2006."}'::jsonb, 2),
  ('about.history.title',    'À propos — Titre « Notre histoire »', 'apropos',
   '{"fr":"Notre histoire","ar":"تاريخنا","en":"Our history"}'::jsonb, 3),
  ('about.cards.siege',      'À propos — Libellé « Siège »',   'apropos',
   '{"fr":"Siège social","ar":"المقر الاجتماعي","en":"Head office"}'::jsonb, 4),
  ('about.cards.statut',     'À propos — Libellé « Statut »',  'apropos',
   '{"fr":"Statut juridique","ar":"الوضع القانوني","en":"Legal status"}'::jsonb, 5),
  ('about.cards.direction',  'À propos — Libellé « Direction »', 'apropos',
   '{"fr":"Direction Générale","ar":"الإدارة العامة","en":"General Management"}'::jsonb, 6),
  ('about.cards.tutelle',    'À propos — Libellé « Tutelle »', 'apropos',
   '{"fr":"Tutelle","ar":"الوصاية","en":"Supervision"}'::jsonb, 7),
  ('about.cards.app',        'À propos — Libellé « App »',     'apropos',
   '{"fr":"App Mobile","ar":"تطبيق الهاتف","en":"Mobile App"}'::jsonb, 8),
  ('about.dgMessage.title',  'À propos — Titre « Mot du DG »', 'apropos',
   '{"fr":"Le Mot du Directeur Général","ar":"كلمة المدير العام","en":"A word from the Director General"}'::jsonb, 9),
  ('about.structure.title',  'À propos — Titre « Structure »', 'apropos',
   '{"fr":"Structure organisationnelle","ar":"الهيكل التنظيمي","en":"Organisational structure"}'::jsonb, 10),
  ('about.missions.title',   'À propos — Titre « Nos missions »', 'apropos',
   '{"fr":"Nos missions","ar":"مهامنا","en":"Our missions"}'::jsonb, 11),
  ('about.values.title',     'À propos — Titre « Nos valeurs »',  'apropos',
   '{"fr":"Nos valeurs","ar":"قيمنا","en":"Our values"}'::jsonb, 12)
on conflict (cle) do nothing;
