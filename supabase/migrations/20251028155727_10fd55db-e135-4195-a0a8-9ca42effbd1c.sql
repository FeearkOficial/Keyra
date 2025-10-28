-- Add broker_id column to contracts table
ALTER TABLE public.contracts 
ADD COLUMN IF NOT EXISTS broker_id uuid REFERENCES public.profiles(user_id) ON DELETE SET NULL;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_contracts_broker_id ON public.contracts(broker_id);

-- Add comment
COMMENT ON COLUMN public.contracts.broker_id IS 'Corretor responsável pelo contrato';