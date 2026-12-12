-- 0015 — Corrections de contenu (services), ciblées par titre FR, idempotentes :
--   1) Service « Branchements » mis en corbeille (récupérable depuis l'administration).
--   2) Retrait de « ou carte bancaire » de la description de « Paiement digital » (fr/en/ar).

-- 1) Mise en corbeille du service « Branchements ».
update public.service
   set deleted_at = now()
 where titre->>'fr' = 'Branchements'
   and deleted_at is null;

-- 2) Retrait de la mention « ou carte bancaire » dans « Paiement digital ».
update public.service
   set description = jsonb_set(
         jsonb_set(
           jsonb_set(description, '{fr}', to_jsonb(replace(description->>'fr', ' ou carte bancaire', ''))),
           '{en}', to_jsonb(replace(description->>'en', ' or bank card', ''))),
         '{ar}', to_jsonb(replace(description->>'ar', ' أو البطاقة البنكية', '')))
 where titre->>'fr' = 'Paiement digital';
