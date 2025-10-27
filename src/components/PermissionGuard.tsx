import { useHasPermission, ModuleName, PermissionAction } from "@/hooks/usePermissions";

export function PermissionGuard({
  module,
  action,
  children,
  fallback = null,
}: {
  module: ModuleName;
  action: PermissionAction;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const hasPermission = useHasPermission(module, action);

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
