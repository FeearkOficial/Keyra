import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Building2 } from "lucide-react";
import { toast } from "sonner";
import { useSubscription } from "@/hooks/useSubscription";
import { useCompany } from "@/hooks/useCompany";

interface Plan {
  id: string;
  name: string;
  price_cents: number;
  interval: string;
  max_users: number;
  max_properties: number;
  features: any;
  priority_support: boolean;
  stripe_price_id?: string;
  stripe_product_id?: string;
}

export default function Plans() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: subscription, createOrUpdateSubscription } = useSubscription();
  const { data: company } = useCompany();

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const { data, error } = await supabase
        .from("plans")
        .select("*")
        .eq("active", true)
        .neq("name", "Demo")
        .order("price_cents");

      if (error) throw error;
      setPlans(data || []);
    } catch (error: any) {
      console.error("Error loading plans:", error);
      toast.error("Erro ao carregar planos");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = async (planId: string, interval: string) => {
    if (!company) {
      toast.error("Empresa não encontrada");
      return;
    }

    try {
      const selectedPlan = plans.find(p => p.id === planId);
      if (!selectedPlan) return;

      // Check if it's a Demo plan
      if (selectedPlan.name === "Demo") {
        toast.info("Você já está no plano Demo");
        return;
      }

      // Check if it's a downgrade
      const currentPlanPrice = subscription?.plans?.price_cents || 0;
      if (selectedPlan.price_cents < currentPlanPrice) {
        toast.info("Para fazer downgrade, entre em contato com o suporte");
        return;
      }

      // Check if plan has Stripe price configured
      if (!selectedPlan.stripe_price_id) {
        toast.error("Este plano ainda não está configurado para pagamento. Entre em contato com o suporte.");
        return;
      }

      toast.loading("Redirecionando para pagamento...");

      // Call Stripe checkout
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          planId: selectedPlan.id,
          companyId: company.id,
        },
      });

      if (error) throw error;

      if (data?.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        throw new Error("URL de checkout não retornada");
      }
    } catch (error) {
      console.error("Error creating checkout:", error);
      toast.error("Erro ao processar pagamento. Tente novamente.");
    }
  };

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(cents / 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <Building2 className="h-12 w-12 text-primary mx-auto mb-4" />
          <h1 className="text-4xl font-bold mb-4">Escolha seu Plano</h1>
          <p className="text-xl text-muted-foreground">
            Selecione o plano ideal para sua imobiliária
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {plans.map((plan) => {
            const currentPlanPrice = subscription?.plans?.price_cents || 0;
            const canUpgrade = plan.price_cents > currentPlanPrice;
            const isCurrentPlan = subscription?.plan_id === plan.id;
            
            return (
              <Card key={plan.id} className={plan.name === "Pro" ? "border-primary shadow-lg" : ""}>
                <CardHeader>
                  {plan.name === "Pro" && (
                    <Badge className="w-fit mb-2">Mais Popular</Badge>
                  )}
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>
                    <span className="text-3xl font-bold text-foreground">
                      {formatPrice(plan.price_cents)}
                    </span>
                    /{plan.interval === "month" ? "mês" : "ano"}
                  </CardDescription>
                </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    <span>Até {plan.max_users} usuários</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" />
                    <span>
                      {plan.max_properties === 999999
                        ? "Imóveis ilimitados"
                        : `Até ${plan.max_properties} imóveis`}
                    </span>
                  </div>
                  {plan.features?.modules && Array.isArray(plan.features.modules) && (
                    <>
                      {plan.features.modules.map((module: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-primary" />
                          <span>{module}</span>
                        </div>
                      ))}
                    </>
                  )}
                  {plan.priority_support && (
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span>Suporte Prioritário</span>
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={() => handleSelectPlan(plan.id, plan.interval)}
                  disabled={isCurrentPlan || !plan.stripe_price_id}
                  variant={isCurrentPlan ? "outline" : "default"}
                >
                  {isCurrentPlan
                    ? "Plano Atual"
                    : !plan.stripe_price_id
                    ? "Em breve"
                    : canUpgrade || currentPlanPrice === 0
                    ? `Fazer Upgrade para ${plan.name}`
                    : "Fazer Downgrade"}
                </Button>
              </CardFooter>
            </Card>
          );
          })}
        </div>

        <div className="text-center">
          <Button variant="outline" onClick={() => navigate("/properties")}>
            ← Voltar para o Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
