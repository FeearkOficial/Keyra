-- Create employee_benefits table with proper RLS
CREATE TABLE IF NOT EXISTS public.employee_benefits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  benefit_type TEXT NOT NULL CHECK (benefit_type IN ('bonus', 'health_insurance', 'meal_voucher', 'transportation', 'other')),
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  description TEXT,
  payment_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.employee_benefits ENABLE ROW LEVEL SECURITY;

-- Policy: Employees can view only their own benefits
CREATE POLICY "employees_view_own_benefits" ON public.employee_benefits
FOR SELECT TO authenticated
USING (user_id = auth.uid());

-- Policy: Admins can view all benefits in their company
CREATE POLICY "admins_view_company_benefits" ON public.employee_benefits
FOR SELECT TO authenticated
USING (
  company_id = get_user_company_id(auth.uid()) 
  AND has_role(auth.uid(), 'company_admin')
);

-- Policy: Admins can insert benefits for their company
CREATE POLICY "admins_insert_benefits" ON public.employee_benefits
FOR INSERT TO authenticated
WITH CHECK (
  company_id = get_user_company_id(auth.uid()) 
  AND has_role(auth.uid(), 'company_admin')
);

-- Policy: Admins can update benefits in their company
CREATE POLICY "admins_update_benefits" ON public.employee_benefits
FOR UPDATE TO authenticated
USING (
  company_id = get_user_company_id(auth.uid()) 
  AND has_role(auth.uid(), 'company_admin')
);

-- Policy: Admins can delete benefits in their company
CREATE POLICY "admins_delete_benefits" ON public.employee_benefits
FOR DELETE TO authenticated
USING (
  company_id = get_user_company_id(auth.uid()) 
  AND has_role(auth.uid(), 'company_admin')
);

-- Add trigger for updated_at
CREATE TRIGGER update_employee_benefits_updated_at
BEFORE UPDATE ON public.employee_benefits
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for performance
CREATE INDEX idx_employee_benefits_user_id ON public.employee_benefits(user_id);
CREATE INDEX idx_employee_benefits_company_id ON public.employee_benefits(company_id);
CREATE INDEX idx_employee_benefits_payment_date ON public.employee_benefits(payment_date);