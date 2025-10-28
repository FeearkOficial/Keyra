-- PARTE 1: Modificar função calculate_broker_payment para calcular comissões diretamente dos contratos
CREATE OR REPLACE FUNCTION public.calculate_broker_payment(_user_id uuid, _start_date date, _end_date date)
RETURNS TABLE(fixed_salary_cents integer, commission_total_cents bigint, benefits_total_cents bigint, gross_total_cents bigint, contract_details jsonb)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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

  -- Calcular total de comissões no período DIRETAMENTE DOS CONTRATOS
  SELECT COALESCE(SUM(c.commission_amount_cents), 0)
  INTO _commission_total
  FROM contracts c
  WHERE c.broker_id = _user_id
    AND c.status IN ('active', 'completed')
    AND c.signed_at IS NOT NULL
    AND c.signed_at::DATE BETWEEN _start_date AND _end_date;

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
        'commission_cents', c.commission_amount_cents,
        'client_name', cl.full_name,
        'property_title', p.title,
        'date', c.signed_at
      )
    ),
    '[]'::jsonb
  )
  INTO _contract_details
  FROM contracts c
  LEFT JOIN clients cl ON cl.id = c.client_id
  LEFT JOIN properties p ON p.id = c.property_id
  WHERE c.broker_id = _user_id
    AND c.status IN ('active', 'completed')
    AND c.signed_at IS NOT NULL
    AND c.signed_at::DATE BETWEEN _start_date AND _end_date;

  -- Retornar resultado
  RETURN QUERY SELECT
    _fixed_salary,
    _commission_total,
    _benefits_total,
    (_fixed_salary + _commission_total + _benefits_total) AS gross_total_cents,
    _contract_details;
END;
$function$;

-- PARTE 2: Criar bucket para contratos no Storage
INSERT INTO storage.buckets (id, name, public)
VALUES ('contracts', 'contracts', false)
ON CONFLICT (id) DO NOTHING;

-- RLS: Usuários podem ver contratos da própria empresa
CREATE POLICY "Users can view company contracts"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'contracts' AND
  (storage.foldername(name))[1] IN (
    SELECT company_id::text 
    FROM profiles 
    WHERE user_id = auth.uid()
  )
);

-- RLS: Usuários podem fazer upload de contratos da própria empresa
CREATE POLICY "Users can upload company contracts"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'contracts' AND
  (storage.foldername(name))[1] IN (
    SELECT company_id::text 
    FROM profiles 
    WHERE user_id = auth.uid()
  )
);

-- RLS: Admins podem deletar contratos
CREATE POLICY "Admins can delete contracts"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'contracts' AND
  (storage.foldername(name))[1] IN (
    SELECT company_id::text 
    FROM profiles 
    WHERE user_id = auth.uid() AND has_role(user_id, 'company_admin'::app_role)
  )
);

-- PARTE 3: Adicionar constraint para impedir novas transações com categoria "commission"
ALTER TABLE financial_transactions
ADD CONSTRAINT check_no_commission_category
CHECK (category != 'commission');