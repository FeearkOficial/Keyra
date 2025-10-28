import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type ModuleName = 
  | "properties"
  | "clients"
  | "contracts"
  | "financial"
  | "reports"
  | "portal"
  | "settings"
  | "users";

export type PermissionAction = 
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "export";

export function usePermissions(module: ModuleName) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["permissions", user?.id, module],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await (supabase as any).rpc("get_user_effective_permissions", {
        _user_id: user.id,
        _module: module,
      });

      if (error) throw error;
      
      // Parse JSON string to array
      const permissions = typeof data === 'string' ? JSON.parse(data) : data;
      return (permissions || []) as PermissionAction[];
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 5,
  });
}

export function useHasPermission(module: ModuleName, action: PermissionAction) {
  const { data: permissions = [] } = usePermissions(module);
  return Array.isArray(permissions) && permissions.includes(action);
}
