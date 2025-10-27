import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";

interface PlanLimits {
  max_users: number;
  max_properties: number;
  ai_credits_monthly: number;
  plan_name: string;
  is_trial: boolean;
}

export function usePlanLimits() {
  const { data: company } = useCompany();

  return useQuery({
    queryKey: ["plan-limits", company?.id],
    queryFn: async () => {
      if (!company?.id) return null;

      const { data, error } = await supabase
        .rpc("get_current_plan_limits", { _company_id: company.id });

      if (error) throw error;
      return data?.[0] as PlanLimits | null;
    },
    enabled: !!company?.id,
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
}
