import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ModuleName, PermissionAction } from "./usePermissions";

export interface RolePermission {
  id: string;
  role_id: string;
  module: string;
  permissions: PermissionAction[];
}

export function useRolePermissions(roleId: string | null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["role-permissions", roleId],
    queryFn: async () => {
      if (!roleId) return [];

      const { data, error } = await supabase
        .from("role_permissions")
        .select("*")
        .eq("role_id", roleId);

      if (error) throw error;
      return (data || []) as RolePermission[];
    },
    enabled: !!roleId,
    staleTime: 1000 * 60 * 5,
  });

  const updatePermissions = useMutation({
    mutationFn: async (data: {
      roleId: string;
      module: ModuleName;
      permissions: PermissionAction[];
    }) => {
      const { error } = await (supabase as any)
        .rpc("update_role_permissions", {
          _role_id: data.roleId,
          _module: data.module,
          _permissions: JSON.stringify(data.permissions),
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["role-permissions"] });
      queryClient.invalidateQueries({ queryKey: ["permissions"] });
      toast.success("Permissões atualizadas com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao atualizar permissões");
    },
  });

  return {
    ...query,
    updatePermissions,
  };
}
