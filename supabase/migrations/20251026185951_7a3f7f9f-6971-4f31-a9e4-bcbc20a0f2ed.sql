-- Fix companies RLS SELECT policy to allow reading by owner_user_id
-- This allows onboarding to work properly even before profile is updated

DROP POLICY IF EXISTS "Read own company or super_admin" ON public.companies;

CREATE POLICY "Read own company or super_admin"
  ON public.companies
  FOR SELECT
  USING (
    (id = get_user_company_id(auth.uid())) 
    OR (owner_user_id = auth.uid())
    OR has_role(auth.uid(), 'super_admin'::app_role)
  );