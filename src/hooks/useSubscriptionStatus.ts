import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";

export function useSubscriptionStatus() {
  const { data: company } = useCompany();

  return useQuery({
    queryKey: ["subscription-status", company?.id],
    queryFn: async () => {
      if (!company?.id) return null;

      const { data, error } = await supabase
        .rpc("is_subscription_active", { _company_id: company.id });

      if (error) throw error;
      return { isActive: data as boolean };
    },
    enabled: !!company?.id,
    refetchInterval: 60000, // Revalidar a cada 1 minuto
  });
}
