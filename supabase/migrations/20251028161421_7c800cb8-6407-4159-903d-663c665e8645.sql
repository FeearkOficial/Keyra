-- Fix handle_contract_activation() function to include amount_cents
CREATE OR REPLACE FUNCTION public.handle_contract_activation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _company_tax_rate NUMERIC;
  _gross_commission INTEGER;
  _tax_amount INTEGER;
  _net_commission INTEGER;
  _property_status TEXT;
  _transaction_description TEXT;
  _client_name TEXT;
BEGIN
  -- Só executar se status mudou para 'active' ou 'completed'
  IF (NEW.status IN ('active', 'completed')) AND 
     (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status) THEN
    
    -- Buscar taxa de impostos da empresa
    SELECT tax_rate_percentage INTO _company_tax_rate
    FROM companies
    WHERE id = NEW.company_id;
    
    -- Buscar nome do cliente
    SELECT full_name INTO _client_name
    FROM clients
    WHERE id = NEW.client_id;
    
    -- AÇÃO 1: Atualizar Status do Imóvel
    _property_status := CASE 
      WHEN NEW.contract_type = 'sale' THEN 'Vendido'
      WHEN NEW.contract_type = 'rental' THEN 'Alugado'
      ELSE 'Disponível'
    END;
    
    UPDATE properties
    SET status = _property_status,
        updated_at = NOW()
    WHERE id = NEW.property_id;
    
    -- AÇÃO 2 e 3: Calcular Comissão e Criar Transação
    
    -- Calcular comissão bruta
    IF NEW.commission_percentage IS NOT NULL THEN
      _gross_commission := ROUND((NEW.value_cents * NEW.commission_percentage) / 100);
    ELSE
      _gross_commission := COALESCE(NEW.commission_amount_cents, 0);
    END IF;
    
    -- Calcular impostos
    _tax_amount := ROUND((_gross_commission * COALESCE(_company_tax_rate, 0)) / 100);
    
    -- Calcular líquido
    _net_commission := _gross_commission - _tax_amount;
    
    -- Descrição da transação
    _transaction_description := FORMAT(
      'Comissão referente ao Contrato nº %s - Cliente: %s',
      NEW.contract_number,
      COALESCE(_client_name, 'N/A')
    );
    
    -- Inserir transação financeira (INCLUINDO amount_cents)
    INSERT INTO financial_transactions (
      company_id,
      contract_id,
      broker_id,
      client_id,
      transaction_type,
      category,
      description,
      amount_cents,
      gross_amount_cents,
      tax_amount_cents,
      net_amount_cents,
      due_date,
      status,
      created_by,
      created_at
    ) VALUES (
      NEW.company_id,
      NEW.id,
      NEW.broker_id,
      NEW.client_id,
      'income',
      'commission',
      _transaction_description,
      _gross_commission,
      _gross_commission,
      _tax_amount,
      _net_commission,
      COALESCE(NEW.end_date, NEW.start_date),
      'pending',
      NEW.created_by,
      NOW()
    );
    
    -- Log de auditoria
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
      'contract_activated_automation',
      'contract',
      NEW.id,
      jsonb_build_object(
        'contract_number', NEW.contract_number,
        'property_status', _property_status,
        'gross_commission', _gross_commission,
        'tax_amount', _tax_amount,
        'net_commission', _net_commission
      ),
      NOW()
    );
    
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create safety trigger for financial_transactions
CREATE OR REPLACE FUNCTION public.ensure_amount_cents()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  -- If amount_cents is NULL, use gross_amount_cents, or net_amount_cents, or 0
  NEW.amount_cents := COALESCE(NEW.amount_cents, NEW.gross_amount_cents, NEW.net_amount_cents, 0);
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS ensure_amount_cents_trigger ON financial_transactions;
CREATE TRIGGER ensure_amount_cents_trigger
  BEFORE INSERT ON financial_transactions
  FOR EACH ROW
  EXECUTE FUNCTION ensure_amount_cents();

-- Set default value for amount_cents
ALTER TABLE financial_transactions 
ALTER COLUMN amount_cents SET DEFAULT 0;

-- Backfill existing NULL values
UPDATE financial_transactions 
SET amount_cents = COALESCE(amount_cents, gross_amount_cents, net_amount_cents, 0) 
WHERE amount_cents IS NULL;