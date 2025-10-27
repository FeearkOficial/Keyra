import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useSubscriptionStatus } from "@/hooks/useSubscriptionStatus";

interface SubscriptionGuardProps {
  children: ReactNode;
}

export function SubscriptionGuard({ children }: SubscriptionGuardProps) {
  const { data: status, isLoading, error } = useSubscriptionStatus();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Se houve erro ou subscription não está ativa, bloquear
  if (error || !status || !status.isActive) {
    return <Navigate to="/subscription-expired" replace />;
  }

  return <>{children}</>;
}
