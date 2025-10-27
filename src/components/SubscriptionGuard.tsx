import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useSubscriptionStatus } from "@/hooks/useSubscriptionStatus";

interface SubscriptionGuardProps {
  children: ReactNode;
}

export function SubscriptionGuard({ children }: SubscriptionGuardProps) {
  const { data: status, isLoading } = useSubscriptionStatus();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Se subscription não está ativa, redirecionar para página de bloqueio
  if (status && !status.isActive) {
    return <Navigate to="/subscription-expired" replace />;
  }

  return <>{children}</>;
}
