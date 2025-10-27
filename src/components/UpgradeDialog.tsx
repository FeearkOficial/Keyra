import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Lock, Zap } from "lucide-react";
import { PlanFeature } from "@/hooks/usePlanFeatures";

const FEATURE_MESSAGES: Record<PlanFeature, { title: string; description: string; minPlan: string }> = {
  financial_full: {
    title: "Financeiro Completo",
    description: "Gerencie receitas, despesas, comissões e relatórios financeiros detalhados.",
    minPlan: "Pro",
  },
  reports_advanced: {
    title: "Relatórios Avançados",
    description: "Acesse análises detalhadas de desempenho, vendas e métricas da equipe.",
    minPlan: "Pro",
  },
  reports_export: {
    title: "Download de Relatórios",
    description: "Exporte seus relatórios em PDF e Excel para análises externas.",
    minPlan: "Pro",
  },
  client_portal: {
    title: "Portal do Cliente",
    description: "Ofereça uma área exclusiva para seus clientes acompanharem negociações.",
    minPlan: "Pro",
  },
  bi_advanced: {
    title: "BI Avançado",
    description: "Dashboards interativos com análises preditivas e insights estratégicos.",
    minPlan: "Premium",
  },
  api_access: {
    title: "Acesso à API",
    description: "Integre o sistema com outras ferramentas através da nossa API REST.",
    minPlan: "Premium",
  },
  white_label: {
    title: "White Label",
    description: "Personalize o sistema com sua marca, cores e domínio próprio.",
    minPlan: "Premium",
  },
  properties_management: {
    title: "Gestão de Imóveis",
    description: "Cadastre e gerencie seu portfólio de imóveis.",
    minPlan: "Starter",
  },
  clients_management: {
    title: "Gestão de Clientes",
    description: "Organize sua base de clientes e histórico de interações.",
    minPlan: "Starter",
  },
  contracts_management: {
    title: "Gestão de Contratos",
    description: "Crie e acompanhe contratos de venda e locação.",
    minPlan: "Starter",
  },
  reports_basic: {
    title: "Relatórios Básicos",
    description: "Visualize relatórios essenciais do seu negócio.",
    minPlan: "Starter",
  },
  team_management: {
    title: "Gestão de Equipe",
    description: "Gerencie usuários, cargos e permissões.",
    minPlan: "Starter",
  },
};

interface UpgradeDialogProps {
  feature: PlanFeature;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function UpgradeDialog({ feature, open: controlledOpen, onOpenChange }: UpgradeDialogProps) {
  const [internalOpen, setInternalOpen] = useState(true);
  const navigate = useNavigate();

  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;

  const featureInfo = FEATURE_MESSAGES[feature] || {
    title: "Recurso Bloqueado",
    description: "Este recurso não está disponível no seu plano atual.",
    minPlan: "Pro",
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Lock className="h-6 w-6 text-primary" />
            </div>
            <AlertDialogTitle className="text-xl">{featureInfo.title}</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-base">
            {featureInfo.description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="bg-muted rounded-lg p-4 my-4">
          <div className="flex items-center gap-2 text-sm">
            <Zap className="h-4 w-4 text-primary" />
            <span className="font-medium">
              Disponível a partir do plano <span className="text-primary">{featureInfo.minPlan}</span>
            </span>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => navigate("/plans")}>
            Ver Planos
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
