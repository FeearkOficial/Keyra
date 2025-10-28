-- Preencher signed_at nos contratos existentes que estão ativos ou concluídos
-- Usar created_at como data de assinatura para contratos antigos
UPDATE contracts
SET signed_at = created_at
WHERE status IN ('active', 'completed')
  AND signed_at IS NULL;