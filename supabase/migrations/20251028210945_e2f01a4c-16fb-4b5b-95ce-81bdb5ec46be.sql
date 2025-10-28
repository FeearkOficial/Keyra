-- Criar função para criar todos os cargos de sistema para uma empresa
CREATE OR REPLACE FUNCTION public.create_system_roles_for_company(_company_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  role_admin_id UUID;
  role_gestor_id UUID;
  role_financeiro_id UUID;
  role_corretor_id UUID;
BEGIN
  -- 1. Criar ou obter cargo Administrador
  SELECT id INTO role_admin_id
  FROM roles
  WHERE company_id = _company_id AND name = 'Administrador'
  LIMIT 1;
  
  IF role_admin_id IS NULL THEN
    INSERT INTO roles (company_id, name, description, is_system_role)
    VALUES (_company_id, 'Administrador', 'Acesso completo a todos os módulos', true)
    RETURNING id INTO role_admin_id;
    
    -- Permissões do Administrador
    INSERT INTO role_permissions (role_id, module, permissions) VALUES
      (role_admin_id, 'properties', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (role_admin_id, 'clients', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (role_admin_id, 'contracts', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (role_admin_id, 'financial', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (role_admin_id, 'reports', '["view", "export"]'::jsonb),
      (role_admin_id, 'users', '["view", "create", "edit", "delete"]'::jsonb),
      (role_admin_id, 'settings', '["view", "edit"]'::jsonb),
      (role_admin_id, 'portal', '["view", "edit"]'::jsonb);
  END IF;
  
  -- 2. Criar ou obter cargo Gestor Comercial
  SELECT id INTO role_gestor_id
  FROM roles
  WHERE company_id = _company_id AND name = 'Gestor Comercial'
  LIMIT 1;
  
  IF role_gestor_id IS NULL THEN
    INSERT INTO roles (company_id, name, description, is_system_role)
    VALUES (_company_id, 'Gestor Comercial', 'Gestão de imóveis, clientes e relatórios', true)
    RETURNING id INTO role_gestor_id;
    
    -- Permissões do Gestor Comercial
    INSERT INTO role_permissions (role_id, module, permissions) VALUES
      (role_gestor_id, 'properties', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (role_gestor_id, 'clients', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (role_gestor_id, 'contracts', '["view", "create", "edit"]'::jsonb),
      (role_gestor_id, 'financial', '["view"]'::jsonb),
      (role_gestor_id, 'reports', '["view", "export"]'::jsonb),
      (role_gestor_id, 'users', '["view"]'::jsonb),
      (role_gestor_id, 'portal', '["view", "edit"]'::jsonb);
  END IF;
  
  -- 3. Criar ou obter cargo Financeiro
  SELECT id INTO role_financeiro_id
  FROM roles
  WHERE company_id = _company_id AND name = 'Financeiro'
  LIMIT 1;
  
  IF role_financeiro_id IS NULL THEN
    INSERT INTO roles (company_id, name, description, is_system_role)
    VALUES (_company_id, 'Financeiro', 'Controle financeiro e relatórios', true)
    RETURNING id INTO role_financeiro_id;
    
    -- Permissões do Financeiro
    INSERT INTO role_permissions (role_id, module, permissions) VALUES
      (role_financeiro_id, 'properties', '["view"]'::jsonb),
      (role_financeiro_id, 'clients', '["view"]'::jsonb),
      (role_financeiro_id, 'contracts', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (role_financeiro_id, 'financial', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (role_financeiro_id, 'reports', '["view", "export"]'::jsonb);
  END IF;
  
  -- 4. Criar ou obter cargo Corretor
  SELECT id INTO role_corretor_id
  FROM roles
  WHERE company_id = _company_id AND name = 'Corretor'
  LIMIT 1;
  
  IF role_corretor_id IS NULL THEN
    INSERT INTO roles (company_id, name, description, is_system_role)
    VALUES (_company_id, 'Corretor', 'Visualização e edição parcial de imóveis e clientes', true)
    RETURNING id INTO role_corretor_id;
    
    -- Permissões do Corretor
    INSERT INTO role_permissions (role_id, module, permissions) VALUES
      (role_corretor_id, 'properties', '["view", "edit"]'::jsonb),
      (role_corretor_id, 'clients', '["view", "create", "edit"]'::jsonb),
      (role_corretor_id, 'contracts', '["view"]'::jsonb),
      (role_corretor_id, 'reports', '["view"]'::jsonb),
      (role_corretor_id, 'portal', '["view"]'::jsonb);
  END IF;
END;
$function$;

-- Atualizar função setup_admin_role_for_company para criar todos os cargos
CREATE OR REPLACE FUNCTION public.setup_admin_role_for_company(_company_id uuid, _user_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  admin_role_id UUID;
BEGIN
  -- Criar todos os cargos de sistema para a empresa
  PERFORM create_system_roles_for_company(_company_id);
  
  -- Obter o ID do cargo Administrador
  SELECT id INTO admin_role_id
  FROM roles
  WHERE company_id = _company_id AND name = 'Administrador'
  LIMIT 1;
  
  -- Atribuir cargo de Administrador ao usuário
  UPDATE profiles
  SET role_id = admin_role_id, updated_at = now()
  WHERE user_id = _user_id;
  
  RETURN admin_role_id;
END;
$function$;

-- Script de correção: Criar cargos faltantes para todas as empresas existentes
DO $$
DECLARE
  empresa RECORD;
BEGIN
  FOR empresa IN SELECT id FROM companies LOOP
    PERFORM create_system_roles_for_company(empresa.id);
  END LOOP;
END $$;