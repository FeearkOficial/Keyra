import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { toast } from "@/hooks/use-toast";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

export function useProperties() {
  const queryClient = useQueryClient();
  const { data: company } = useCompany();

  const query = useQuery({
    queryKey: ["properties", company?.id],
    queryFn: async () => {
      if (!company?.id) throw new Error("Company ID não encontrado");

      try {
        const { data, error } = await supabase
          .from("properties")
          .select(`
            *,
            client:clients(id, full_name),
            created_by_user:profiles(user_id, full_name)
          `)
          .eq("company_id", company.id)
          .order("created_at", { ascending: false });

        if (error) throw error;
        return data as any[];
      } catch (e) {
        console.error("Erro ao buscar imóveis (com relações). Fallback ativado:", e);
        
        // Fallback: busca simples sem relacionamentos
        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .eq("company_id", company.id)
          .order("created_at", { ascending: false });
        
        if (error) throw error;
        return data as any[];
      }
    },
    enabled: !!company,
  });

  const createMutation = useMutation({
    mutationFn: async (property: TablesInsert<"properties">) => {
      // Verificar se sessão está ativa
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        throw new Error("Sua sessão expirou. Por favor, faça login novamente.");
      }

      // Verificar limites antes de criar
      if (company?.id) {
        const { data: limits } = await supabase
          .rpc("get_current_plan_limits", { _company_id: company.id });

        if (limits && limits[0]) {
          const { count } = await supabase
            .from("properties")
            .select("id", { count: "exact", head: true })
            .eq("company_id", company.id);

          if (count !== null && count >= limits[0].max_properties) {
            throw new Error(
              `Você atingiu o limite de ${limits[0].max_properties} imóveis do plano ${limits[0].plan_name}. Faça upgrade para adicionar mais.`
            );
          }
        }
      }

      // Buscar o user_id do usuário logado
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Usuário não autenticado. Faça login novamente.");
      }

      const { data, error } = await supabase
        .from("properties")
        .insert({
          ...property,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (newProperty) => {
      // Atualização otimista do cache
      queryClient.setQueryData(["properties", company?.id], (old: any[] | undefined) => 
        [newProperty, ...(old ?? [])]
      );
      // Invalidar para refetch com dados atualizados
      queryClient.invalidateQueries({ queryKey: ["properties", company?.id] });
      toast({ title: "Imóvel criado com sucesso" });
    },
    onError: (error: any) => {
      console.error("Erro ao criar imóvel:", error);
      
      if (error.message?.includes("session") || error.message?.includes("autenticado")) {
        toast({ 
          title: "Sessão expirada", 
          description: "Faça login novamente para continuar.",
          variant: "destructive" 
        });
        setTimeout(() => {
          window.location.href = "/auth";
        }, 2000);
      } else if (error.message?.includes("limite")) {
        toast({ 
          title: "Limite atingido", 
          description: error.message,
          variant: "destructive" 
        });
      } else {
        toast({ 
          title: "Erro ao criar imóvel", 
          description: error.message || "Ocorreu um erro desconhecido",
          variant: "destructive" 
        });
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...updates }: TablesUpdate<"properties"> & { id: string }) => {
      const { data, error } = await supabase
        .from("properties")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      toast({ title: "Imóvel atualizado com sucesso" });
    },
    onError: () => {
      toast({ title: "Erro ao atualizar imóvel", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // First, get the property to access its images
      const { data: property } = await supabase
        .from("properties")
        .select("images")
        .eq("id", id)
        .single();

      // Delete images from storage if they exist
      if (property?.images && Array.isArray(property.images)) {
        const imagePaths = property.images.map((img: any) => img.path);
        if (imagePaths.length > 0) {
          await supabase.storage
            .from("property-images")
            .remove(imagePaths);
        }
      }

      // Delete the property
      const { error } = await supabase
        .from("properties")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      toast({ title: "Imóvel deletado com sucesso" });
    },
    onError: () => {
      toast({ title: "Erro ao deletar imóvel", variant: "destructive" });
    },
  });

  return {
    properties: query.data ?? [],
    isLoading: query.isLoading,
    createProperty: (data: TablesInsert<"properties">) => createMutation.mutateAsync(data),
    updateProperty: (data: TablesUpdate<"properties"> & { id: string }) => updateMutation.mutateAsync(data),
    deleteProperty: (id: string) => deleteMutation.mutateAsync(id),
  };
}
