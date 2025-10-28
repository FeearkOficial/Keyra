-- Reescrever função handle_contract_activation para não criar transações financeiras
-- Agora apenas atualiza status do imóvel e registra log de auditoria
CREATE OR REPLACE FUNCTION public.handle_contract_activation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _property_status TEXT;
  _gross_commission INTEGER;
BEGIN
  -- Só executa quando contrato é ativado ou concluído
  IF (NEW.status IN ('active', 'completed')) AND 
     (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status) THEN
    
    -- 1. Atualizar status do imóvel
    _property_status := CASE 
      WHEN NEW.contract_type = 'sale' THEN 'Vendido'
      WHEN NEW.contract_type = 'rental' THEN 'Alugado'
      ELSE 'Disponível'
    END;
    
    UPDATE properties
    SET status = _property_status,
        updated_at = NOW()
    WHERE id = NEW.property_id;
    
    -- 2. Calcular comissão apenas para log informativo
    IF NEW.commission_percentage IS NOT NULL THEN
      _gross_commission := ROUND((NEW.value_cents * NEW.commission_percentage) / 100);
    ELSE
      _gross_commission := COALESCE(NEW.commission_amount_cents, 0);
    END IF;
    
    -- 3. Registrar no log de auditoria
    INSERT INTO audit_logs (
      user_id,
      company_id,
      action,
      entity_type,
      entity_id,
      metadata,
      created_at
    ) VALUES (
      COALESCE(NEW.created_by, auth.uid()),
      NEW.company_id,
      'contract_activated',
      'contract',
      NEW.id,
      jsonb_build_object(
        'contract_number', NEW.contract_number,
        'property_status', _property_status,
        'commission_cents', _gross_commission,
        'note', 'Comissão será calculada na folha de pagamento'
      ),
      NOW()
    );
    
  END IF;
  
  RETURN NEW;
END;
$$;