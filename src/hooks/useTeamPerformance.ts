import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";

export function useTeamPerformance(dateFrom?: string, dateTo?: string) {
  const { data: company } = useCompany();
  
  return useQuery({
    queryKey: ["team-performance", company?.id, dateFrom, dateTo],
    queryFn: async () => {
      if (!company?.id) return [];
      
      const from = dateFrom || new Date(new Date().setDate(1)).toISOString().split('T')[0];
      const to = dateTo || new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase.rpc("get_team_performance", {
        _company_id: company.id,
        _date_from: from,
        _date_to: to,
      });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!company?.id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
