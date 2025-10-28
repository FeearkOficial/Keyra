import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { toast } from "@/hooks/use-toast";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

export function useContracts() {
  const queryClient = useQueryClient();
  const { data: company } = useCompany();

  const query = useQuery({
    queryKey: ["contracts", company?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contracts")
        .select(`
          *,
          property:properties(*),
          client:clients(*)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!company,
  });

  const createMutation = useMutation({
    mutationFn: async (contract: TablesInsert<"contracts">) => {
      // Garantir que company_id está sempre presente
      const sanitizedContract = {
        ...contract,
        company_id: contract.company_id ?? company?.id,
        end_date: contract.end_date || null,
        payment_method: contract.payment_method || null,
        terms: contract.terms || null,
        commission_percentage: contract.commission_percentage || null,
        commission_amount_cents: contract.commission_amount_cents || null,
      };

      const { error } = await supabase
        .from("contracts")
        .insert(sanitizedContract);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      toast({ title: "Contrato criado com sucesso" });
    },
    onError: (error: any) => {
      console.error("Erro ao criar contrato:", error);
      
      let errorMessage = "Erro ao criar contrato";
      
      if (error.code === '23505') {
        errorMessage = "Número de contrato já existe. Por favor, tente novamente.";
      } else if (error.code === '23502') {
        // Extrair o campo que está faltando de error.details ou error.message
        const missingField = 
          error.details?.match(/column "(\w+)"/)?.[1] ||
          error.message?.match(/column "(\w+)"/)?.[1] ||
          error.message?.match(/null value in column "(\w+)"/)?.[1];
        
        const fieldNames: Record<string, string> = {
          company_id: "Empresa não identificada",
          contract_number: "Número do contrato é obrigatório",
          property_id: "Imóvel é obrigatório",
          client_id: "Cliente é obrigatório",
          contract_type: "Tipo de contrato é obrigatório",
          start_date: "Data de início é obrigatória",
          value_cents: "Valor do contrato é obrigatório",
        };
        errorMessage = missingField && fieldNames[missingField] 
          ? fieldNames[missingField]
          : error.message || "Preencha todos os campos obrigatórios";
      } else if (error.code === '23503') {
        errorMessage = "Imóvel, cliente ou corretor selecionado é inválido";
      } else if (error.code === '42501') {
        errorMessage = "Você não tem permissão para criar contratos";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({ 
        title: "Erro ao criar contrato",
        description: errorMessage,
        variant: "destructive" 
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...updates }: TablesUpdate<"contracts"> & { id: string }) => {
      const { data, error } = await supabase
        .from("contracts")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      toast({ title: "Contrato atualizado com sucesso" });
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar contrato:", error);
      
      let errorMessage = "Erro ao atualizar contrato";
      
      if (error.code === '23505') {
        errorMessage = "Número de contrato já existe. Use outro número.";
      } else if (error.code === '23502') {
        // Extrair o campo que está faltando de error.details ou error.message
        const missingField = 
          error.details?.match(/column "(\w+)"/)?.[1] ||
          error.message?.match(/column "(\w+)"/)?.[1] ||
          error.message?.match(/null value in column "(\w+)"/)?.[1];
        
        const fieldNames: Record<string, string> = {
          company_id: "Empresa não identificada",
          contract_number: "Número do contrato é obrigatório",
          property_id: "Imóvel é obrigatório",
          client_id: "Cliente é obrigatório",
          contract_type: "Tipo de contrato é obrigatório",
          start_date: "Data de início é obrigatória",
          value_cents: "Valor do contrato é obrigatório",
        };
        errorMessage = missingField && fieldNames[missingField] 
          ? fieldNames[missingField]
          : error.message || "Preencha todos os campos obrigatórios";
      } else if (error.code === '23503') {
        errorMessage = "Imóvel, cliente ou corretor selecionado é inválido";
      } else if (error.code === '42501') {
        errorMessage = "Você não tem permissão para atualizar contratos";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({ 
        title: "Erro ao atualizar contrato",
        description: errorMessage,
        variant: "destructive" 
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("contracts")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      toast({ title: "Contrato deletado com sucesso" });
    },
    onError: () => {
      toast({ title: "Erro ao deletar contrato", variant: "destructive" });
    },
  });

  return {
    contracts: query.data ?? [],
    isLoading: query.isLoading,
    createContract: createMutation.mutateAsync,
    updateContract: updateMutation.mutateAsync,
    deleteContract: deleteMutation.mutate,
  };
}
