-- Allow authenticated users to insert their own company_admin role during onboarding
-- This is restricted to only their own user_id and only the 'company_admin' role
CREATE POLICY "Users can assign themselves company_admin"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid() AND role = 'company_admin'::app_role
);