import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { toast } from "sonner";

export interface Role {
  id: string;
  name: string;
  description: string | null;
  is_system_role: boolean;
  created_at: string;
  user_count: number;
}

export function useRoles() {
  const { data: company } = useCompany();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["roles", company?.id],
    queryFn: async () => {
      if (!company?.id) return [];

      const { data, error } = await (supabase as any)
        .rpc("get_company_roles", { _company_id: company.id });

      if (error) throw error;
      return (data || []) as Role[];
    },
    enabled: !!company?.id,
    staleTime: 1000 * 60 * 5,
  });

  const createCustomRole = useMutation({
    mutationFn: async (data: { name: string; description: string }) => {
      if (!company?.id) throw new Error("Company not found");

      const { data: result, error } = await (supabase as any)
        .rpc("create_custom_role", {
          _company_id: company.id,
          _name: data.name,
          _description: data.description,
        });

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast.success("Cargo criado com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao criar cargo");
    },
  });

  const deleteRole = useMutation({
    mutationFn: async (roleId: string) => {
      const { error } = await supabase
        .from("roles")
        .delete()
        .eq("id", roleId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast.success("Cargo removido com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao remover cargo");
    },
  });

  const updateRole = useMutation({
    mutationFn: async (data: { roleId: string; name?: string; description?: string }) => {
      const updateData: any = {};
      if (data.name) updateData.name = data.name;
      if (data.description !== undefined) updateData.description = data.description;

      const { error } = await supabase
        .from("roles")
        .update(updateData)
        .eq("id", data.roleId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast.success("Cargo atualizado com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao atualizar cargo");
    },
  });

  return {
    ...query,
    createCustomRole,
    deleteRole,
    updateRole,
  };
}
