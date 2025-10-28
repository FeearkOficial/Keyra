-- Política para permitir que admins deletem usuários da mesma empresa
CREATE POLICY "Company admins can delete team members"
ON public.profiles
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM profiles admin_profile
    WHERE admin_profile.user_id = auth.uid()
      AND admin_profile.company_id = profiles.company_id
      AND (
        has_role(auth.uid(), 'company_admin'::app_role)
        OR has_role(auth.uid(), 'super_admin'::app_role)
      )
  )
  AND profiles.user_id != auth.uid() -- Impede auto-deleção
);