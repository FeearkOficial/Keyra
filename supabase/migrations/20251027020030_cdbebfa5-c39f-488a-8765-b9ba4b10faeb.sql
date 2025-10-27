-- Adicionar coluna stripe_price_id na tabela plans
ALTER TABLE public.plans
ADD COLUMN IF NOT EXISTS stripe_price_id TEXT;

-- Adicionar coluna stripe_product_id na tabela plans
ALTER TABLE public.plans
ADD COLUMN IF NOT EXISTS stripe_product_id TEXT;

-- Criar índice para busca rápida
CREATE INDEX IF NOT EXISTS idx_plans_stripe_price_id ON public.plans(stripe_price_id);
CREATE INDEX IF NOT EXISTS idx_plans_stripe_product_id ON public.plans(stripe_product_id);

-- Adicionar tabela para mapear customers do Stripe
CREATE TABLE IF NOT EXISTS public.stripe_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL UNIQUE,
  stripe_customer_id TEXT NOT NULL UNIQUE,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.stripe_customers ENABLE ROW LEVEL SECURITY;

-- RLS Policies para stripe_customers
CREATE POLICY "Users can view own company stripe info"
ON public.stripe_customers
FOR SELECT
USING (company_id = get_user_company_id(auth.uid()) OR has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Company admin can manage stripe info"
ON public.stripe_customers
FOR ALL
USING (
  (company_id = get_user_company_id(auth.uid()) AND has_role(auth.uid(), 'company_admin'::app_role))
  OR has_role(auth.uid(), 'super_admin'::app_role)
)
WITH CHECK (
  (company_id = get_user_company_id(auth.uid()) AND has_role(auth.uid(), 'company_admin'::app_role))
  OR has_role(auth.uid(), 'super_admin'::app_role)
);

-- Trigger para updated_at
CREATE TRIGGER update_stripe_customers_updated_at
BEFORE UPDATE ON public.stripe_customers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();