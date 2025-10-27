import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { useLogout } from "@/hooks/useLogout";
import { toast } from "sonner";

export function InactiveUserGuard({ children }: { children: React.ReactNode }) {
  const { data: profile, isLoading } = useProfile();
  const { logout } = useLogout();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && profile && profile.is_active === false) {
      toast.error("Sua conta foi inativada. Entre em contato com o administrador.");
      logout();
    }
  }, [profile, isLoading, logout, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (profile && profile.is_active === false) {
    return null;
  }

  return <>{children}</>;
}
