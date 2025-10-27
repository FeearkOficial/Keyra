-- Adicionar coluna fixed_salary_cents se não existir
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS fixed_salary_cents INTEGER DEFAULT 0;

-- Criar índice para performance
CREATE INDEX IF NOT EXISTS idx_profiles_company_salary 
  ON profiles(company_id, fixed_salary_cents);

-- Remover função antiga e recriar com novos campos
DROP FUNCTION IF EXISTS get_team_members(uuid);

CREATE OR REPLACE FUNCTION get_team_members(_company_id UUID)
RETURNS TABLE(
  user_id UUID,
  full_name TEXT,
  email TEXT,
  role TEXT,
  role_id UUID,
  avatar_url TEXT,
  created_at TIMESTAMPTZ,
  is_active BOOLEAN,
  admission_date DATE,
  dismissal_date DATE,
  fixed_salary_cents INTEGER
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.user_id,
    p.full_name,
    au.email,
    r.name as role,
    p.role_id,
    p.avatar_url,
    p.created_at,
    p.is_active,
    p.admission_date,
    p.dismissal_date,
    COALESCE(p.fixed_salary_cents, 0) as fixed_salary_cents
  FROM profiles p
  JOIN auth.users au ON p.user_id = au.id
  LEFT JOIN roles r ON p.role_id = r.id
  WHERE p.company_id = _company_id
  ORDER BY p.created_at DESC;
$$;