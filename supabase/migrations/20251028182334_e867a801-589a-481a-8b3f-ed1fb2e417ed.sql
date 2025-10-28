-- Fix admin role setup for Demo plan users

-- Step 1: Create function to setup admin role for company
CREATE OR REPLACE FUNCTION public.setup_admin_role_for_company(
  _company_id UUID,
  _user_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_role_id UUID;
BEGIN
  -- 1. Find or create "Administrador" role
  SELECT id INTO admin_role_id
  FROM roles
  WHERE company_id = _company_id AND name = 'Administrador'
  LIMIT 1;
  
  IF admin_role_id IS NULL THEN
    -- Create Administrador role
    INSERT INTO roles (company_id, name, description, is_system_role)
    VALUES (_company_id, 'Administrador', 'Acesso completo a todos os módulos', true)
    RETURNING id INTO admin_role_id;
    
    -- Create permissions for all modules
    INSERT INTO role_permissions (role_id, module, permissions) VALUES
      (admin_role_id, 'properties', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (admin_role_id, 'clients', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (admin_role_id, 'contracts', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (admin_role_id, 'financial', '["view", "create", "edit", "delete", "export"]'::jsonb),
      (admin_role_id, 'reports', '["view", "export"]'::jsonb),
      (admin_role_id, 'users', '["view", "create", "edit", "delete"]'::jsonb),
      (admin_role_id, 'settings', '["view", "edit"]'::jsonb),
      (admin_role_id, 'portal', '["view", "edit"]'::jsonb);
  END IF;
  
  -- 2. Assign role to user
  UPDATE profiles
  SET role_id = admin_role_id, updated_at = now()
  WHERE user_id = _user_id;
  
  RETURN admin_role_id;
END;
$$;

-- Step 2: Fix existing users without role_id
DO $$
DECLARE
  profile_record RECORD;
  admin_role_id UUID;
BEGIN
  FOR profile_record IN 
    SELECT p.user_id, p.company_id
    FROM profiles p
    WHERE p.role_id IS NULL 
      AND p.company_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM user_roles ur 
        WHERE ur.user_id = p.user_id 
          AND ur.role = 'company_admin'
      )
  LOOP
    -- Call function for each user
    SELECT public.setup_admin_role_for_company(
      profile_record.company_id,
      profile_record.user_id
    ) INTO admin_role_id;
    
    RAISE NOTICE 'Assigned role % to user %', 
      admin_role_id, profile_record.user_id;
  END LOOP;
END $$;