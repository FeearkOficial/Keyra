-- ============================================
-- FASE 1: CRIAR ESTRUTURA DE ROLES (CARGOS)
-- ============================================

-- 1.1 Criar tabela de cargos
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_system_role BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT roles_company_name_unique UNIQUE(company_id, name)
);

-- 1.2 Criar tabela de permissões por cargo
CREATE TABLE IF NOT EXISTS public.role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  module TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT role_permissions_role_module_unique UNIQUE(role_id, module)
);

-- 1.3 Adicionar role_id na tabela profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES public.roles(id) ON DELETE SET NULL;

-- 1.4 Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_roles_company_id ON public.roles(company_id);
CREATE INDEX IF NOT EXISTS idx_role_permissions_role_id ON public.role_permissions(role_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role_id ON public.profiles(role_id);

-- ============================================
-- FASE 2: FUNÇÕES RPC
-- ============================================

-- 2.1 Função para buscar permissões efetivas do usuário
CREATE OR REPLACE FUNCTION public.get_user_effective_permissions(_user_id UUID, _module TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_permissions JSONB;
  role_permissions JSONB;
  user_role_id UUID;
BEGIN
  -- Primeiro, verifica se há override manual em user_permissions
  SELECT permissions INTO user_permissions
  FROM public.user_permissions
  WHERE user_id = _user_id AND module = _module
  LIMIT 1;
  
  -- Se encontrou override manual, retorna ele
  IF user_permissions IS NOT NULL THEN
    RETURN user_permissions;
  END IF;
  
  -- Caso contrário, busca permissões do cargo
  SELECT p.role_id INTO user_role_id
  FROM public.profiles p
  WHERE p.user_id = _user_id;
  
  IF user_role_id IS NULL THEN
    RETURN '[]'::jsonb;
  END IF;
  
  SELECT rp.permissions INTO role_permissions
  FROM public.role_permissions rp
  WHERE rp.role_id = user_role_id AND rp.module = _module
  LIMIT 1;
  
  RETURN COALESCE(role_permissions, '[]'::jsonb);
END;
$$;

-- 2.2 Função para listar cargos da empresa
CREATE OR REPLACE FUNCTION public.get_company_roles(_company_id UUID)
RETURNS TABLE(
  id UUID,
  name TEXT,
  description TEXT,
  is_system_role BOOLEAN,
  created_at TIMESTAMPTZ,
  user_count BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    r.id,
    r.name,
    r.description,
    r.is_system_role,
    r.created_at,
    COUNT(p.user_id) as user_count
  FROM public.roles r
  LEFT JOIN public.profiles p ON p.role_id = r.id
  WHERE r.company_id = _company_id
  GROUP BY r.id, r.name, r.description, r.is_system_role, r.created_at
  ORDER BY r.is_system_role DESC, r.name ASC;
$$;

-- 2.3 Função para criar cargo customizado
CREATE OR REPLACE FUNCTION public.create_custom_role(
  _company_id UUID,
  _name TEXT,
  _description TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_role_id UUID;
  system_role_names TEXT[] := ARRAY['Administrador', 'Gestor Comercial', 'Financeiro', 'Corretor'];
BEGIN
  -- Validar que não é nome de cargo do sistema
  IF _name = ANY(system_role_names) THEN
    RAISE EXCEPTION 'Não é possível criar cargo com nome reservado do sistema';
  END IF;
  
  -- Criar cargo
  INSERT INTO public.roles (company_id, name, description, is_system_role)
  VALUES (_company_id, _name, _description, false)
  RETURNING id INTO new_role_id;
  
  RETURN new_role_id;
END;
$$;

-- 2.4 Função para atualizar permissões de cargo
CREATE OR REPLACE FUNCTION public.update_role_permissions(
  _role_id UUID,
  _module TEXT,
  _permissions JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.role_permissions (role_id, module, permissions)
  VALUES (_role_id, _module, _permissions)
  ON CONFLICT (role_id, module) 
  DO UPDATE SET 
    permissions = _permissions,
    updated_at = now();
END;
$$;

-- 2.5 Função para atribuir cargo a usuário
CREATE OR REPLACE FUNCTION public.assign_role_to_user(
  _user_id UUID,
  _role_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_company_id UUID;
  role_company_id UUID;
BEGIN
  -- Buscar company_id do usuário
  SELECT company_id INTO user_company_id
  FROM public.profiles
  WHERE user_id = _user_id;
  
  -- Buscar company_id do cargo
  SELECT company_id INTO role_company_id
  FROM public.roles
  WHERE id = _role_id;
  
  -- Validar que pertencem à mesma empresa
  IF user_company_id != role_company_id THEN
    RAISE EXCEPTION 'Cargo não pertence à empresa do usuário';
  END IF;
  
  -- Atribuir cargo
  UPDATE public.profiles
  SET role_id = _role_id, updated_at = now()
  WHERE user_id = _user_id;
END;
$$;

-- ============================================
-- FASE 3: RLS POLICIES
-- ============================================

-- 3.1 Habilitar RLS nas novas tabelas
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

-- 3.2 Policies para tabela roles
CREATE POLICY "users_view_company_roles"
ON public.roles FOR SELECT
TO authenticated
USING (company_id = get_user_company_id(auth.uid()));

CREATE POLICY "admin_create_custom_roles"
ON public.roles FOR INSERT
TO authenticated
WITH CHECK (
  company_id = get_user_company_id(auth.uid()) 
  AND has_role(auth.uid(), 'company_admin'::app_role)
  AND is_system_role = false
);

CREATE POLICY "admin_update_roles"
ON public.roles FOR UPDATE
TO authenticated
USING (
  company_id = get_user_company_id(auth.uid()) 
  AND has_role(auth.uid(), 'company_admin'::app_role)
);

CREATE POLICY "admin_delete_custom_roles"
ON public.roles FOR DELETE
TO authenticated
USING (
  company_id = get_user_company_id(auth.uid()) 
  AND has_role(auth.uid(), 'company_admin'::app_role)
  AND is_system_role = false
);

-- 3.3 Policies para tabela role_permissions
CREATE POLICY "users_view_role_permissions"
ON public.role_permissions FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.roles
    WHERE roles.id = role_permissions.role_id
    AND roles.company_id = get_user_company_id(auth.uid())
  )
);

CREATE POLICY "admin_manage_permissions"
ON public.role_permissions FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.roles
    WHERE roles.id = role_permissions.role_id
    AND roles.company_id = get_user_company_id(auth.uid())
  )
  AND has_role(auth.uid(), 'company_admin'::app_role)
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.roles
    WHERE roles.id = role_permissions.role_id
    AND roles.company_id = get_user_company_id(auth.uid())
  )
  AND has_role(auth.uid(), 'company_admin'::app_role)
);

-- ============================================
-- FASE 4: POPULAR CARGOS DO SISTEMA
-- ============================================

-- 4.1 Criar cargos do sistema para todas as empresas existentes
DO $$
DECLARE
  empresa RECORD;
  role_admin UUID;
  role_gestor UUID;
  role_financeiro UUID;
  role_corretor UUID;
BEGIN
  FOR empresa IN SELECT id FROM public.companies LOOP
    -- Criar Administrador
    INSERT INTO public.roles (company_id, name, description, is_system_role)
    VALUES (empresa.id, 'Administrador', 'Acesso total ao sistema', true)
    RETURNING id INTO role_admin;
    
    -- Permissões do Administrador (acesso total)
    INSERT INTO public.role_permissions (role_id, module, permissions) VALUES
    (role_admin, 'properties', '["view", "create", "edit", "delete", "export"]'::jsonb),
    (role_admin, 'clients', '["view", "create", "edit", "delete", "export"]'::jsonb),
    (role_admin, 'financial', '["view", "create", "edit", "delete", "export"]'::jsonb),
    (role_admin, 'reports', '["view", "export"]'::jsonb),
    (role_admin, 'portal', '["view", "edit"]'::jsonb),
    (role_admin, 'settings', '["view", "edit"]'::jsonb),
    (role_admin, 'users', '["view", "create", "edit", "delete"]'::jsonb);
    
    -- Criar Gestor Comercial
    INSERT INTO public.roles (company_id, name, description, is_system_role)
    VALUES (empresa.id, 'Gestor Comercial', 'Gestão de imóveis e clientes', true)
    RETURNING id INTO role_gestor;
    
    INSERT INTO public.role_permissions (role_id, module, permissions) VALUES
    (role_gestor, 'properties', '["view", "create", "edit", "delete", "export"]'::jsonb),
    (role_gestor, 'clients', '["view", "create", "edit", "delete", "export"]'::jsonb),
    (role_gestor, 'financial', '["view"]'::jsonb),
    (role_gestor, 'reports', '["view", "export"]'::jsonb),
    (role_gestor, 'portal', '["view", "edit"]'::jsonb),
    (role_gestor, 'settings', '[]'::jsonb),
    (role_gestor, 'users', '["view"]'::jsonb);
    
    -- Criar Financeiro
    INSERT INTO public.roles (company_id, name, description, is_system_role)
    VALUES (empresa.id, 'Financeiro', 'Gestão financeira e contratos', true)
    RETURNING id INTO role_financeiro;
    
    INSERT INTO public.role_permissions (role_id, module, permissions) VALUES
    (role_financeiro, 'properties', '["view"]'::jsonb),
    (role_financeiro, 'clients', '["view"]'::jsonb),
    (role_financeiro, 'financial', '["view", "create", "edit", "delete", "export"]'::jsonb),
    (role_financeiro, 'reports', '["view", "export"]'::jsonb),
    (role_financeiro, 'portal', '[]'::jsonb),
    (role_financeiro, 'settings', '[]'::jsonb),
    (role_financeiro, 'users', '[]'::jsonb);
    
    -- Criar Corretor
    INSERT INTO public.roles (company_id, name, description, is_system_role)
    VALUES (empresa.id, 'Corretor', 'Visualização e edição de imóveis e clientes', true)
    RETURNING id INTO role_corretor;
    
    INSERT INTO public.role_permissions (role_id, module, permissions) VALUES
    (role_corretor, 'properties', '["view", "edit"]'::jsonb),
    (role_corretor, 'clients', '["view", "create", "edit"]'::jsonb),
    (role_corretor, 'financial', '[]'::jsonb),
    (role_corretor, 'reports', '["view"]'::jsonb),
    (role_corretor, 'portal', '["view"]'::jsonb),
    (role_corretor, 'settings', '[]'::jsonb),
    (role_corretor, 'users', '[]'::jsonb);
  END LOOP;
END $$;

-- 4.2 Migrar usuários existentes para role_id baseado no campo role (texto)
UPDATE public.profiles p
SET role_id = (
  SELECT r.id FROM public.roles r
  WHERE r.company_id = p.company_id
  AND LOWER(r.name) = LOWER(p.role)
  AND r.is_system_role = true
  LIMIT 1
)
WHERE p.role IS NOT NULL AND p.role_id IS NULL;

-- 4.3 Atribuir cargo "Administrador" para usuários que são company_admin
UPDATE public.profiles p
SET role_id = (
  SELECT r.id FROM public.roles r
  WHERE r.company_id = p.company_id
  AND r.name = 'Administrador'
  AND r.is_system_role = true
  LIMIT 1
)
WHERE EXISTS (
  SELECT 1 FROM public.user_roles ur
  WHERE ur.user_id = p.user_id
  AND ur.role = 'company_admin'::app_role
)
AND p.role_id IS NULL;

-- ============================================
-- FASE 5: TRIGGERS
-- ============================================

-- Trigger para updated_at em roles
CREATE TRIGGER update_roles_updated_at
BEFORE UPDATE ON public.roles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger para updated_at em role_permissions
CREATE TRIGGER update_role_permissions_updated_at
BEFORE UPDATE ON public.role_permissions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();