-- Corrigir função is_subscription_active para bloquear corretamente após trial expirar
CREATE OR REPLACE FUNCTION public.is_subscription_active(_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 
    FROM public.subscriptions
    WHERE company_id = _company_id
      AND status = 'active'
      AND (
        -- Se tem trial ativo, verificar se não expirou
        (trial_ends_at IS NOT NULL AND trial_ends_at > now())
        OR
        -- Se não tem trial, verificar expires_at
        (trial_ends_at IS NULL AND (expires_at IS NULL OR expires_at > now()))
      )
  )
$function$;