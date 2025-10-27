import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";

export function useBrokers() {
  const { data: company } = useCompany();
  
  return useQuery({
    queryKey: ["brokers", company?.id],
    queryFn: async () => {
      if (!company?.id) return [];
      
      const { data, error } = await supabase.rpc("get_active_brokers", {
        _company_id: company.id
      });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!company?.id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
