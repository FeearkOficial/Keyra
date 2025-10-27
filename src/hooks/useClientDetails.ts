import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";

export function useClientDetails(clientId: string) {
  const { data: company } = useCompany();
  
  const clientQuery = useQuery({
    queryKey: ["client", clientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .eq("id", clientId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!clientId,
  });
  
  const contractsQuery = useQuery({
    queryKey: ["client-contracts", clientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contracts")
        .select("*, property:properties(title)")
        .eq("client_id", clientId)
        .eq("company_id", company?.id);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!clientId && !!company?.id,
  });
  
  const transactionsQuery = useQuery({
    queryKey: ["client-transactions", clientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("financial_transactions")
        .select("*")
        .eq("client_id", clientId)
        .eq("company_id", company?.id);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!clientId && !!company?.id,
  });
  
  return {
    client: clientQuery.data,
    contracts: contractsQuery.data || [],
    transactions: transactionsQuery.data || [],
    isLoading: clientQuery.isLoading,
  };
}
