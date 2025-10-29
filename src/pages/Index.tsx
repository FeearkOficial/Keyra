import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, FileText, BarChart3, Shield, CheckCircle2, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import heroImage from "@/assets/hero-real-estate.jpg";
import Footer from "@/components/Footer";
import keyraLogo from "@/assets/keyra-logo.png";

const features = [
  {
    icon: Building2,
    title: "Gestão de Imóveis",
    description: "Organize seu portfólio completo",
  },
  {
    icon: Users,
    title: "CRM Completo",
    description: "Gerencie leads, clientes e proprietários em um só lugar",
  },
  {
    icon: FileText,
    title: "Contratos Digitais",
    description: "Assinatura eletrônica integrada para agilizar negociações",
  },
  {
    icon: BarChart3,
    title: "Relatórios Inteligentes",
    description: "Dashboards em tempo real com insights do seu negócio",
  },
  {
    icon: Shield,
    title: "Segurança Total",
    description: "Dados isolados por empresa com backup automático",
  },
];

interface PlanDisplay {
  name: string;
  price: string;
  description: string;
  features: string[];
  highlighted: boolean;
}

export default function Index() {
  const [plans, setPlans] = useState<PlanDisplay[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const { data, error } = await supabase
          .from("plans")
          .select("name, price_cents, max_users, max_properties, active")
          .neq("name", "Demo")
          .eq("active", true)
          .order("price_cents", { ascending: true });

        if (error) throw error;
        if (!data) return;

        const planDescriptions: Record<string, string> = {
          Starter: "Ideal para imobiliárias em crescimento",
          Pro: "Para equipes profissionais",
          Premium: "Solução completa e escalável",
        };

        const formattedPlans: PlanDisplay[] = data.map((plan) => ({
          name: plan.name,
          price: `R$ ${(plan.price_cents / 100).toFixed(2).replace(".", ",")}`,
          description: planDescriptions[plan.name] || "Plano completo para sua imobiliária",
          features: [
            `Até ${plan.max_users} usuários`,
            plan.max_properties === -1 || plan.max_properties >= 999999
              ? "Imóveis ilimitados"
              : `Até ${plan.max_properties} imóveis ativos`,
            "Gestão de clientes",
            "Gestão de contratos",
            plan.name === "Starter" ? "Relatórios básicos" : "Relatórios avançados",
            plan.name === "Pro" || plan.name === "Premium" ? "Portal do cliente" : "Suporte por email",
            ...(plan.name === "Pro" ? ["Gestão de equipe", "Suporte prioritário"] : []),
            ...(plan.name === "Premium" ? ["Financeiro completo", "BI avançado", "White Label", "Suporte 24/7"] : []),
          ],
          highlighted: plan.name === "Pro",
        }));

        setPlans(formattedPlans);
      } catch (error) {
        console.error("Erro ao carregar planos:", error);
      } finally {
        setIsLoadingPlans(false);
      }
    };

    fetchPlans();
  }, []);
  const toggleDetails = (id) => {
    const el = document.getElementById(`details-${id}`);
    if (el.classList.contains("max-h-0")) {
      el.classList.remove("max-h-0");
      el.classList.add("max-h-96");
    } else {
      el.classList.add("max-h-0");
      el.classList.remove("max-h-96");
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <img src={keyraLogo} alt="Keyra" className="h-8 w-auto" />
            <span className="text-2xl font-bold">Keyra</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium hover:text-primary transition-smooth">
              Recursos
            </a>
            <a href="#plans" className="text-sm font-medium hover:text-primary transition-smooth">
              Planos
            </a>
            <Link to="/about" className="text-sm font-medium hover:text-primary transition-smooth">
              Sobre
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link to="/auth?mode=login">Entrar</Link>
            </Button>
            <Button className="gradient-primary shadow-primary" asChild>
              <Link to="/auth?mode=register">Começar Grátis</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-90" />
        <div className="absolute inset-0">
          <img src={heroImage} alt="Modern Real Estate" className="w-full h-full object-cover opacity-20" />
        </div>
        <div className="relative container mx-auto px-4 py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center text-white">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              Gestão Imobiliária
              <span className="block gradient-text">Inteligente</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-white/90">
              Transforme sua imobiliária com tecnologia de ponta. Gerencie imóveis, clientes e contratos em uma
              plataforma completa.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-xl" asChild>
                <Link to="/properties">
                  Ver Demonstração
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 md:py-32 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4">Tudo que sua imobiliária precisa</h2>
            <p className="text-lg text-muted-foreground">
              Uma plataforma completa para gerenciar todos os aspectos do seu negócio imobiliário
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="gradient-card hover:shadow-lg transition-smooth">
                <CardHeader>
                  <div className="h-12 w-12 rounded-lg gradient-primary flex items-center justify-center mb-4 shadow-primary">
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Plans */}
      <section id="plans" className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4">Planos para todos os tamanhos</h2>
            <p className="text-lg text-muted-foreground">
              Escolha o plano ideal para sua imobiliária e veja mais detalhes quando quiser
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {isLoadingPlans ? (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">Carregando planos...</p>
              </div>
            ) : (
              plans.map((plan, index) => (
                <Card
                  key={index}
                  className={`relative group overflow-hidden transition-all duration-300 ${
                    plan.highlighted
                      ? "border-primary border-2 shadow-primary"
                      : "hover:border-primary/40 hover:shadow-md"
                  }`}
                >
                  {/* *** CORREÇÃO APLICADA AQUI ***
                  Alterado de "-top-2" para "-top-1" para descer a tag.
                */}
                  {plan.highlighted && (
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-max">
                      <span className="gradient-primary px-4 py-1 rounded-full text-sm text-white font-medium shadow-primary whitespace-nowrap">
                        Mais Popular
                      </span>
                    </div>
                  )}

                  <CardHeader className="text-center pb-6">
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <div className="mt-3">
                      <span className="text-4xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground">/mês</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
                  </CardHeader>

                  <CardContent>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {plan.features.slice(0, 3).map((feature, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-success" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Detalhes extras com animação */}
                    <div
                      id={`details-${index}`}
                      className="overflow-hidden max-h-0 transition-[max-height] duration-500 ease-in-out"
                    >
                      <ul className="space-y-2 mt-2 text-sm text-muted-foreground">
                        {plan.features.slice(3).map((feature, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-success" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {plan.features.length > 3 && (
                      <button
                        onClick={() => toggleDetails(index)}
                        className="mt-3 text-sm text-primary hover:underline transition-smooth"
                      >
                        Ver mais recursos
                      </button>
                    )}

                    <Button
                      className={`w-full mt-6 ${plan.highlighted ? "gradient-primary shadow-primary" : ""}`}
                      variant={plan.highlighted ? "default" : "outline"}
                      asChild
                    >
                      <Link to="/plans">Começar Agora</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-32 bg-secondary">
        <div className="container mx-auto px-4">
          <Card className="gradient-hero overflow-hidden">
            <CardContent className="p-12 md:p-16 text-center text-white">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">Pronto para revolucionar sua imobiliária?</h2>
              <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
                Junte-se a centenas de imobiliárias que já transformaram sua gestão com a Keyra
              </p>
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-xl" asChild>
                <Link to="/auth?mode=register">
                  Começar Gratuitamente
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
