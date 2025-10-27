import { ReactNode } from "react";
import { useHasFeature, PlanFeature } from "@/hooks/usePlanFeatures";
import { UpgradeDialog } from "./UpgradeDialog";

interface FeatureGuardProps {
  feature: PlanFeature;
  children: ReactNode;
  fallback?: ReactNode;
  showUpgradeDialog?: boolean;
}

export function FeatureGuard({
  feature,
  children,
  fallback = null,
  showUpgradeDialog = false,
}: FeatureGuardProps) {
  const hasFeature = useHasFeature(feature);

  if (!hasFeature) {
    if (showUpgradeDialog) {
      return <UpgradeDialog feature={feature} />;
    }
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
