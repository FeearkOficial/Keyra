import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, FileText, DollarSign, TrendingUp, Calendar } from "lucide-react";
import { useProperties } from "@/hooks/useProperties";
import { useClients } from "@/hooks/useClients";
import { useContracts } from "@/hooks/useContracts";
import { useFinancial } from "@/hooks/useFinancial";
import { TrialExpiringBanner } from "@/components/TrialExpiringBanner";

export default function Dashboard() {
  const { properties } = useProperties();
  const { clients } = useClients();
  const { contracts } = useContracts();
  const { transactions } = useFinancial();

  const activeProperties = properties.filter(p => p.status === "Disponível").length;
  const activeContracts = contracts.filter(c => c.status === "active").length;
  
  const netRevenuePaid = transactions
    .filter(t => t.transaction_type === "income" && t.status === "paid")
    .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0);

  const netRevenuePending = transactions
    .filter(t => t.transaction_type === "income" && t.status === "pending")
    .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0);

  const grossRevenuePaid = transactions
    .filter(t => t.transaction_type === "income" && t.status === "paid")
    .reduce((acc, t) => acc + (t.gross_amount_cents || t.amount_cents || 0), 0);

  const pendingPayments = transactions
    .filter(t => t.status === "pending")
    .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0);

  const stats = [
    {
      title: "Total de Imóveis",
      value: properties.length,
      icon: Building2,
      description: `${activeProperties} disponíveis`,
      trend: "+12%",
    },
    {
      title: "Clientes",
      value: clients.length,
      icon: Users,
      description: "Total cadastrados",
      trend: "+5%",
    },
    {
      title: "Contratos Ativos",
      value: activeContracts,
      icon: FileText,
      description: `${contracts.length} total`,
      trend: "+8%",
    },
    {
      title: "Receita Líquida (Pago)",
      value: `R$ ${(netRevenuePaid / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      description: "Após descontar impostos",
      trend: "+15%",
    },
  ];

  const recentContracts = contracts.slice(0, 5);
  const upcomingPayments = transactions
    .filter(t => t.status === "pending")
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
    .slice(0, 5);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <TrialExpiringBanner />
        
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral do seu negócio</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span className="text-xs text-green-500">{stat.trend}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Contratos Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentContracts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhum contrato ainda</p>
                ) : (
                  recentContracts.map((contract) => (
                    <div key={contract.id} className="flex items-center justify-between border-b pb-2">
                      <div>
                        <p className="font-medium text-sm">{contract.contract_number}</p>
                        <p className="text-xs text-muted-foreground">
                          {contract.client?.full_name || "Cliente"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          R$ {(contract.value_cents / 100).toLocaleString('pt-BR')}
                        </p>
                        <p className="text-xs text-muted-foreground">{contract.status}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Próximos Vencimentos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingPayments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhum pagamento pendente</p>
                ) : (
                  upcomingPayments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between border-b pb-2">
                      <div>
                        <p className="font-medium text-sm">{payment.description}</p>
                        <p className="text-xs text-muted-foreground">
                          Vence em {new Date(payment.due_date).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          R$ {((payment.net_amount_cents || payment.amount_cents || 0) / 100).toLocaleString('pt-BR')}
                        </p>
                        <p className="text-xs text-muted-foreground">{payment.category}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
