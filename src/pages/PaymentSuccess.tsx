import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [isVerifying, setIsVerifying] = useState(true);
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    const verifyAndSync = async () => {
      if (!sessionId) {
        toast.error("Sessão de pagamento não encontrada");
        navigate("/plans");
        return;
      }

      try {
        // Aguardar 3 segundos para Stripe processar
        await new Promise(resolve => setTimeout(resolve, 3000));

        // Chamar check-subscription para sincronizar
        const { data, error } = await supabase.functions.invoke("check-subscription");

        if (error) {
          console.error("Error checking subscription:", error);
          toast.error("Erro ao verificar assinatura. Recarregando...");
          // Tentar novamente após 2 segundos
          setTimeout(() => window.location.reload(), 2000);
          return;
        }

        if (data?.subscribed) {
          toast.success("Pagamento confirmado! Sua assinatura está ativa.");
          setIsVerifying(false);

          // Invalidar queries para forçar atualização
          queryClient.invalidateQueries({ queryKey: ["subscription-status"] });
          queryClient.invalidateQueries({ queryKey: ["company"] });
          queryClient.invalidateQueries({ queryKey: ["subscription"] });

          // Redirecionar para dashboard
          setTimeout(() => {
            navigate("/dashboard");
          }, 2000);
        } else {
          toast.error("Assinatura não encontrada. Redirecionando para planos...");
          setTimeout(() => {
            navigate("/plans");
          }, 2000);
        }
      } catch (error) {
        console.error("Error:", error);
        toast.error("Erro ao processar pagamento");
        setIsVerifying(false);
        setTimeout(() => {
          navigate("/plans");
        }, 2000);
      }
    };

    verifyAndSync();
  }, [sessionId, navigate, queryClient]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary p-4">
      <Card className="w-full max-w-md border-primary/20 shadow-elegant">
        <CardContent className="pt-6 text-center space-y-6">
          {isVerifying ? (
            <>
              <div className="flex justify-center">
                <Loader2 className="h-16 w-16 text-primary animate-spin" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground mb-2">
                  Verificando Pagamento
                </h1>
                <p className="text-muted-foreground">
                  Aguarde enquanto confirmamos sua assinatura...
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-center">
                <CheckCircle2 className="h-16 w-16 text-green-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground mb-2">
                  Pagamento Confirmado!
                </h1>
                <p className="text-muted-foreground mb-4">
                  Sua assinatura foi ativada com sucesso.
                </p>
                <p className="text-sm text-muted-foreground">
                  Redirecionando para o dashboard em alguns segundos...
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
