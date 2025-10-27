import { Badge } from "@/components/ui/badge";
import { Lock } from "lucide-react";

interface FeatureBadgeProps {
  requiredPlan: "Pro" | "Premium";
  size?: "sm" | "md";
}

export function FeatureBadge({ requiredPlan, size = "sm" }: FeatureBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={`
        ${size === "sm" ? "text-xs px-1.5 py-0.5" : "text-sm px-2 py-1"}
        bg-primary/10 text-primary border-primary/20
      `}
    >
      <Lock className={`${size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} mr-1`} />
      {requiredPlan}
    </Badge>
  );
}
