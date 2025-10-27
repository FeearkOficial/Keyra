import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSubscription } from "@/hooks/useSubscription";
import { usePlanLimits } from "@/hooks/usePlanLimits";
import { differenceInHours } from "date-fns";

export function TrialExpiringBanner() {
  const navigate = useNavigate();
  const { data: subscription } = useSubscription();
  const { data: limits } = usePlanLimits();

  const expirationDate = subscription?.trial_ends_at || subscription?.expires_at;
  
  if (!subscription || !limits?.is_trial || !expirationDate) {
    return null;
  }

  const hoursLeft = differenceInHours(
    new Date(expirationDate),
    new Date()
  );

  if (hoursLeft > 24 || hoursLeft < 0) {
    return null; // Só mostrar quando faltar menos de 24h e ainda não expirou
  }

  return (
    <Alert className="mb-6 border-amber-500 bg-amber-50 dark:bg-amber-950/20">
      <Clock className="h-4 w-4 text-amber-600" />
      <AlertTitle className="text-amber-900 dark:text-amber-100">
        Seu período de teste está terminando!
      </AlertTitle>
      <AlertDescription className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-amber-800 dark:text-amber-200">
          Faltam {hoursLeft} {hoursLeft === 1 ? 'hora' : 'horas'} para o fim do seu acesso gratuito. Escolha
          um plano para continuar.
        </span>
        <Button
          onClick={() => navigate("/plans")}
          size="sm"
          variant="default"
        >
          Ver Planos
        </Button>
      </AlertDescription>
    </Alert>
  );
}
