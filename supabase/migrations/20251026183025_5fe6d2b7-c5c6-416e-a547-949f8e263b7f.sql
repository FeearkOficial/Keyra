-- Ensure unique constraints for upsert operations used in onboarding
-- 1) Each user can own at most one company
CREATE UNIQUE INDEX IF NOT EXISTS companies_owner_user_id_unique
  ON public.companies (owner_user_id)
  WHERE owner_user_id IS NOT NULL;

-- 2) Each user has a single profile
CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_id_unique
  ON public.profiles (user_id);

-- 3) Prevent duplicate roles per user
CREATE UNIQUE INDEX IF NOT EXISTS user_roles_user_id_role_unique
  ON public.user_roles (user_id, role);
