import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Building2,
  Users,
  FileText,
  BarChart3,
  Shield,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import heroImage from "@/assets/hero-real-estate.jpg";
import Footer from "@/components/Footer";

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

const plans = [
  {
    name: "Starter",
    price: "R$ 79,99",
    description: "Ideal para imobiliárias em crescimento",
    features: [
      "Até 3 usuários",
      "40 imóveis ativos",
      "Gestão de clientes",
      "Gestão de contratos",
      "Relatórios básicos",
      "Suporte por email",
    ],
  },
  {
    name: "Pro",
    price: "R$ 149,99",
    description: "Para equipes profissionais",
    features: [
      "Até 10 usuários",
      "200 imóveis ativos",
      "Financeiro completo",
      "Relatórios avançados",
      "Portal do cliente",
      "Gestão de equipe",
      "Suporte prioritário",
    ],
    highlighted: true,
  },
  {
    name: "Premium",
    price: "R$ 249,99",
    description: "Solução completa e escalável",
    features: [
      "Até 30 usuários",
      "Imóveis ilimitados",
      "Financeiro completo",
      "Relatórios avançados",
      "Portal do cliente",
      "BI avançado",
      "White Label",
      "Suporte 24/7",
    ],
  },
];

export default function Index() {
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
            <Building2 className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">Rede Corretor</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium hover:text-primary transition-smooth">
              Recursos
            </a>
            <a href="#plans" className="text-sm font-medium hover:text-primary transition-smooth">
              Planos
            </a>
            <a href="#about" className="text-sm font-medium hover:text-primary transition-smooth">
              Sobre
            </a>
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
          <img
            src={heroImage}
            alt="Modern Real Estate"
            className="w-full h-full object-cover opacity-20"
          />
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