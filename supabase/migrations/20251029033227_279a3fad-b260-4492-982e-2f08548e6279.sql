-- Atualizar contratos ativos sem data de assinatura
-- Preencher signed_at com start_date para contratos ativos que não têm signed_at

UPDATE contracts
SET signed_at = start_date::timestamp with time zone
WHERE status IN ('active', 'completed')
  AND signed_at IS NULL
  AND start_date IS NOT NULL;