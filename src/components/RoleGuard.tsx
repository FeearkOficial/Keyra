import { useProfile } from "@/hooks/useProfile";
import { useRoles } from "@/hooks/useRoles";

export function RoleGuard({
  allowedRoles,
  children,
  fallback = null,
}: {
  allowedRoles: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { data: profile } = useProfile();
  const { data: roles } = useRoles();

  if (!profile?.role_id || !roles) {
    return <>{fallback}</>;
  }

  const userRole = roles.find((r) => r.id === profile.role_id);

  if (!userRole || !allowedRoles.includes(userRole.name)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
