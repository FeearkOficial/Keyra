import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  Home, 
  Building2, 
  Users, 
  FileText, 
  DollarSign, 
  BarChart3, 
  Settings,
  Menu,
  X,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useLogout } from "@/hooks/useLogout";
import { usePlanLimits } from "@/hooks/usePlanLimits";
import { useAuth } from "@/contexts/AuthContext";
import { useCompany } from "@/hooks/useCompany";
import { useProfile } from "@/hooks/useProfile";
import { FeatureBadge } from "@/components/FeatureBadge";
import { useHasFeature } from "@/hooks/usePlanFeatures";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Imóveis", href: "/properties", icon: Building2 },
  { name: "Clientes", href: "/clients", icon: Users },
  { name: "Contratos", href: "/contracts", icon: FileText },
  { name: "Financeiro", href: "/financial", icon: DollarSign },
  { name: "Folha de Pagamento", href: "/payroll", icon: DollarSign },
  { name: "Relatórios", href: "/reports", icon: BarChart3 },
  { name: "Equipe", href: "/team", icon: Users },
  { name: "Configurações", href: "/settings", icon: Settings },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { logout } = useLogout();
  const { data: limits } = usePlanLimits();
  const { user } = useAuth();
  const { data: company } = useCompany();
  const { data: profile } = useProfile();
  
  const hasFinancial = useHasFeature("financial_full");
  const hasReportsAdvanced = useHasFeature("reports_advanced");

  return (
    <div className="min-h-screen bg-secondary">
      {/* Mobile sidebar */}
      <div className={cn(
        "fixed inset-0 z-50 lg:hidden",
        sidebarOpen ? "block" : "hidden"
      )}>
        <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 w-72 bg-sidebar">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between p-6">
              <h1 className="text-2xl font-bold text-sidebar-foreground">
                Rede Corretor
              </h1>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
                className="text-sidebar-foreground"
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
            <nav className="flex-1 space-y-1 px-4">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-smooth",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <div className="p-4">
              {limits && (
                <div className="mb-4 px-3 py-2 bg-primary/10 rounded-md">
                  <p className="text-xs text-muted-foreground">Plano Atual</p>
                  <p className="font-semibold text-sm flex items-center gap-2">
                    {limits.plan_name}
                    {limits.is_trial && (
                      <Badge variant="secondary" className="text-xs">Trial</Badge>
                    )}
                  </p>
                </div>
              )}
              <Button 
                variant="ghost" 
                className="w-full justify-start text-sidebar-foreground"
                onClick={logout}
              >
                <LogOut className="mr-3 h-5 w-5" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="flex flex-col flex-1 bg-sidebar">
          <div className="flex items-center justify-center h-20 px-6 border-b border-sidebar-border">
            <h1 className="text-2xl font-bold text-sidebar-foreground">
              Rede Corretor
            </h1>
          </div>
          <nav className="flex-1 space-y-1 px-4 py-6">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              const showBadge = 
                (item.href === "/financial" && !hasFinancial) ||
                (item.href === "/payroll" && !hasFinancial) ||
                (item.href === "/reports" && !hasReportsAdvanced);
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-smooth",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </div>
                  {showBadge && (
                    <FeatureBadge 
                      requiredPlan={item.href === "/financial" ? "Pro" : "Pro"} 
                      size="sm" 
                    />
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t border-sidebar-border">
            {limits && (
              <div className="mb-4 px-3 py-2 bg-primary/10 rounded-md">
                <p className="text-xs text-muted-foreground">Plano Atual</p>
                <p className="font-semibold text-sm flex items-center gap-2">
                  {limits.plan_name}
                  {limits.is_trial && (
                    <Badge variant="secondary" className="text-xs">Trial</Badge>
                  )}
                </p>
              </div>
            )}
            <Button 
              variant="ghost" 
              className="w-full justify-start text-sidebar-foreground"
              onClick={logout}
            >
              <LogOut className="mr-3 h-5 w-5" />
              Sair
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        <div className="sticky top-0 z-40 flex h-16 items-center gap-x-4 border-b border-border bg-background px-4 shadow-sm lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </Button>
          <div className="flex flex-1 items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {company?.name || "Carregando..."}
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm font-medium">{profile?.full_name || "Usuário"}</div>
                <div className="text-xs text-muted-foreground">{user?.email || ""}</div>
              </div>
            </div>
          </div>
        </div>
        <main className="p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
