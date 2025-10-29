import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Target, 
  Heart, 
  Users as UsersIcon, 
  Shield, 
  Zap, 
  Clock, 
  Code, 
  Award,
  Mail, 
  Phone, 
  Globe,
  ArrowRight,
  TrendingUp,
  Users,
  FileCheck,
  Building2
} from "lucide-react";
import heroImage from "@/assets/hero-real-estate.jpg";
import Footer from "@/components/Footer";
import keyraLogo from "@/assets/keyra-logo.png";

export default function About() {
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
            <Link to="/#features" className="text-sm font-medium hover:text-primary transition-smooth">
              Recursos
            </Link>
            <Link to="/#plans" className="text-sm font-medium hover:text-primary transition-smooth">
              Planos
            </Link>
            <Link to="/about" className="text-sm font-medium text-primary transition-smooth">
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
          <img src={heroImage} alt="Sobre Keyra" className="w-full h-full object-cover opacity-20" />
        </div>
        <div className="relative container mx-auto px-4 py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center text-white">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="text-muted-foreground">Sobre o</span>
              <span className="block">Keyra</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-white/90">
              Transformando a gestão imobiliária no Brasil através de tecnologia inteligente e inovação
            </p>
          </div>
        </div>
      </section>

      {/* Nossa História */}
      <section className="py-20 md:py-32 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="text-4xl font-bold mb-6">Nossa História</h2>
            <p className="text-lg text-muted-foreground mb-4">
              A Keyra nasceu da necessidade real do mercado imobiliário por uma solução completa, 
              moderna e acessível para gestão de negócios. Desenvolvemos uma plataforma que une o melhor 
              da tecnologia com a compreensão profunda dos desafios enfrentados por imobiliárias de todos os tamanhos.
            </p>
            <p className="text-lg text-muted-foreground">
              Hoje, ajudamos empresas a otimizar processos, aumentar produtividade e crescer de forma 
              sustentável através de ferramentas inteligentes e intuitivas.
            </p>
          </div>

          {/* Estatísticas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <Card className="gradient-card text-center">
              <CardContent className="pt-6">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-4xl font-bold text-primary mb-2">7+</div>
                <p className="text-muted-foreground">Empresas Cadastradas</p>
              </CardContent>
            </Card>
            <Card className="gradient-card text-center">
              <CardContent className="pt-6">
                <Users className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-4xl font-bold text-primary mb-2">15+</div>
                <p className="text-muted-foreground">Usuários Ativos</p>
              </CardContent>
            </Card>
            <Card className="gradient-card text-center">
              <CardContent className="pt-6">
                <FileCheck className="h-12 w-12 mx-auto mb-4 text-primary" />
                <div className="text-4xl font-bold text-primary mb-2">99.9%</div>
                <p className="text-muted-foreground">Disponibilidade</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Missão, Visão e Valores */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4">Missão, Visão e Valores</h2>
            <p className="text-lg text-muted-foreground">
              Os princípios que guiam nosso trabalho e compromisso com nossos clientes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Missão */}
            <Card className="gradient-card hover:shadow-lg transition-smooth border-2 border-primary/20">
              <CardHeader>
                <div className="h-16 w-16 rounded-xl gradient-primary flex items-center justify-center mb-4 shadow-primary mx-auto">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-center text-2xl">Missão</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  Transformar a gestão imobiliária através de tecnologia inteligente, proporcionando 
                  ferramentas completas para otimizar o dia a dia de imobiliárias de todos os tamanhos.
                </p>
              </CardContent>
            </Card>

            {/* Visão */}
            <Card className="gradient-card hover:shadow-lg transition-smooth border-2 border-primary/20">
              <CardHeader>
                <div className="h-16 w-16 rounded-xl gradient-primary flex items-center justify-center mb-4 shadow-primary mx-auto">
                  <Heart className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-center text-2xl">Visão</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">
                  Ser a plataforma líder em gestão imobiliária no Brasil, reconhecida pela inovação, 
                  qualidade e suporte excepcional aos nossos clientes.
                </p>
              </CardContent>
            </Card>

            {/* Valores */}
            <Card className="gradient-card hover:shadow-lg transition-smooth border-2 border-primary/20">
              <CardHeader>
                <div className="h-16 w-16 rounded-xl gradient-primary flex items-center justify-center mb-4 shadow-primary mx-auto">
                  <UsersIcon className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-center text-2xl">Valores</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Inovação:</strong> Constante evolução</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Transparência:</strong> Comunicação clara</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Excelência:</strong> Qualidade máxima</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span><strong>Suporte:</strong> Apoio dedicado</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Nossos Diferenciais */}
      <section className="py-20 md:py-32 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4">Nossos Diferenciais</h2>
            <p className="text-lg text-muted-foreground">
              O que torna a Keyra a escolha ideal para sua imobiliária
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="gradient-card hover:shadow-lg transition-smooth">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg gradient-primary flex items-center justify-center mb-4 shadow-primary">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <CardTitle>Segurança</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Dados criptografados e backup automático para máxima proteção das suas informações
                </p>
              </CardContent>
            </Card>

            <Card className="gradient-card hover:shadow-lg transition-smooth">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg gradient-primary flex items-center justify-center mb-4 shadow-primary">
                  <Building2 className="h-6 w-6 text-white" />
                </div>
                <CardTitle>Escalabilidade</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Plataforma que cresce com seu negócio, do primeiro imóvel aos milhares
                </p>
              </CardContent>
            </Card>

            <Card className="gradient-card hover:shadow-lg transition-smooth">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg gradient-primary flex items-center justify-center mb-4 shadow-primary">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <CardTitle>Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Interface rápida e responsiva para máxima produtividade em qualquer dispositivo
                </p>
              </CardContent>
            </Card>

            <Card className="gradient-card hover:shadow-lg transition-smooth">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg gradient-primary flex items-center justify-center mb-4 shadow-primary">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <CardTitle>Suporte</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Equipe dedicada pronta para ajudar você a ter sucesso com nossa plataforma
                </p>
              </CardContent>
            </Card>

            <Card className="gradient-card hover:shadow-lg transition-smooth">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg gradient-primary flex items-center justify-center mb-4 shadow-primary">
                  <Code className="h-6 w-6 text-white" />
                </div>
                <CardTitle>Tecnologia</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Desenvolvida com as tecnologias mais modernas e práticas do mercado
                </p>
              </CardContent>
            </Card>

            <Card className="gradient-card hover:shadow-lg transition-smooth">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg gradient-primary flex items-center justify-center mb-4 shadow-primary">
                  <Award className="h-6 w-6 text-white" />
                </div>
                <CardTitle>Qualidade</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Compromisso com excelência em cada funcionalidade e atualização
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Informações do Sistema */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <Card className="gradient-card border-2 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Building2 className="h-6 w-6 text-primary" />
                  Informações do Sistema
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-secondary rounded-lg">
                  <span className="text-muted-foreground font-medium">Versão:</span>
                  <span className="font-mono font-semibold">1.0.0</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-secondary rounded-lg">
                  <span className="text-muted-foreground font-medium">Última Atualização:</span>
                  <span className="font-semibold">{new Date().toLocaleDateString("pt-BR")}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-secondary rounded-lg">
                  <span className="text-muted-foreground font-medium">Ambiente:</span>
                  <span className="font-mono font-semibold">Produção</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Entre em Contato */}
      <section className="py-20 md:py-32 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold mb-4">Entre em Contato</h2>
            <p className="text-lg text-muted-foreground">
              Estamos aqui para ajudar. Entre em contato conosco através de qualquer um dos canais abaixo
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="gradient-card hover:shadow-lg transition-smooth text-center group">
              <CardContent className="pt-8 pb-8">
                <div className="h-16 w-16 rounded-full gradient-primary flex items-center justify-center mb-4 shadow-primary mx-auto group-hover:scale-110 transition-smooth">
                  <Mail className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold text-xl mb-2">Email</h3>
                <a
                  href="mailto:suporte@redecorretor.com.br"
                  className="text-primary hover:underline transition-smooth"
                >
                  suporte@redecorretor.com.br
                </a>
              </CardContent>
            </Card>

            <Card className="gradient-card hover:shadow-lg transition-smooth text-center group">
              <CardContent className="pt-8 pb-8">
                <div className="h-16 w-16 rounded-full gradient-primary flex items-center justify-center mb-4 shadow-primary mx-auto group-hover:scale-110 transition-smooth">
                  <Phone className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold text-xl mb-2">Telefone</h3>
                <p className="text-muted-foreground">(11) 9999-9999</p>
              </CardContent>
            </Card>

            <Card className="gradient-card hover:shadow-lg transition-smooth text-center group">
              <CardContent className="pt-8 pb-8">
                <div className="h-16 w-16 rounded-full gradient-primary flex items-center justify-center mb-4 shadow-primary mx-auto group-hover:scale-110 transition-smooth">
                  <Globe className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-semibold text-xl mb-2">Website</h3>
                <a
                  href="https://redecorretor.com.br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline transition-smooth"
                >
                  www.redecorretor.com.br
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Documentos Legais */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <Card className="gradient-card">
              <CardHeader>
                <CardTitle className="text-2xl">Documentos Legais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link 
                  to="/terms" 
                  className="flex items-center gap-2 p-4 bg-secondary rounded-lg hover:bg-accent transition-smooth group"
                >
                  <FileCheck className="h-5 w-5 text-primary" />
                  <span className="text-lg group-hover:text-primary transition-smooth">Termos de Uso</span>
                  <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground group-hover:text-primary transition-smooth" />
                </Link>
                <Link 
                  to="/privacy" 
                  className="flex items-center gap-2 p-4 bg-secondary rounded-lg hover:bg-accent transition-smooth group"
                >
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="text-lg group-hover:text-primary transition-smooth">Política de Privacidade</span>
                  <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground group-hover:text-primary transition-smooth" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-32 bg-secondary">
        <div className="container mx-auto px-4">
          <Card className="gradient-hero overflow-hidden">
            <CardContent className="p-12 md:p-16 text-center text-white">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Pronto para transformar sua imobiliária?
              </h2>
              <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
                Junte-se às empresas que já revolucionaram sua gestão com a Keyra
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
