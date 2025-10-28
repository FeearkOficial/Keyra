-- Criar função para calcular folha de pagamento do corretor
CREATE OR REPLACE FUNCTION calculate_broker_payment(
  _user_id UUID,
  _start_date DATE,
  _end_date DATE
)
RETURNS TABLE (
  fixed_salary_cents INTEGER,
  commission_total_cents BIGINT,
  benefits_total_cents BIGINT,
  gross_total_cents BIGINT,
  contract_details JSONB
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _fixed_salary INTEGER;
  _commission_total BIGINT;
  _benefits_total BIGINT;
  _contract_details JSONB;
BEGIN
  -- Buscar salário fixo do perfil
  SELECT COALESCE(p.fixed_salary_cents, 0)
  INTO _fixed_salary
  FROM profiles p
  WHERE p.user_id = _user_id;

  -- Calcular total de comissões no período
  SELECT COALESCE(SUM(ft.net_amount_cents), 0)
  INTO _commission_total
  FROM financial_transactions ft
  WHERE ft.broker_id = _user_id
    AND ft.transaction_type = 'income'
    AND ft.category = 'commission'
    AND ft.due_date BETWEEN _start_date AND _end_date;

  -- Calcular total de benefícios no período
  SELECT COALESCE(SUM(eb.amount_cents), 0)
  INTO _benefits_total
  FROM employee_benefits eb
  WHERE eb.user_id = _user_id
    AND eb.payment_date BETWEEN _start_date AND _end_date;

  -- Buscar detalhes dos contratos com comissões
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'contract_id', c.id,
        'contract_number', c.contract_number,
        'value_cents', c.value_cents,
        'commission_cents', ft.net_amount_cents,
        'client_name', cl.full_name,
        'property_title', p.title,
        'date', ft.due_date
      )
    ),
    '[]'::jsonb
  )
  INTO _contract_details
  FROM financial_transactions ft
  JOIN contracts c ON c.id = ft.contract_id
  LEFT JOIN clients cl ON cl.id = c.client_id
  LEFT JOIN properties p ON p.id = c.property_id
  WHERE ft.broker_id = _user_id
    AND ft.transaction_type = 'income'
    AND ft.category = 'commission'
    AND ft.due_date BETWEEN _start_date AND _end_date;

  -- Retornar resultado
  RETURN QUERY SELECT
    _fixed_salary,
    _commission_total,
    _benefits_total,
    (_fixed_salary + _commission_total + _benefits_total) AS gross_total_cents,
    _contract_details;
END;
$$;