-- Fix companies RLS to allow upsert during onboarding
-- Drop old policy and create new ones that handle both INSERT and UPDATE

DROP POLICY IF EXISTS "Create company (owner is creator)" ON public.companies;

-- Allow users to insert their own company
CREATE POLICY "Users can insert their own company"
  ON public.companies
  FOR INSERT
  WITH CHECK (owner_user_id = auth.uid());

-- Allow users to update their own company (for upsert)
CREATE POLICY "Users can update their own company"
  ON public.companies
  FOR UPDATE
  USING (owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());
