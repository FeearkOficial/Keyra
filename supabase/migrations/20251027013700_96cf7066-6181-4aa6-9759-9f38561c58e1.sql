-- 1. Inserir plano Demo (usando 'month' como interval)
INSERT INTO public.plans (
  name, 
  interval, 
  price_cents, 
  max_users, 
  max_properties,
  ai_credits_monthly,
  priority_support,
  active,
  features
) VALUES (
  'Demo',
  'month',
  0,
  1,
  10,
  0,
  false,
  true,
  '{"modules": ["Imóveis", "Clientes"], "restrictions": ["Sem exportação de dados", "Marca d''água em relatórios"]}'::jsonb
) ON CONFLICT DO NOTHING;

-- 2. Adicionar campo trial_ends_at em subscriptions
ALTER TABLE public.subscriptions
ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ;

-- Criar índice para queries de expiração
CREATE INDEX IF NOT EXISTS idx_subscriptions_trial_ends_at 
ON public.subscriptions(trial_ends_at) 
WHERE status = 'active' AND trial_ends_at IS NOT NULL;

-- 3. Criar tabela de audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  company_id UUID,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  old_data JSONB,
  new_data JSONB,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_company_id ON public.audit_logs(company_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS: usuários podem ver seus próprios logs
CREATE POLICY "Users can view own audit logs"
ON public.audit_logs FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR company_id = get_user_company_id(auth.uid()));

-- 4. Função para verificar se subscription está ativa
CREATE OR REPLACE FUNCTION public.is_subscription_active(_company_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.subscriptions
    WHERE company_id = _company_id
      AND status = 'active'
      AND (
        expires_at IS NULL 
        OR expires_at > now()
      )
      AND (
        trial_ends_at IS NULL 
        OR trial_ends_at > now()
      )
  )
$$;

-- 5. Função para obter limites do plano atual
CREATE OR REPLACE FUNCTION public.get_current_plan_limits(_company_id UUID)
RETURNS TABLE(
  max_users INT,
  max_properties INT,
  ai_credits_monthly INT,
  plan_name TEXT,
  is_trial BOOLEAN
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    p.max_users,
    p.max_properties,
    p.ai_credits_monthly,
    p.name,
    (s.trial_ends_at IS NOT NULL AND s.trial_ends_at > now()) as is_trial
  FROM public.subscriptions s
  JOIN public.plans p ON s.plan_id = p.id
  WHERE s.company_id = _company_id
    AND s.status = 'active'
  ORDER BY s.created_at DESC
  LIMIT 1
$$;