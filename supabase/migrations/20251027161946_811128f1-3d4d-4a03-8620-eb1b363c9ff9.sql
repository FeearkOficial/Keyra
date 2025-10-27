-- ============================================================================
-- FASE 1: FUNDAÇÕES DE DADOS
-- ============================================================================

-- 1.1. Adicionar campo de alíquota de impostos em companies
ALTER TABLE companies
ADD COLUMN tax_rate_percentage NUMERIC(5,2) DEFAULT 0
CHECK (tax_rate_percentage >= 0 AND tax_rate_percentage <= 100);

COMMENT ON COLUMN companies.tax_rate_percentage IS 
'Alíquota média de impostos sobre faturamento (ex: 11.33). Consulte seu contador.';

-- 1.2. Reestruturar financial_transactions
ALTER TABLE financial_transactions
ADD COLUMN gross_amount_cents INTEGER NOT NULL DEFAULT 0,
ADD COLUMN tax_amount_cents INTEGER NOT NULL DEFAULT 0,
ADD COLUMN net_amount_cents INTEGER NOT NULL DEFAULT 0,
ADD COLUMN broker_id UUID REFERENCES profiles(user_id) ON DELETE SET NULL,
ADD COLUMN client_id UUID REFERENCES clients(id) ON DELETE SET NULL;

-- Migrar dados existentes: amount_cents → gross_amount_cents e net_amount_cents
UPDATE financial_transactions 
SET gross_amount_cents = COALESCE(amount_cents, 0),
    net_amount_cents = COALESCE(amount_cents, 0)
WHERE gross_amount_cents = 0;

-- Adicionar índices para performance
CREATE INDEX idx_financial_broker ON financial_transactions(broker_id);
CREATE INDEX idx_financial_client ON financial_transactions(client_id);

-- Comentários
COMMENT ON COLUMN financial_transactions.gross_amount_cents IS 'Valor bruto antes de impostos';
COMMENT ON COLUMN financial_transactions.tax_amount_cents IS 'Impostos estimados (calculado)';
COMMENT ON COLUMN financial_transactions.net_amount_cents IS 'Valor líquido após impostos';
COMMENT ON COLUMN financial_transactions.broker_id IS 'Corretor vinculado (para comissões)';
COMMENT ON COLUMN financial_transactions.client_id IS 'Cliente vinculado';

-- 1.3. Adicionar corretor responsável em contracts
ALTER TABLE contracts
ADD COLUMN broker_id UUID REFERENCES profiles(user_id) ON DELETE SET NULL;

CREATE INDEX idx_contracts_broker ON contracts(broker_id);

COMMENT ON COLUMN contracts.broker_id IS 'Corretor responsável pelo contrato';

-- 1.4. RPC Function - Buscar Corretores Ativos
CREATE OR REPLACE FUNCTION get_active_brokers(_company_id UUID)
RETURNS TABLE (
  user_id UUID,
  full_name TEXT,
  role_name TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.user_id,
    p.full_name,
    r.name as role_name
  FROM profiles p
  JOIN roles r ON p.role_id = r.id
  WHERE p.company_id = _company_id
    AND p.is_active = true
    AND r.name IN ('Administrador', 'Gestor Comercial', 'Corretor')
  ORDER BY p.full_name;
$$;

-- ============================================================================
-- FASE 2: AUTOMAÇÃO CENTRAL
-- ============================================================================

-- 2.1. Função de Automação de Contratos
CREATE OR REPLACE FUNCTION handle_contract_activation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
    
    -- Inserir transação financeira
    INSERT INTO financial_transactions (
      company_id,
      contract_id,
      broker_id,
      client_id,
      transaction_type,
      category,
      description,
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
$$;

-- 2.2. Criar Trigger de Automação
DROP TRIGGER IF EXISTS contract_activation_automation ON contracts;

CREATE TRIGGER contract_activation_automation
AFTER INSERT OR UPDATE OF status ON contracts
FOR EACH ROW
EXECUTE FUNCTION handle_contract_activation();

-- 2.3. RLS Policies Adicionais
CREATE POLICY "brokers_view_own_transactions"
ON financial_transactions FOR SELECT
TO authenticated
USING (
  broker_id = auth.uid() 
  OR company_id IN (
    SELECT company_id FROM profiles WHERE user_id = auth.uid()
  )
);

-- ============================================================================
-- FASE 3: RELATÓRIOS - RPC para Performance da Equipe
-- ============================================================================

CREATE OR REPLACE FUNCTION get_team_performance(
  _company_id UUID, 
  _date_from DATE, 
  _date_to DATE
)
RETURNS TABLE (
  broker_id UUID,
  broker_name TEXT,
  contracts_count BIGINT,
  total_sales_volume_cents BIGINT,
  gross_commission_cents BIGINT,
  tax_amount_cents BIGINT,
  net_commission_cents BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.user_id as broker_id,
    p.full_name as broker_name,
    COUNT(DISTINCT c.id) as contracts_count,
    COALESCE(SUM(c.value_cents), 0) as total_sales_volume_cents,
    COALESCE(SUM(ft.gross_amount_cents), 0) as gross_commission_cents,
    COALESCE(SUM(ft.tax_amount_cents), 0) as tax_amount_cents,
    COALESCE(SUM(ft.net_amount_cents), 0) as net_commission_cents
  FROM profiles p
  LEFT JOIN contracts c ON p.user_id = c.broker_id 
    AND c.company_id = _company_id
    AND c.status IN ('active', 'completed')
    AND c.created_at::DATE BETWEEN _date_from AND _date_to
  LEFT JOIN financial_transactions ft ON ft.broker_id = p.user_id
    AND ft.company_id = _company_id
    AND ft.transaction_type = 'income'
    AND ft.created_at::DATE BETWEEN _date_from AND _date_to
  WHERE p.company_id = _company_id
    AND p.is_active = true
    AND EXISTS (
      SELECT 1 FROM roles r 
      WHERE r.id = p.role_id 
      AND r.name IN ('Corretor', 'Gestor Comercial', 'Administrador')
    )
  GROUP BY p.user_id, p.full_name
  HAVING COUNT(DISTINCT c.id) > 0 OR COALESCE(SUM(ft.net_amount_cents), 0) > 0
  ORDER BY net_commission_cents DESC;
$$;