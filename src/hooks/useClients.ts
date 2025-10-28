import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { toast } from "@/hooks/use-toast";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

export function useClients() {
  const queryClient = useQueryClient();
  const { data: company } = useCompany();

  const query = useQuery({
    queryKey: ["clients", company?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Tables<"clients">[];
    },
    enabled: !!company,
  });

  const createMutation = useMutation({
    mutationFn: async (client: TablesInsert<"clients">) => {
      const { data, error } = await supabase
        .from("clients")
        .insert(client)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast({ title: "Cliente criado com sucesso" });
    },
    onError: (error: any) => {
      console.error("Erro ao criar cliente:", error);
      
      let errorMessage = "Erro ao criar cliente";
      
      if (error.code === 'PGRST204' || error.message?.includes("does not exist")) {
        errorMessage = "Erro de configuração: campo não encontrado no banco de dados. Entre em contato com o suporte.";
      } else if (error.code === '23502') {
        errorMessage = "Preencha todos os campos obrigatórios";
      } else if (error.code === '23505') {
        errorMessage = "Cliente com estes dados já existe";
      } else if (error.code === '42501') {
        errorMessage = "Você não tem permissão para criar clientes";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({ 
        title: "Erro ao criar cliente",
        description: errorMessage,
        variant: "destructive" 
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...updates }: TablesUpdate<"clients"> & { id: string }) => {
      const { data, error } = await supabase
        .from("clients")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast({ title: "Cliente atualizado com sucesso" });
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar cliente:", error);
      
      let errorMessage = "Erro ao atualizar cliente";
      
      if (error.code === 'PGRST204' || error.message?.includes("does not exist")) {
        errorMessage = "Erro de configuração: campo não encontrado no banco de dados. Entre em contato com o suporte.";
      } else if (error.code === '23502') {
        errorMessage = "Preencha todos os campos obrigatórios";
      } else if (error.code === '23505') {
        errorMessage = "Cliente com estes dados já existe";
      } else if (error.code === '42501') {
        errorMessage = "Você não tem permissão para atualizar clientes";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({ 
        title: "Erro ao atualizar cliente",
        description: errorMessage,
        variant: "destructive" 
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("clients")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast({ title: "Cliente deletado com sucesso" });
    },
    onError: () => {
      toast({ title: "Erro ao deletar cliente", variant: "destructive" });
    },
  });

  return {
    clients: query.data ?? [],
    isLoading: query.isLoading,
    createClient: createMutation.mutate,
    updateClient: updateMutation.mutate,
    deleteClient: deleteMutation.mutate,
  };
}
