import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Building2 } from "lucide-react";
import { toast } from "sonner";
import { useSubscription } from "@/hooks/useSubscription";
import { useCompany } from "@/hooks/useCompany";

const FEATURE_LABELS: Record<string, string> = {
  properties_management: "Gestão de imóveis",
  clients_management: "Gestão de clientes",
  contracts_management: "Gestão de contratos",
  financial_full: "Financeiro completo",
  reports_basic: "Relatórios básicos",
  reports_advanced: "Relatórios avançados",
  reports_export: "Download de relatórios",
  client_portal: "Portal do cliente",
  bi_advanced: "BI avançado",
  team_management: "Gestão de equipe",
  api_access: "Acesso à API",
  white_label: "White Label",
};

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
  plan_features?: Array<{
    feature: string;
    enabled: boolean;
  }>;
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
        .select(`
          *,
          plan_features (
            feature,
            enabled
          )
        `)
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

      // Check if plan has Stripe price configured
      if (!selectedPlan.stripe_price_id) {
        toast.error("Este plano ainda não está configurado para pagamento.");
        return;
      }

      const currentPlanPrice = subscription?.plans?.price_cents || 0;
      const isDowngrade = selectedPlan.price_cents < currentPlanPrice;

      // Se for downgrade, validar limites
      if (isDowngrade) {
        // Verificar número de imóveis
        const { count: propertiesCount } = await supabase
          .from("properties")
          .select("*", { count: "exact", head: true })
          .eq("company_id", company.id);

        if (propertiesCount && propertiesCount > selectedPlan.max_properties) {
          toast.error(
            `Você tem ${propertiesCount} imóveis cadastrados, mas o plano ${selectedPlan.name} permite apenas ${selectedPlan.max_properties}. Exclua alguns imóveis antes de fazer o downgrade.`
          );
          return;
        }

        // Verificar número de usuários
        const { count: usersCount } = await supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("company_id", company.id);

        if (usersCount && usersCount > selectedPlan.max_users) {
          toast.error(
            `Você tem ${usersCount} usuários cadastrados, mas o plano ${selectedPlan.name} permite apenas ${selectedPlan.max_users}. Remova alguns usuários antes de fazer o downgrade.`
          );
          return;
        }

        // Confirmar downgrade
        const confirmed = window.confirm(
          `Tem certeza que deseja fazer downgrade para ${selectedPlan.name}? Sua assinatura atual será cancelada imediatamente e você será redirecionado para o pagamento do novo plano.`
        );

        if (!confirmed) return;

        // Chamar edge function de downgrade
        const { data, error } = await supabase.functions.invoke("downgrade-and-checkout", {
          body: {
            planId: selectedPlan.id,
            companyId: company.id,
          },
        });

        if (error) throw error;

        if (data?.url) {
          toast.success("Redirecionando para pagamento...");
          setTimeout(() => {
            window.location.href = data.url;
          }, 500);
        } else {
          throw new Error("URL de checkout não retornada");
        }
      } else {
        // Upgrade normal
        const { data, error } = await supabase.functions.invoke("create-checkout", {
          body: {
            planId: selectedPlan.id,
            companyId: company.id,
          },
        });

        if (error) throw error;

        if (data?.url) {
          toast.success("Redirecionando para pagamento...");
          setTimeout(() => {
            window.location.href = data.url;
          }, 500);
        } else {
          throw new Error("URL de checkout não retornada");
        }
      }
    } catch (error) {
      console.error("Error selecting plan:", error);
      toast.error("Erro ao processar solicitação. Tente novamente.");
    }
  };

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(cents / 100);
  };

  const toggleDetails = (index: number) => {
    const el = document.getElementById(`plan-details-${index}`);
    if (el) {
      if (el.classList.contains("max-h-0")) {
        el.classList.remove("max-h-0");
        el.classList.add("max-h-96");
      } else {
        el.classList.add("max-h-0");
        el.classList.remove("max-h-96");
      }
    }
  };

  const getPlanFeatures = (plan: Plan) => {
    const baseFeatures = [
      `Até ${plan.max_users} usuários`,
      plan.max_properties === -1 || plan.max_properties >= 999999
        ? "Imóveis ilimitados"
        : `Até ${plan.max_properties} imóveis ativos`,
    ];

    // Add features from plan_features or fallback to static features
    if (plan.plan_features && plan.plan_features.length > 0) {
      const enabledFeatures = plan.plan_features
        .filter((pf) => pf.enabled)
        .map((pf) => FEATURE_LABELS[pf.feature] || pf.feature);
      return [...baseFeatures, ...enabledFeatures];
    }

    // Fallback features based on plan name
    const staticFeatures: Record<string, string[]> = {
      Starter: [
        "Gestão de imóveis",
        "Gestão de clientes",
        "Gestão de contratos",
        "Relatórios básicos",
        "Gestão de equipe",
      ],
      Pro: [
        "Gestão de imóveis",
        "Gestão de clientes",
        "Gestão de contratos",
        "Financeiro completo",
        "Relatórios básicos",
        "Relatórios avançados",
        "Download de relatórios",
        "Portal do cliente",
        "Gestão de equipe",
      ],
      Premium: [
        "Gestão de imóveis",
        "Gestão de clientes",
        "Gestão de contratos",
        "Financeiro completo",
        "Relatórios básicos",
        "Relatórios avançados",
        "Download de relatórios",
        "Portal do cliente",
        "BI avançado",
        "Gestão de equipe",
        "Acesso à API",
        "White Label",
        "Suporte Prioritário",
      ],
    };

    return [...baseFeatures, ...(staticFeatures[plan.name] || [])];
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => {
            const currentPlanPrice = subscription?.plans?.price_cents || 0;
            const canUpgrade = plan.price_cents > currentPlanPrice;
            const isCurrentPlan = subscription?.plan_id === plan.id;
            const allFeatures = getPlanFeatures(plan);
            const isHighlighted = plan.name === "Pro";
            
            return (
              <Card
                key={plan.id}
                className={`relative group overflow-hidden transition-all duration-300 ${
                  isHighlighted
                    ? "border-primary border-2 shadow-primary"
                    : "hover:border-primary/40 hover:shadow-md"
                }`}
              >
                {isHighlighted && (
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-max">
                    <span className="gradient-primary px-4 py-1 rounded-full text-sm text-white font-medium shadow-primary whitespace-nowrap">
                      Mais Popular
                    </span>
                  </div>
                )}

                {isCurrentPlan && (
                  <div className="absolute top-4 right-4">
                    <Badge variant="outline" className="bg-background">
                      Plano Atual
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-6">
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <div className="mt-3">
                    <span className="text-4xl font-bold">
                      {formatPrice(plan.price_cents)}
                    </span>
                    <span className="text-muted-foreground">
                      /{plan.interval === "month" ? "mês" : "ano"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    {plan.name === "Starter" && "Ideal para imobiliárias em crescimento"}
                    {plan.name === "Pro" && "Para equipes profissionais"}
                    {plan.name === "Premium" && "Solução completa e escalável"}
                  </p>
                </CardHeader>

                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {allFeatures.slice(0, 4).map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Detalhes extras com animação */}
                  <div
                    id={`plan-details-${index}`}
                    className="overflow-hidden max-h-0 transition-[max-height] duration-500 ease-in-out"
                  >
                    <ul className="space-y-2 mt-2 text-sm text-muted-foreground">
                      {allFeatures.slice(4).map((feature, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {allFeatures.length > 4 && (
                    <button
                      onClick={() => toggleDetails(index)}
                      className="mt-3 text-sm text-primary hover:underline transition-smooth"
                    >
                      Ver mais recursos
                    </button>
                  )}

                  <Button
                    className={`w-full mt-6 ${isHighlighted ? "gradient-primary shadow-primary" : ""}`}
                    variant={isHighlighted && !isCurrentPlan ? "default" : "outline"}
                    onClick={() => handleSelectPlan(plan.id, plan.interval)}
                    disabled={isCurrentPlan || !plan.stripe_price_id}
                  >
                    {isCurrentPlan
                      ? "Plano Atual"
                      : !plan.stripe_price_id
                      ? "Em breve"
                      : canUpgrade || currentPlanPrice === 0
                      ? `Fazer Upgrade para ${plan.name}`
                      : `Fazer Downgrade para ${plan.name}`}
                  </Button>
                </CardContent>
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
