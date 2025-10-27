-- Add is_active column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true NOT NULL;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON profiles(is_active);

-- Update existing users with dismissal_date to be inactive
UPDATE profiles 
SET is_active = false 
WHERE dismissal_date IS NOT NULL AND dismissal_date <= CURRENT_DATE;

-- Create RPC function to toggle user status
CREATE OR REPLACE FUNCTION public.toggle_user_status(_user_id UUID, _is_active BOOLEAN)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _admin_company_id UUID;
  _target_company_id UUID;
  _admin_user_id UUID;
  _result JSONB;
BEGIN
  -- Get the admin user ID
  _admin_user_id := auth.uid();
  
  -- Verify admin is authenticated
  IF _admin_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Usuário não autenticado');
  END IF;
  
  -- Prevent user from deactivating themselves
  IF _admin_user_id = _user_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'Você não pode inativar sua própria conta');
  END IF;
  
  -- Get admin company_id
  SELECT company_id INTO _admin_company_id
  FROM profiles
  WHERE user_id = _admin_user_id;
  
  -- Verify admin has company_admin role
  IF NOT has_role(_admin_user_id, 'company_admin') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Apenas administradores podem alterar status de usuários');
  END IF;
  
  -- Get target user company_id
  SELECT company_id INTO _target_company_id
  FROM profiles
  WHERE user_id = _user_id;
  
  -- Verify both users belong to same company
  IF _admin_company_id != _target_company_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'Usuário não pertence à sua empresa');
  END IF;
  
  -- Update user status
  UPDATE profiles
  SET 
    is_active = _is_active,
    dismissal_date = CASE 
      WHEN _is_active = false THEN COALESCE(dismissal_date, CURRENT_DATE)
      ELSE NULL
    END,
    updated_at = now()
  WHERE user_id = _user_id;
  
  -- Log audit
  INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata, company_id)
  VALUES (
    _admin_user_id,
    CASE WHEN _is_active THEN 'reactivate_user' ELSE 'deactivate_user' END,
    'profile',
    _user_id,
    jsonb_build_object('is_active', _is_active),
    _admin_company_id
  );
  
  RETURN jsonb_build_object('success', true, 'message', 'Status atualizado com sucesso');
END;
$$;

-- Update get_team_members to include is_active
CREATE OR REPLACE FUNCTION public.get_team_members(_company_id UUID)
RETURNS TABLE (
  user_id UUID,
  full_name TEXT,
  email TEXT,
  role TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ,
  is_active BOOLEAN
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.user_id,
    p.full_name,
    au.email,
    p.role,
    p.avatar_url,
    p.created_at,
    p.is_active
  FROM profiles p
  JOIN auth.users au ON p.user_id = au.id
  WHERE p.company_id = _company_id
  ORDER BY p.created_at DESC;
$$;

-- Add RLS policy to block inactive users from accessing data
CREATE POLICY "Inactive users can only view own profile"
ON profiles
FOR SELECT
TO authenticated
USING (
  is_active = true 
  OR user_id = auth.uid()
  OR has_role(auth.uid(), 'company_admin')
  OR has_role(auth.uid(), 'super_admin')
);