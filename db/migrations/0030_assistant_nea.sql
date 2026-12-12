-- 0030 — Assistant NEA entièrement administrable.
--   assistant_reponse : base de réponses (question type, mots-clés, réponse, bouton, bouton rapide) en FR / EN / AR.
--   site_settings     : activation, message « je ne sais pas » et texte du champ de saisie.
-- Repères remplacés à l'affichage par la fiche Identité : {telephone}, {email}, {siege}.
-- Contenu de départ : réponses publiées et réponses à valider (brouillons).
-- Idempotent.

create or replace function public.est_compte_regie()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.user_id = auth.uid());
$$;

create table if not exists public.assistant_reponse (
  id             uuid primary key default gen_random_uuid(),
  categorie      text not null default 'general',
  question       jsonb not null default '{}'::jsonb,
  mots_cles      jsonb not null default '{}'::jsonb,
  reponse        jsonb not null default '{}'::jsonb,
  lien_libelle   jsonb not null default '{}'::jsonb,
  lien_url       text,
  rapide         boolean not null default false,
  rapide_libelle jsonb not null default '{}'::jsonb,
  statut         text not null default 'brouillon' check (statut in ('brouillon','publie','archive')),
  ordre          int  not null default 0,
  owner_id       uuid references auth.users(id) on delete set null,
  created_by     uuid references auth.users(id) on delete set null,
  updated_by     uuid references auth.users(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  deleted_at     timestamptz
);

create index if not exists assistant_reponse_deleted_idx on public.assistant_reponse (deleted_at);
create index if not exists assistant_reponse_owner_idx   on public.assistant_reponse (owner_id);
create index if not exists assistant_reponse_ordre_idx   on public.assistant_reponse (ordre);

drop trigger if exists tg_ins on public.assistant_reponse;
create trigger tg_ins before insert on public.assistant_reponse for each row execute function public.tg_row_insert();
drop trigger if exists tg_upd on public.assistant_reponse;
create trigger tg_upd before update on public.assistant_reponse for each row execute function public.tg_row_update();

alter table public.assistant_reponse enable row level security;

drop policy if exists assistant_reponse_read on public.assistant_reponse;
create policy assistant_reponse_read on public.assistant_reponse for select
  using ((deleted_at is null and statut = 'publie') or (select public.est_compte_regie()));

drop policy if exists assistant_reponse_insert on public.assistant_reponse;
create policy assistant_reponse_insert on public.assistant_reponse for insert to authenticated
  with check (public.is_admin() or owner_id = auth.uid());

drop policy if exists assistant_reponse_update on public.assistant_reponse;
create policy assistant_reponse_update on public.assistant_reponse for update to authenticated
  using (public.is_admin() or owner_id = auth.uid())
  with check (public.is_admin() or owner_id = auth.uid());

drop policy if exists assistant_reponse_delete on public.assistant_reponse;
create policy assistant_reponse_delete on public.assistant_reponse for delete to authenticated
  using (public.is_admin() or owner_id = auth.uid());

-- Réglages
alter table public.site_settings
  add column if not exists assistant_actif  boolean not null default true,
  add column if not exists assistant_repli  jsonb not null default '{}'::jsonb,
  add column if not exists assistant_saisie jsonb not null default '{}'::jsonb;

update public.site_settings
   set assistant_repli = case when assistant_repli = '{}'::jsonb then jsonb_build_object(
         'fr', 'Je ne connais pas encore la réponse à cette question et je préfère ne pas vous induire en erreur. Contactez l''ONEAD au {telephone} ou par e-mail à {email}.',
         'en', 'I don''t know the answer to that yet and I''d rather not mislead you. Please contact ONEAD at {telephone} or by e-mail at {email}.',
         'ar', 'لا أعرف بعد إجابة هذا السؤال، وأفضّل ألا أضلّلك. يرجى الاتصال بـ ONEAD على {telephone} أو عبر البريد {email}.')
         else assistant_repli end,
       assistant_saisie = case when assistant_saisie = '{}'::jsonb then jsonb_build_object(
         'fr', 'Votre question…', 'en', 'Your question…', 'ar', 'سؤالك…')
         else assistant_saisie end
 where id = 1;

-- Contenu de départ (uniquement si la base de réponses est vide)
insert into public.assistant_reponse
  (ordre, categorie, statut, rapide, rapide_libelle, question, mots_cles, reponse, lien_libelle, lien_url)
select (e->>'ordre')::int, e->>'cat', e->>'statut', coalesce((e->>'rapide')::boolean, false),
       coalesce(e->'rl', '{}'::jsonb), e->'q', e->'k', e->'r', coalesce(e->'ll', '{}'::jsonb), e->>'url'
from jsonb_array_elements($seed$[
{"ordre":1,"cat":"facturation","statut":"publie","rapide":true,
 "rl":{"fr":"Facturation","en":"Billing","ar":"الفوترة"},
 "q":{"fr":"Comment payer ma facture ?","en":"How do I pay my bill?","ar":"كيف أدفع فاتورتي؟"},
 "k":{"fr":"factur, payer, paiement, regler, montant, dette, d-money, dmoney, cac pay","en":"bill, pay, payment, amount, invoice","ar":"فاتور, دفع, أدفع, مبلغ, تسديد"},
 "r":{"fr":"Vous pouvez régler votre facture aux agences ONEAD, via l'application ONEAD Mobile, ou par les moyens de paiement mobile disponibles. Pour toute question sur un montant, contactez le service clientèle au {telephone}.","en":"You can pay your bill at ONEAD agencies, through the ONEAD Mobile app, or via available mobile payment methods. For any question about an amount, call customer service at {telephone}.","ar":"يمكنك تسديد فاتورتك في وكالات ONEAD، عبر تطبيق ONEAD Mobile، أو بوسائل الدفع عبر الهاتف المتاحة. لأي استفسار عن مبلغ، اتصل بخدمة العملاء على {telephone}."}},
{"ordre":2,"cat":"coupures","statut":"publie","rapide":true,
 "rl":{"fr":"Coupure d'eau","en":"Water cut","ar":"انقطاع الماء"},
 "q":{"fr":"Pourquoi je n'ai pas d'eau ?","en":"Why is there no water?","ar":"لماذا لا يوجد ماء؟"},
 "k":{"fr":"coupur, pas d'eau, plus d'eau, manque d'eau, interrupt, revient, retablir, quand l'eau, travaux","en":"cut, no water, outage, come back, works, interruption","ar":"انقطاع, لا يوجد ماء, لا ماء, متى يعود, أعمال"},
 "r":{"fr":"Pour savoir s'il y a une coupure ou des travaux dans votre quartier, consultez la carte du réseau sur la page d'accueil : cliquez sur votre zone pour voir son état en direct et les travaux en cours. L'onglet Info-Réseau des actualités liste aussi les interruptions programmées.","en":"To check for a cut or works in your area, see the network map on the home page: click your zone to view its live status and current works. The Network-Info tab also lists planned interruptions.","ar":"لمعرفة وجود انقطاع أو أعمال في حيّك، اطّلع على خريطة الشبكة في الصفحة الرئيسية: انقر على منطقتك لرؤية حالتها مباشرةً والأعمال الجارية. كما يعرض تبويب معلومات الشبكة الانقطاعات المبرمجة."},
 "ll":{"fr":"Voir l'info-réseau","en":"Network info","ar":"معلومات الشبكة"},"url":"/info-reseau"},
{"ordre":3,"cat":"branchement","statut":"publie","rapide":true,
 "rl":{"fr":"Nouveau branchement","en":"New connection","ar":"توصيل جديد"},
 "q":{"fr":"Comment obtenir un branchement ?","en":"How do I get a connection?","ar":"كيف أحصل على توصيل؟"},
 "k":{"fr":"branchement, raccord, nouveau compteur, abonnement, s'abonner, installer","en":"connection, connect, new meter, subscribe, hookup","ar":"توصيل, اشتراك, عداد جديد, ربط"},
 "r":{"fr":"Pour un nouveau branchement ou abonnement, présentez-vous à une agence ONEAD avec une pièce d'identité et un justificatif de domicile. Le service commercial vous indiquera les frais et la démarche. Renseignements : {telephone}.","en":"For a new connection or subscription, visit an ONEAD agency with an ID and proof of address. The commercial service will explain the fees and steps. Info: {telephone}.","ar":"للحصول على توصيل أو اشتراك جديد، توجّه إلى وكالة ONEAD ببطاقة هوية وإثبات سكن. سيرشدك القسم التجاري إلى الرسوم والإجراءات. للاستعلام: {telephone}."}},
{"ordre":4,"cat":"urgence","statut":"publie",
 "q":{"fr":"Comment signaler une fuite ?","en":"How do I report a leak?","ar":"كيف أبلّغ عن تسرّب؟"},
 "k":{"fr":"fuite, urgence, urgent, canalisation, casse, inondation, signaler","en":"leak, emergency, urgent, pipe, burst, report, flood","ar":"تسرب, طارئ, عاجل, قناة, كسر, تبليغ"},
 "r":{"fr":"En cas de fuite ou d'urgence sur le réseau, signalez-le au plus vite à l'ONEAD au {telephone}. Précisez le lieu exact pour une intervention rapide.","en":"In case of a leak or network emergency, report it to ONEAD right away at {telephone}, stating the exact location for a fast response.","ar":"في حال تسرّب أو طارئ على الشبكة، أبلغ ONEAD فوراً على {telephone} مع تحديد المكان بدقة لتدخل سريع."}},
{"ordre":5,"cat":"agences","statut":"publie",
 "q":{"fr":"Où se trouvent vos agences et quels sont les horaires ?","en":"Where are your agencies and what are the opening hours?","ar":"أين توجد وكالاتكم وما هي أوقات العمل؟"},
 "k":{"fr":"horaire, ouvert, ouverture, agence, adresse, siege, ou aller, guichet, bureau","en":"hours, open, agency, address, headquarter, where, office","ar":"توقيت, مفتوح, وكالة, عنوان, مقر, أين"},
 "r":{"fr":"Le siège de l'ONEAD se situe : {siege}. Pour les horaires et l'agence la plus proche, contactez le {telephone}.","en":"ONEAD headquarters: {siege}. For opening hours and the nearest agency, call {telephone}.","ar":"مقر ONEAD: {siege}. لمعرفة التوقيت وأقرب وكالة، اتصل على {telephone}."}},
{"ordre":6,"cat":"reclamation","statut":"publie",
 "q":{"fr":"Comment faire une réclamation ?","en":"How do I make a complaint?","ar":"كيف أقدّم شكوى؟"},
 "k":{"fr":"reclam, plainte, probleme facture, erreur, contest, litige","en":"complaint, error, dispute, wrong bill","ar":"شكوى, خطأ, اعتراض, مشكلة فاتورة"},
 "r":{"fr":"Pour une réclamation, adressez-vous au service clientèle de l'ONEAD au {telephone} ou par e-mail à {email}, en précisant votre numéro d'abonné.","en":"For a complaint, contact ONEAD customer service at {telephone} or by e-mail at {email}, stating your subscriber number.","ar":"لتقديم شكوى، تواصل مع خدمة العملاء على {telephone} أو عبر {email} مع ذكر رقم اشتراكك."}},
{"ordre":7,"cat":"contact","statut":"publie","rapide":true,
 "rl":{"fr":"Contact","en":"Contact","ar":"اتصال"},
 "q":{"fr":"Comment vous contacter ?","en":"How can I contact you?","ar":"كيف أتواصل معكم؟"},
 "k":{"fr":"contact, joindre, telephone, numero, appeler, email, mail, ecrire","en":"contact, reach, phone, number, call, email, mail","ar":"اتصال, هاتف, رقم, بريد, تواصل"},
 "r":{"fr":"Vous pouvez joindre l'ONEAD par téléphone au {telephone}, par e-mail à {email}, ou au siège : {siege}.","en":"You can reach ONEAD by phone at {telephone}, by e-mail at {email}, or at headquarters: {siege}.","ar":"يمكنك التواصل مع ONEAD هاتفياً على {telephone}، أو عبر البريد {email}، أو في المقر: {siege}."},
 "ll":{"fr":"Page contact","en":"Contact page","ar":"صفحة الاتصال"},"url":"/contact"},
{"ordre":8,"cat":"institution","statut":"publie",
 "q":{"fr":"Qu'est-ce que l'ONEAD ?","en":"What is ONEAD?","ar":"ما هو ONEAD؟"},
 "k":{"fr":"onead, qui etes, c'est quoi, office, mission, role","en":"onead, who are, what is, office, mission, role","ar":"onead, من أنتم, ما هو, المكتب, مهمة"},
 "r":{"fr":"L'ONEAD (Office National de l'Eau et de l'Assainissement de Djibouti) assure la production, la distribution de l'eau potable et l'assainissement en République de Djibouti.","en":"ONEAD (National Office of Water and Sanitation of Djibouti) handles the production and distribution of drinking water and sanitation in the Republic of Djibouti.","ar":"ONEAD (المكتب الوطني للماء والصرف الصحي في جيبوتي) يتولّى إنتاج وتوزيع ماء الشرب والصرف الصحي في جمهورية جيبوتي."},
 "ll":{"fr":"À propos de l'ONEAD","en":"About ONEAD","ar":"عن ONEAD"},"url":"/a-propos"},
{"ordre":9,"cat":"conversation","statut":"publie",
 "q":{"fr":"Bonjour","en":"Hello","ar":"مرحبا"},
 "k":{"fr":"bonjour, salut, bonsoir, coucou, hello","en":"hello, hi, hey, good morning, good evening","ar":"مرحبا, السلام, أهلا, صباح, مساء"},
 "r":{"fr":"Bonjour ! Comment puis-je vous aider ? Vous pouvez me poser une question sur les factures, les coupures, un branchement ou les contacts.","en":"Hello! How can I help? Ask me about bills, water cuts, a connection or contacts.","ar":"مرحباً! كيف يمكنني مساعدتك؟ اسألني عن الفواتير، الانقطاع، التوصيل أو وسائل الاتصال."}},
{"ordre":10,"cat":"conversation","statut":"publie",
 "q":{"fr":"Merci","en":"Thank you","ar":"شكرا"},
 "k":{"fr":"merci, parfait, super","en":"thank, thanks, great, perfect","ar":"شكرا, ممتاز"},
 "r":{"fr":"Avec plaisir. Une autre question ?","en":"You're welcome. Any other question?","ar":"بكل سرور. هل من سؤال آخر؟"}},

{"ordre":11,"cat":"facturation","statut":"brouillon",
 "q":{"fr":"Comment lire ma facture ?","en":"How do I read my bill?","ar":"كيف أقرأ فاتورتي؟"},
 "k":{"fr":"lire facture, comprendre, detail, explication, ligne, rubrique","en":"read bill, understand, detail, explain, line","ar":"قراءة الفاتورة, فهم, تفاصيل, شرح"},
 "r":{"fr":"Votre facture indique votre numéro d'abonné, la période, les index de votre compteur, le volume consommé et le montant à payer. Pour toute explication sur une ligne, le service clientèle vous répond au {telephone}.","en":"Your bill shows your subscriber number, the period, your meter readings, the volume used and the amount due. For any explanation of a line, customer service can help at {telephone}.","ar":"تتضمّن فاتورتك رقم الاشتراك والفترة وقراءات العداد والكمية المستهلكة والمبلغ المستحق. لأي توضيح، تواصل مع خدمة العملاء على {telephone}."}},
{"ordre":12,"cat":"facturation","statut":"brouillon",
 "q":{"fr":"Ma facture est anormalement élevée, que faire ?","en":"My bill is unusually high, what should I do?","ar":"فاتورتي مرتفعة بشكل غير عادي، ماذا أفعل؟"},
 "k":{"fr":"trop cher, elevee, anormal, hausse, surconsommation, gros montant, augmente","en":"too high, expensive, unusual, increase, overconsumption","ar":"مرتفعة, غالية, غير عادي, زيادة, استهلاك مفرط"},
 "r":{"fr":"Une facture élevée vient souvent d'une fuite après le compteur. Fermez tous vos robinets et regardez si le compteur tourne encore : si oui, il y a une fuite chez vous. Si rien ne bouge, contactez le service clientèle au {telephone} avec votre numéro d'abonné pour vérifier le relevé.","en":"A high bill often comes from a leak after the meter. Turn off all taps and check whether the meter still turns: if it does, there is a leak in your home. If nothing moves, call customer service at {telephone} with your subscriber number to check the reading.","ar":"غالباً ما تنتج الفاتورة المرتفعة عن تسرّب بعد العداد. أغلق جميع الصنابير وتحقّق مما إذا كان العداد لا يزال يدور: إذا كان كذلك فهناك تسرّب في منزلك. وإلا فاتصل بخدمة العملاء على {telephone} مع رقم اشتراكك للتحقق من القراءة."}},
{"ordre":13,"cat":"facturation","statut":"brouillon",
 "q":{"fr":"Je n'arrive pas à payer ma facture","en":"I can't pay my bill","ar":"لا أستطيع دفع فاتورتي"},
 "k":{"fr":"difficulte, echelonner, echeancier, retard, impaye, delai de paiement, plusieurs fois","en":"difficulty, instalment, payment plan, late, unpaid, delay","ar":"صعوبة, تقسيط, تأخير, غير مدفوعة, مهلة"},
 "r":{"fr":"En cas de difficulté de paiement, contactez rapidement le service clientèle au {telephone} ou rendez-vous en agence avec votre facture : une solution adaptée peut être étudiée avec vous.","en":"If you have trouble paying, contact customer service quickly at {telephone} or visit an agency with your bill: a suitable solution can be discussed with you.","ar":"في حال صعوبة الدفع، تواصل بسرعة مع خدمة العملاء على {telephone} أو توجّه إلى وكالة مع فاتورتك لدراسة حل مناسب معك."}},
{"ordre":14,"cat":"facturation","statut":"brouillon",
 "q":{"fr":"Quels sont les tarifs de l'eau ?","en":"What are the water rates?","ar":"ما هي تعريفات الماء؟"},
 "k":{"fr":"tarif, prix, cout, combien coute, prix du m3, grille","en":"rate, price, cost, how much, tariff","ar":"تعريفة, سعر, تكلفة, كم يكلف"},
 "r":{"fr":"Les tarifs de l'eau et de l'assainissement sont fixés par la réglementation en vigueur. Pour connaître le tarif applicable à votre abonnement, contactez le service clientèle au {telephone}.","en":"Water and sanitation rates are set by current regulations. To find out the rate for your subscription, call customer service at {telephone}.","ar":"تُحدَّد تعريفات الماء والصرف الصحي وفق التنظيم المعمول به. لمعرفة التعريفة المطبّقة على اشتراكك، اتصل بخدمة العملاء على {telephone}."},
 "ll":{"fr":"Nos services","en":"Our services","ar":"خدماتنا"},"url":"/services"},
{"ordre":15,"cat":"compteur","statut":"brouillon",
 "q":{"fr":"Quand mon compteur est-il relevé ?","en":"When is my meter read?","ar":"متى تتم قراءة عدادي؟"},
 "k":{"fr":"releve, index, lecture compteur, agent releveur, passage","en":"reading, meter reading, index, reader visit","ar":"قراءة العداد, مؤشر, زيارة"},
 "r":{"fr":"Votre compteur est relevé périodiquement par un agent de l'ONEAD. Laissez-le accessible et lisible. Pour connaître la date du prochain passage, contactez le {telephone}.","en":"Your meter is read periodically by an ONEAD agent. Keep it accessible and readable. To find out the next visit date, call {telephone}.","ar":"تتم قراءة عدادك دورياً من قبل عون من ONEAD. يرجى إبقاؤه في متناول اليد وواضحاً. لمعرفة موعد الزيارة القادمة، اتصل على {telephone}."}},
{"ordre":16,"cat":"compteur","statut":"brouillon",
 "q":{"fr":"Mon compteur est bloqué ou abîmé","en":"My meter is stuck or damaged","ar":"عدادي متوقف أو تالف"},
 "k":{"fr":"compteur bloque, compteur casse, compteur abime, defectueux, ne tourne pas, panne compteur","en":"meter stuck, broken meter, faulty, damaged, not turning","ar":"عداد متوقف, عداد معطل, تالف, لا يدور"},
 "r":{"fr":"Ne tentez pas de réparer ou de déplacer le compteur vous-même. Signalez le problème au {telephone} avec votre numéro d'abonné : un agent viendra le vérifier.","en":"Don't try to repair or move the meter yourself. Report the problem at {telephone} with your subscriber number: an agent will come and check it.","ar":"لا تحاول إصلاح العداد أو نقله بنفسك. أبلغ عن المشكلة على {telephone} مع رقم اشتراكك وسيأتي عون للتحقق منه."}},
{"ordre":17,"cat":"compteur","statut":"brouillon",
 "q":{"fr":"J'ai une fuite chez moi, après le compteur","en":"I have a leak at home, after the meter","ar":"لدي تسرّب في منزلي بعد العداد"},
 "k":{"fr":"fuite maison, fuite chez moi, robinet qui coule, chasse d'eau, plombier, apres compteur","en":"leak at home, dripping tap, toilet leak, plumber, after the meter","ar":"تسرب في المنزل, صنبور, مرحاض, سباك, بعد العداد"},
 "r":{"fr":"Les installations situées après le compteur sont à la charge de l'abonné : faites intervenir un plombier. En attendant, fermez le robinet d'arrêt pour limiter la perte d'eau et le montant de votre facture.","en":"Installations after the meter are the subscriber's responsibility: call a plumber. Meanwhile, close the stop valve to limit water loss and your bill.","ar":"المنشآت الواقعة بعد العداد من مسؤولية المشترك: استعن بسبّاك. وفي الأثناء، أغلق صمام الإيقاف للحد من ضياع الماء ومن قيمة الفاتورة."}},
{"ordre":18,"cat":"coupures","statut":"brouillon",
 "q":{"fr":"J'ai peu de pression au robinet","en":"I have low water pressure","ar":"ضغط الماء ضعيف عندي"},
 "k":{"fr":"pression, faible debit, peu d'eau, filet d'eau, coule mal","en":"pressure, low flow, weak flow, trickle","ar":"ضغط, ضعيف, تدفق ضعيف"},
 "r":{"fr":"Une baisse de pression peut venir de travaux ou d'une forte demande dans votre zone. Consultez l'Info-Réseau. Si le problème dure ou ne touche que votre logement, contactez le {telephone}.","en":"Low pressure can be caused by works or high demand in your area. Check Network Info. If it persists or only affects your home, call {telephone}.","ar":"قد يعود ضعف الضغط إلى أعمال أو طلب مرتفع في منطقتك. اطّلع على معلومات الشبكة. وإذا استمرت المشكلة أو اقتصرت على منزلك، اتصل على {telephone}."},
 "ll":{"fr":"Voir l'info-réseau","en":"Network info","ar":"معلومات الشبكة"},"url":"/info-reseau"},
{"ordre":19,"cat":"qualite","statut":"brouillon",
 "q":{"fr":"L'eau du robinet est-elle potable ?","en":"Is tap water safe to drink?","ar":"هل ماء الحنفية صالح للشرب؟"},
 "k":{"fr":"potable, boire, qualite, sain, analyse, controle","en":"drinkable, safe, drink, quality, tested","ar":"صالح للشرب, شرب, جودة, تحليل"},
 "r":{"fr":"Oui. L'eau distribuée par l'ONEAD fait l'objet de contrôles réguliers de qualité. En cas de doute sur l'eau de votre robinet, contactez le {telephone}.","en":"Yes. Water supplied by ONEAD is regularly quality-tested. If you have doubts about your tap water, call {telephone}.","ar":"نعم. يخضع الماء الذي يوزّعه ONEAD لمراقبة منتظمة للجودة. وفي حال الشك في ماء حنفيتك، اتصل على {telephone}."}},
{"ordre":20,"cat":"qualite","statut":"brouillon",
 "q":{"fr":"Mon eau a une couleur, un goût ou une odeur inhabituels","en":"My water has an unusual colour, taste or smell","ar":"لون الماء أو طعمه أو رائحته غير عادية"},
 "k":{"fr":"couleur, trouble, marron, jaune, gout, odeur, sale, boue","en":"colour, color, cloudy, brown, taste, smell, dirty","ar":"لون, عكر, طعم, رائحة, متسخ"},
 "r":{"fr":"Laissez couler l'eau quelques minutes, surtout après une coupure ou des travaux. Si le problème persiste, signalez-le au {telephone} en précisant votre adresse.","en":"Let the water run for a few minutes, especially after a cut or works. If the problem persists, report it at {telephone} with your address.","ar":"اترك الماء يجري بضع دقائق، خاصة بعد انقطاع أو أعمال. وإذا استمرت المشكلة، أبلغ عنها على {telephone} مع ذكر عنوانك."}},
{"ordre":21,"cat":"abonnement","statut":"brouillon",
 "q":{"fr":"Je déménage : comment résilier ou transférer mon abonnement ?","en":"I'm moving: how do I cancel or transfer my subscription?","ar":"سأنتقل: كيف ألغي اشتراكي أو أنقله؟"},
 "k":{"fr":"demenage, demenagement, resilier, resiliation, arreter abonnement, transfert, quitter logement","en":"moving, move out, cancel, terminate, transfer","ar":"انتقال, إلغاء, فسخ, نقل الاشتراك"},
 "r":{"fr":"Avant de partir, rendez-vous dans une agence ONEAD avec votre pièce d'identité et votre dernière facture pour faire relever le compteur et clôturer ou transférer votre abonnement. Renseignements : {telephone}.","en":"Before you leave, visit an ONEAD agency with your ID and latest bill to have the meter read and close or transfer your subscription. Info: {telephone}.","ar":"قبل المغادرة، توجّه إلى وكالة ONEAD ببطاقة هويتك وآخر فاتورة لقراءة العداد وإغلاق اشتراكك أو نقله. للاستعلام: {telephone}."}},
{"ordre":22,"cat":"abonnement","statut":"brouillon",
 "q":{"fr":"Comment changer le titulaire de l'abonnement ?","en":"How do I change the account holder?","ar":"كيف أغيّر صاحب الاشتراك؟"},
 "k":{"fr":"titulaire, changer de nom, mutation, nouveau proprietaire, locataire, heritier","en":"holder, change name, new owner, tenant, transfer name","ar":"صاحب الاشتراك, تغيير الاسم, مالك جديد, مستأجر"},
 "r":{"fr":"Le changement de titulaire se fait en agence, avec les pièces d'identité et un justificatif d'occupation du logement. Le service commercial vous indiquera les documents exacts au {telephone}.","en":"A change of account holder is done at an agency, with ID documents and proof of occupancy. The commercial service will tell you the exact documents at {telephone}.","ar":"يتم تغيير صاحب الاشتراك في الوكالة ببطاقات الهوية وما يثبت شغل المسكن. سيحدّد لك القسم التجاري الوثائق المطلوبة على {telephone}."}},
{"ordre":23,"cat":"assainissement","statut":"brouillon",
 "q":{"fr":"Un égout est bouché ou déborde","en":"A sewer is blocked or overflowing","ar":"مجرى الصرف مسدود أو يفيض"},
 "k":{"fr":"egout, bouche, deborde, regard, eaux usees, mauvaise odeur rue, assainissement","en":"sewer, blocked, overflow, manhole, wastewater, sanitation","ar":"صرف صحي, مسدود, فيضان, مياه مستعملة"},
 "r":{"fr":"Signalez tout égout bouché ou débordement au {telephone} en précisant l'adresse exacte. Ne retirez pas vous-même les plaques de regard.","en":"Report any blocked or overflowing sewer at {telephone}, giving the exact address. Do not remove manhole covers yourself.","ar":"أبلغ عن أي انسداد أو فيضان في الصرف الصحي على {telephone} مع ذكر العنوان بدقة. لا تنزع أغطية البالوعات بنفسك."}},
{"ordre":24,"cat":"assainissement","statut":"brouillon",
 "q":{"fr":"Comment faire vidanger ma fosse septique ?","en":"How do I get my septic tank emptied?","ar":"كيف أفرغ خزان الصرف الصحي؟"},
 "k":{"fr":"vidange, fosse septique, fosse, camion, pompage, vider","en":"septic tank, empty, emptying, pumping, truck","ar":"تفريغ, خزان صرف, حفرة, شاحنة"},
 "r":{"fr":"Pour une demande de vidange, contactez l'ONEAD au {telephone} : le service vous indiquera les modalités et les délais.","en":"To request emptying, contact ONEAD at {telephone}: the service will explain the terms and timing.","ar":"لطلب التفريغ، اتصل بـ ONEAD على {telephone} وسيوضّح لك القسم الإجراءات والآجال."}},
{"ordre":25,"cat":"reclamation","statut":"brouillon",
 "q":{"fr":"Comment signaler un branchement illicite ?","en":"How do I report an illegal connection?","ar":"كيف أبلّغ عن توصيل غير قانوني؟"},
 "k":{"fr":"illicite, illegal, fraude, vol d'eau, piquage, branchement sauvage","en":"illegal, fraud, water theft, unauthorised connection","ar":"غير قانوني, احتيال, سرقة الماء"},
 "r":{"fr":"Vous pouvez signaler un branchement illicite ou un vol d'eau au {telephone} ou par e-mail à {email}. Votre signalement est traité avec discrétion.","en":"You can report an illegal connection or water theft at {telephone} or by e-mail at {email}. Your report is handled discreetly.","ar":"يمكنك الإبلاغ عن توصيل غير قانوني أو سرقة ماء على {telephone} أو عبر {email}. يُعالَج بلاغك بسرية."}},
{"ordre":26,"cat":"services","statut":"brouillon",
 "q":{"fr":"Existe-t-il une application ou un espace client ?","en":"Is there an app or a customer area?","ar":"هل يوجد تطبيق أو فضاء للعملاء؟"},
 "k":{"fr":"application, appli, mobile, espace client, compte client, compte en ligne, telecharger","en":"app, application, mobile, customer area, online, account, download","ar":"تطبيق, هاتف, فضاء العملاء, حساب, تحميل"},
 "r":{"fr":"Oui, l'application ONEAD Mobile vous permet de suivre et de régler vos factures. Elle est disponible sur le Play Store et l'App Store.","en":"Yes, the ONEAD Mobile app lets you track and pay your bills. It is available on the Play Store and App Store.","ar":"نعم، يتيح لك تطبيق ONEAD Mobile متابعة فواتيرك وتسديدها، وهو متوفر على Play Store وApp Store."}},
{"ordre":27,"cat":"institution","statut":"brouillon",
 "q":{"fr":"L'ONEAD recrute-t-il ?","en":"Is ONEAD hiring?","ar":"هل يوظّف ONEAD؟"},
 "k":{"fr":"emploi, recrutement, recrute, stage, candidature, cv, travailler","en":"job, hiring, recruitment, internship, apply, cv, work","ar":"توظيف, عمل, تدريب, ترشح, سيرة ذاتية"},
 "r":{"fr":"Les offres d'emploi et de stage sont publiées dans les actualités. Vous pouvez aussi adresser une candidature spontanée par e-mail à {email}.","en":"Job and internship offers are published in the news. You can also send an open application by e-mail to {email}.","ar":"تُنشر عروض العمل والتدريب في الأخبار. ويمكنك أيضاً إرسال ترشح تلقائي عبر البريد {email}."},
 "ll":{"fr":"Voir les actualités","en":"See the news","ar":"الأخبار"},"url":"/actualites"},
{"ordre":28,"cat":"institution","statut":"brouillon",
 "q":{"fr":"Où consulter les appels d'offres ?","en":"Where can I see calls for tenders?","ar":"أين أطّلع على طلبات العروض؟"},
 "k":{"fr":"appel d'offres, marche public, soumission, fournisseur, ao, consultation","en":"tender, call for tenders, procurement, supplier, bid","ar":"طلب عروض, صفقة عمومية, مورد, مناقصة"},
 "r":{"fr":"Les appels d'offres en cours de l'ONEAD sont publiés sur la page Marchés publics.","en":"ONEAD's current calls for tenders are published on the Public procurement page.","ar":"تُنشر طلبات العروض الجارية لـ ONEAD في صفحة الصفقات العمومية."},
 "ll":{"fr":"Marchés publics","en":"Public procurement","ar":"الصفقات العمومية"},"url":"/marches-publics"},
{"ordre":29,"cat":"institution","statut":"brouillon",
 "q":{"fr":"Où trouver les dernières actualités ?","en":"Where can I find the latest news?","ar":"أين أجد آخر الأخبار؟"},
 "k":{"fr":"actualite, nouvelles, communique, information, annonce","en":"news, press release, announcement, information","ar":"أخبار, بلاغ, إعلان, معلومات"},
 "r":{"fr":"Toutes les actualités, communiqués et alertes de l'ONEAD sont sur la page Actualités.","en":"All ONEAD news, press releases and alerts are on the News page.","ar":"جميع أخبار ONEAD وبلاغاته وتنبيهاته متاحة في صفحة الأخبار."},
 "ll":{"fr":"Voir les actualités","en":"See the news","ar":"الأخبار"},"url":"/actualites"},
{"ordre":30,"cat":"qualite","statut":"brouillon",
 "q":{"fr":"Comment économiser l'eau ?","en":"How can I save water?","ar":"كيف أقتصد في استهلاك الماء؟"},
 "k":{"fr":"economiser, economie, gaspillage, bon geste, consommer moins, reduire","en":"save water, saving, waste, reduce, tips","ar":"اقتصاد, توفير, تبذير, ترشيد"},
 "r":{"fr":"Quelques gestes simples : réparez vite les fuites, fermez le robinet pendant le brossage des dents, préférez une douche courte et arrosez le soir. Retrouvez tous les bons gestes sur la page d'accueil.","en":"A few simple habits: fix leaks quickly, turn off the tap while brushing your teeth, take short showers and water plants in the evening. Find all the tips on the home page.","ar":"بعض العادات البسيطة: أصلح التسربات بسرعة، أغلق الصنبور أثناء تنظيف الأسنان، فضّل الاستحمام القصير واسقِ النباتات مساءً. تجد كل النصائح في الصفحة الرئيسية."}},
{"ordre":31,"cat":"contact","statut":"brouillon",
 "q":{"fr":"Je veux parler à un conseiller","en":"I want to talk to an advisor","ar":"أريد التحدث إلى مستشار"},
 "k":{"fr":"conseiller, humain, quelqu'un, agent, operateur, parler a","en":"advisor, human, someone, agent, operator, talk to","ar":"مستشار, شخص, موظف, التحدث"},
 "r":{"fr":"Un conseiller de l'ONEAD vous répond au {telephone}. Vous pouvez aussi écrire à {email} ou vous rendre au siège : {siege}.","en":"An ONEAD advisor can help you at {telephone}. You can also write to {email} or visit headquarters: {siege}.","ar":"يجيبك مستشار من ONEAD على {telephone}. ويمكنك أيضاً الكتابة إلى {email} أو زيارة المقر: {siege}."},
 "ll":{"fr":"Page contact","en":"Contact page","ar":"صفحة الاتصال"},"url":"/contact"},
{"ordre":32,"cat":"conversation","statut":"brouillon",
 "q":{"fr":"Au revoir","en":"Goodbye","ar":"مع السلامة"},
 "k":{"fr":"au revoir, bye, a bientot, bonne journee, bonne soiree","en":"goodbye, bye, see you, have a nice day","ar":"مع السلامة, وداعا, إلى اللقاء"},
 "r":{"fr":"Au revoir et merci de votre visite. L'ONEAD reste à votre service.","en":"Goodbye and thank you for your visit. ONEAD remains at your service.","ar":"إلى اللقاء وشكراً لزيارتك. ONEAD في خدمتك دائماً."}}
]$seed$::jsonb) e
where not exists (select 1 from public.assistant_reponse);
