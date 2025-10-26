import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useCompany } from "@/hooks/useCompany";

interface CompanyGateProps {
  children: ReactNode;
}

export function CompanyGate({ children }: CompanyGateProps) {
  const { data: company, isLoading, isFetching } = useCompany();
  const location = useLocation();

  // Don't redirect if we're already on the onboarding page
  if (location.pathname === "/onboarding") {
    return <>{children}</>;
  }

  // Show loading while initially loading or refetching after cache invalidation
  if (isLoading || isFetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If no company found, redirect to onboarding
  if (!company) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}
