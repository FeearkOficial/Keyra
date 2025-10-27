import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type ModuleName = 
  | "properties"
  | "clients"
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

      // @ts-ignore - Nova função RPC
      const { data, error } = await supabase.rpc("get_user_permissions", {
        _user_id: user.id,
        _module: module,
      }) as any;

      if (error) throw error;
      return (data || []) as PermissionAction[];
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 5,
  });
}

export function useHasPermission(module: ModuleName, action: PermissionAction) {
  const { data: permissions = [] } = usePermissions(module);
  return Array.isArray(permissions) && permissions.includes(action);
}
