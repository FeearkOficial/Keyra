-- Security Fix: Add SET search_path TO 'public' to all SECURITY DEFINER functions
-- This prevents search_path manipulation attacks

-- 1. get_active_brokers
CREATE OR REPLACE FUNCTION public.get_active_brokers(_company_id uuid)
RETURNS TABLE(user_id uuid, full_name text, role_name text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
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

-- 2. get_current_plan_limits
CREATE OR REPLACE FUNCTION public.get_current_plan_limits(_company_id uuid)
RETURNS TABLE(max_users integer, max_properties integer, ai_credits_monthly integer, plan_name text, is_trial boolean)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    p.max_users,
    p.max_properties,
    p.ai_credits_monthly,
    p.name,
    (s.trial_ends_at IS NOT NULL AND s.trial_ends_at > now()) as is_trial
  FROM subscriptions s
  JOIN plans p ON s.plan_id = p.id
  WHERE s.company_id = _company_id
    AND s.status = 'active'
  ORDER BY s.created_at DESC
  LIMIT 1
$$;

-- 3. is_subscription_active
CREATE OR REPLACE FUNCTION public.is_subscription_active(_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM subscriptions
    WHERE company_id = _company_id
      AND status = 'active'
      AND (
        (trial_ends_at IS NOT NULL AND trial_ends_at > now())
        OR
        (trial_ends_at IS NULL AND (expires_at IS NULL OR expires_at > now()))
      )
  )
$$;

-- 4. get_user_permissions
CREATE OR REPLACE FUNCTION public.get_user_permissions(_user_id uuid, _module text)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT permissions 
  FROM user_permissions
  WHERE user_id = _user_id AND module = _module
  LIMIT 1;
$$;

-- 5. check_user_limit
CREATE OR REPLACE FUNCTION public.check_user_limit(_company_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  current_users INTEGER;
  max_users_allowed INTEGER;
BEGIN
  SELECT pl.max_users INTO max_users_allowed
  FROM subscriptions s
  JOIN plans pl ON s.plan_id = pl.id
  WHERE s.company_id = _company_id
    AND s.status = 'active'
  ORDER BY s.created_at DESC
  LIMIT 1;

  IF max_users_allowed IS NULL THEN
    RETURN false;
  END IF;

  SELECT COUNT(*) INTO current_users
  FROM profiles
  WHERE company_id = _company_id;

  RETURN current_users < max_users_allowed;
END;
$$;

-- 6. get_team_performance
CREATE OR REPLACE FUNCTION public.get_team_performance(_company_id uuid, _date_from date, _date_to date)
RETURNS TABLE(broker_id uuid, broker_name text, contracts_count bigint, total_sales_volume_cents bigint, gross_commission_cents bigint, tax_amount_cents bigint, net_commission_cents bigint)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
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

-- 7. toggle_user_status
CREATE OR REPLACE FUNCTION public.toggle_user_status(_user_id uuid, _is_active boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _admin_company_id UUID;
  _target_company_id UUID;
  _admin_user_id UUID;
  _result JSONB;
BEGIN
  _admin_user_id := auth.uid();
  
  IF _admin_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Usuário não autenticado');
  END IF;
  
  IF _admin_user_id = _user_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'Você não pode inativar sua própria conta');
  END IF;
  
  SELECT company_id INTO _admin_company_id
  FROM profiles
  WHERE user_id = _admin_user_id;
  
  IF NOT has_role(_admin_user_id, 'company_admin') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Apenas administradores podem alterar status de usuários');
  END IF;
  
  SELECT company_id INTO _target_company_id
  FROM profiles
  WHERE user_id = _user_id;
  
  IF _admin_company_id != _target_company_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'Usuário não pertence à sua empresa');
  END IF;
  
  UPDATE profiles
  SET 
    is_active = _is_active,
    dismissal_date = CASE 
      WHEN _is_active = false THEN COALESCE(dismissal_date, CURRENT_DATE)
      ELSE NULL
    END,
    updated_at = now()
  WHERE user_id = _user_id;
  
  INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata, company_id)
  VALUES (
    _admin_user_id,
    CASE WHEN _is_active THEN 'reactivate_user' ELSE 'deactivate_user' END,
    'profile',
    _user_id,
    jsonb_build_object('is_active', _is_active),
    _admin_company_id
  );
  
  RETURN jsonb_build_object('success', true, 'message', 'Status atualizado com sucesso');
END;
$$;

-- 8. handle_contract_activation
CREATE OR REPLACE FUNCTION public.handle_contract_activation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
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
  IF (NEW.status IN ('active', 'completed')) AND 
     (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status) THEN
    
    SELECT tax_rate_percentage INTO _company_tax_rate
    FROM companies
    WHERE id = NEW.company_id;
    
    SELECT full_name INTO _client_name
    FROM clients
    WHERE id = NEW.client_id;
    
    _property_status := CASE 
      WHEN NEW.contract_type = 'sale' THEN 'Vendido'
      WHEN NEW.contract_type = 'rental' THEN 'Alugado'
      ELSE 'Disponível'
    END;
    
    UPDATE properties
    SET status = _property_status,
        updated_at = NOW()
    WHERE id = NEW.property_id;
    
    IF NEW.commission_percentage IS NOT NULL THEN
      _gross_commission := ROUND((NEW.value_cents * NEW.commission_percentage) / 100);
    ELSE
      _gross_commission := COALESCE(NEW.commission_amount_cents, 0);
    END IF;
    
    _tax_amount := ROUND((_gross_commission * COALESCE(_company_tax_rate, 0)) / 100);
    _net_commission := _gross_commission - _tax_amount;
    
    _transaction_description := FORMAT(
      'Comissão referente ao Contrato nº %s - Cliente: %s',
      NEW.contract_number,
      COALESCE(_client_name, 'N/A')
    );
    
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

-- 9. has_plan_feature
CREATE OR REPLACE FUNCTION public.has_plan_feature(_company_id uuid, _feature plan_feature)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  has_feature BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM subscriptions s
    JOIN plan_features pf ON pf.plan_id = s.plan_id
    WHERE s.company_id = _company_id
      AND s.status = 'active'
      AND pf.feature = _feature
      AND pf.enabled = true
      AND (
        (s.trial_ends_at IS NOT NULL AND s.trial_ends_at > now())
        OR
        (s.trial_ends_at IS NULL AND (s.expires_at IS NULL OR s.expires_at > now()))
      )
  ) INTO has_feature;
  
  RETURN COALESCE(has_feature, false);
END;
$$;

-- 10. get_user_effective_permissions
CREATE OR REPLACE FUNCTION public.get_user_effective_permissions(_user_id uuid, _module text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  user_permissions JSONB;
  role_permissions JSONB;
  user_role_id UUID;
BEGIN
  SELECT permissions INTO user_permissions
  FROM user_permissions
  WHERE user_id = _user_id AND module = _module
  LIMIT 1;
  
  IF user_permissions IS NOT NULL THEN
    RETURN user_permissions;
  END IF;
  
  SELECT p.role_id INTO user_role_id
  FROM profiles p
  WHERE p.user_id = _user_id;
  
  IF user_role_id IS NULL THEN
    RETURN '[]'::jsonb;
  END IF;
  
  SELECT rp.permissions INTO role_permissions
  FROM role_permissions rp
  WHERE rp.role_id = user_role_id AND rp.module = _module
  LIMIT 1;
  
  RETURN COALESCE(role_permissions, '[]'::jsonb);
END;
$$;

-- 11. get_company_roles
CREATE OR REPLACE FUNCTION public.get_company_roles(_company_id uuid)
RETURNS TABLE(id uuid, name text, description text, is_system_role boolean, created_at timestamp with time zone, user_count bigint)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    r.id,
    r.name,
    r.description,
    r.is_system_role,
    r.created_at,
    COUNT(p.user_id) as user_count
  FROM roles r
  LEFT JOIN profiles p ON p.role_id = r.id
  WHERE r.company_id = _company_id
  GROUP BY r.id, r.name, r.description, r.is_system_role, r.created_at
  ORDER BY r.is_system_role DESC, r.name ASC;
$$;

-- 12. create_custom_role
CREATE OR REPLACE FUNCTION public.create_custom_role(_company_id uuid, _name text, _description text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  new_role_id UUID;
  system_role_names TEXT[] := ARRAY['Administrador', 'Gestor Comercial', 'Financeiro', 'Corretor'];
BEGIN
  IF _name = ANY(system_role_names) THEN
    RAISE EXCEPTION 'Não é possível criar cargo com nome reservado do sistema';
  END IF;
  
  INSERT INTO roles (company_id, name, description, is_system_role)
  VALUES (_company_id, _name, _description, false)
  RETURNING id INTO new_role_id;
  
  RETURN new_role_id;
END;
$$;

-- 13. update_role_permissions
CREATE OR REPLACE FUNCTION public.update_role_permissions(_role_id uuid, _module text, _permissions jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO role_permissions (role_id, module, permissions)
  VALUES (_role_id, _module, _permissions)
  ON CONFLICT (role_id, module) 
  DO UPDATE SET 
    permissions = _permissions,
    updated_at = now();
END;
$$;

-- 14. assign_role_to_user
CREATE OR REPLACE FUNCTION public.assign_role_to_user(_user_id uuid, _role_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  user_company_id UUID;
  role_company_id UUID;
BEGIN
  SELECT company_id INTO user_company_id
  FROM profiles
  WHERE user_id = _user_id;
  
  SELECT company_id INTO role_company_id
  FROM roles
  WHERE id = _role_id;
  
  IF user_company_id != role_company_id THEN
    RAISE EXCEPTION 'Cargo não pertence à empresa do usuário';
  END IF;
  
  UPDATE profiles
  SET role_id = _role_id, updated_at = now()
  WHERE user_id = _user_id;
END;
$$;

-- 15. get_team_members
CREATE OR REPLACE FUNCTION public.get_team_members(_company_id uuid)
RETURNS TABLE(user_id uuid, full_name text, email text, role text, role_id uuid, avatar_url text, created_at timestamp with time zone, is_active boolean, admission_date date, dismissal_date date, fixed_salary_cents integer)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    p.user_id,
    p.full_name,
    au.email,
    r.name as role,
    p.role_id,
    p.avatar_url,
    p.created_at,
    p.is_active,
    p.admission_date,
    p.dismissal_date,
    COALESCE(p.fixed_salary_cents, 0) as fixed_salary_cents
  FROM profiles p
  JOIN auth.users au ON p.user_id = au.id
  LEFT JOIN roles r ON p.role_id = r.id
  WHERE p.company_id = _company_id
  ORDER BY p.created_at DESC;
$$;

-- 16. has_role
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- 17. get_user_company_id
CREATE OR REPLACE FUNCTION public.get_user_company_id(_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT company_id FROM profiles WHERE user_id = _user_id
$$;