import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { toast } from "@/hooks/use-toast";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

export function useFinancial() {
  const queryClient = useQueryClient();
  const { data: company } = useCompany();

  const query = useQuery({
    queryKey: ["financial_transactions", company?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("financial_transactions")
        .select(`
          *,
          contract:contracts(contract_number, property:properties(title)),
          broker:profiles!broker_id(full_name),
          client:clients(full_name)
        `)
        .eq("company_id", company?.id)
        .order("due_date", { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!company,
  });

  const createMutation = useMutation({
    mutationFn: async (transaction: TablesInsert<"financial_transactions">) => {
      const { data, error } = await supabase
        .from("financial_transactions")
        .insert(transaction)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["financial_transactions"] });
      toast({ title: "Transação criada com sucesso" });
    },
    onError: () => {
      toast({ title: "Erro ao criar transação", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...updates }: TablesUpdate<"financial_transactions"> & { id: string }) => {
      const { data, error } = await supabase
        .from("financial_transactions")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["financial_transactions"] });
      toast({ title: "Transação atualizada com sucesso" });
    },
    onError: () => {
      toast({ title: "Erro ao atualizar transação", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("financial_transactions")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["financial_transactions"] });
      toast({ title: "Transação deletada com sucesso" });
    },
    onError: () => {
      toast({ title: "Erro ao deletar transação", variant: "destructive" });
    },
  });

  return {
    transactions: query.data ?? [],
    isLoading: query.isLoading,
    createTransaction: createMutation.mutate,
    updateTransaction: updateMutation.mutate,
    deleteTransaction: deleteMutation.mutate,
  };
}
