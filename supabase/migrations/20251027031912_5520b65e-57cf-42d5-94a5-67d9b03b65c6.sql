-- Adicionar campos de data de admissão e demissão na tabela profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS admission_date DATE,
ADD COLUMN IF NOT EXISTS dismissal_date DATE;

-- Criar tabela para armazenar permissões granulares dos usuários
CREATE TABLE IF NOT EXISTS public.user_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, module)
);

-- Enable RLS
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;

-- Política para ver próprias permissões
CREATE POLICY "Users can view own permissions"
ON public.user_permissions
FOR SELECT
USING (user_id = auth.uid());

-- Política para admins gerenciarem permissões
CREATE POLICY "Admins can manage permissions"
ON public.user_permissions
FOR ALL
USING (
  has_role(auth.uid(), 'company_admin'::app_role) 
  OR has_role(auth.uid(), 'super_admin'::app_role)
)
WITH CHECK (
  has_role(auth.uid(), 'company_admin'::app_role) 
  OR has_role(auth.uid(), 'super_admin'::app_role)
);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_user_permissions_updated_at
BEFORE UPDATE ON public.user_permissions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Função para obter permissões do usuário
CREATE OR REPLACE FUNCTION public.get_user_permissions(_user_id UUID, _module TEXT)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT permissions 
  FROM public.user_permissions
  WHERE user_id = _user_id AND module = _module
  LIMIT 1;
$$;

-- Função para verificar limite de usuários antes de criar
CREATE OR REPLACE FUNCTION public.check_user_limit(_company_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  current_users INTEGER;
  max_users_allowed INTEGER;
BEGIN
  -- Buscar limite de usuários do plano atual
  SELECT pl.max_users INTO max_users_allowed
  FROM public.subscriptions s
  JOIN public.plans pl ON s.plan_id = pl.id
  WHERE s.company_id = _company_id
    AND s.status = 'active'
  ORDER BY s.created_at DESC
  LIMIT 1;

  -- Se não encontrou plano, retorna false
  IF max_users_allowed IS NULL THEN
    RETURN false;
  END IF;

  -- Contar usuários atuais da empresa
  SELECT COUNT(*) INTO current_users
  FROM public.profiles
  WHERE company_id = _company_id;

  -- Retornar se ainda há espaço
  RETURN current_users < max_users_allowed;
END;
$$;