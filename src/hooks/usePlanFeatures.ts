import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";

export type PlanFeature =
  | "properties_management"
  | "clients_management"
  | "contracts_management"
  | "financial_full"
  | "reports_basic"
  | "reports_advanced"
  | "reports_export"
  | "client_portal"
  | "bi_advanced"
  | "team_management"
  | "api_access"
  | "white_label";

interface PlanFeatureData {
  feature: PlanFeature;
  enabled: boolean;
  metadata?: Record<string, any>;
}

export function usePlanFeatures() {
  const { data: company } = useCompany();

  return useQuery({
    queryKey: ["plan-features", company?.id],
    queryFn: async () => {
      if (!company?.id) return [];

      const { data, error } = await supabase
        .from("subscriptions")
        .select(`
          plan_id,
          plans!inner (
            plan_features (
              feature,
              enabled,
              metadata
            )
          )
        `)
        .eq("company_id", company.id)
        .eq("status", "active")
        .single();

      if (error && error.code !== "PGRST116") throw error;
      
      const features = data?.plans?.plan_features || [];
      return features as PlanFeatureData[];
    },
    enabled: !!company?.id,
    staleTime: 1000 * 60 * 5,
  });
}

export function useHasFeature(feature: PlanFeature): boolean {
  const { data: features = [] } = usePlanFeatures();
  return features.some((f) => f.feature === feature && f.enabled);
}
