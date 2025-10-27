import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePlanLimits } from "@/hooks/usePlanLimits";
import { useLogout } from "@/hooks/useLogout";

export default function SubscriptionExpired() {
  const navigate = useNavigate();
  const { data: limits } = usePlanLimits();
  const { logout } = useLogout();

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>
          <CardTitle className="text-2xl">
            {limits?.is_trial ? "Período de Teste Expirado" : "Assinatura Expirada"}
          </CardTitle>
          <CardDescription>
            {limits?.is_trial
              ? "Seu período de teste de 2 dias terminou. Escolha um plano para continuar aproveitando todos os recursos."
              : "Sua assinatura expirou. Renove ou escolha um novo plano para continuar."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              O que você está perdendo:
            </h3>
            <ul className="text-sm text-muted-foreground space-y-1 ml-6 list-disc">
              <li>Gestão completa de imóveis e clientes</li>
              <li>Contratos e documentos digitais</li>
              <li>Controle financeiro integrado</li>
              <li>Relatórios e análises detalhadas</li>
            </ul>
          </div>

          <Button
            onClick={() => navigate("/plans")}
            className="w-full"
            size="lg"
          >
            Ver Planos Disponíveis
          </Button>

          <Button
            onClick={logout}
            variant="outline"
            className="w-full"
          >
            Sair
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
