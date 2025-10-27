import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { PlanFeature } from "./usePlanFeatures";

export function useFeatureCheck(feature: PlanFeature) {
  const { data: company } = useCompany();

  return useQuery({
    queryKey: ["feature-check", company?.id, feature],
    queryFn: async () => {
      if (!company?.id) return false;

      const { data, error } = await supabase.rpc("has_plan_feature", {
        _company_id: company.id,
        _feature: feature,
      });

      if (error) throw error;
      return data as boolean;
    },
    enabled: !!company?.id,
    staleTime: 1000 * 60 * 5,
  });
}
