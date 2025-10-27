import DashboardLayout from "@/components/layout/DashboardLayout";
import { UpgradeDialog } from "@/components/UpgradeDialog";
import { useHasFeature } from "@/hooks/usePlanFeatures";

export default function ClientPortal() {
  const hasClientPortal = useHasFeature("client_portal");

  if (!hasClientPortal) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <UpgradeDialog feature="client_portal" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Portal do Cliente</h1>
          <p className="text-muted-foreground">
            Gerencie o acesso dos seus clientes
          </p>
        </div>

        <div className="text-center py-12">
          <p className="text-muted-foreground">
            Portal do cliente em desenvolvimento
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
