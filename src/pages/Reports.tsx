import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, FileText, DollarSign, Download } from "lucide-react";
import { useProperties } from "@/hooks/useProperties";
import { useClients } from "@/hooks/useClients";
import { useContracts } from "@/hooks/useContracts";
import { useFinancial } from "@/hooks/useFinancial";
import { useTeamPerformance } from "@/hooks/useTeamPerformance";
import { useCompany } from "@/hooks/useCompany";
import { exportReportPDF } from "@/lib/pdf-export";
import { FeatureGuard } from "@/components/FeatureGuard";
import { FeatureBadge } from "@/components/FeatureBadge";
import { useHasFeature } from "@/hooks/usePlanFeatures";
import { toast } from "sonner";

export default function Reports() {
  const { data: company } = useCompany();
  const hasReportsExport = useHasFeature("reports_export");
  const hasReportsAdvanced = useHasFeature("reports_advanced");
  const hasBIAdvanced = useHasFeature("bi_advanced");
  const { properties } = useProperties();
  const { clients } = useClients();
  const { contracts } = useContracts();
  const { transactions } = useFinancial();
  const { data: teamPerformance = [], isLoading: isLoadingPerformance } = useTeamPerformance();

  const propertiesByType = properties.reduce((acc, prop) => {
    acc[prop.type] = (acc[prop.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const contractsByType = contracts.reduce((acc, contract) => {
    const type = contract.contract_type === "sale" ? "Vendas" : "Locações";
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const revenueByCategory = transactions
    .filter(t => t.transaction_type === "income" && t.status === "paid")
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + (t.net_amount_cents || t.amount_cents || 0);
      return acc;
    }, {} as Record<string, number>);

  const paymentStatusSummary = {
    pending: transactions
      .filter(t => t.status === "pending")
      .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0),
    paid: transactions
      .filter(t => t.status === "paid")
      .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0),
    overdue: transactions
      .filter(t => t.status === "overdue")
      .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0),
    cancelled: transactions
      .filter(t => t.status === "cancelled")
      .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0),
  };

  const handleExportProperties = () => {
    if (!company) return;
    try {
      exportReportPDF("properties", properties || [], company, "Relatório de Imóveis");
      toast.success("Relatório de imóveis exportado!");
    } catch (error) {
      toast.error("Erro ao exportar relatório");
    }
  };

  const handleExportContracts = () => {
    if (!company) return;
    try {
      exportReportPDF("contracts", contracts || [], company, "Relatório de Contratos");
      toast.success("Relatório de contratos exportado!");
    } catch (error) {
      toast.error("Erro ao exportar relatório");
    }
  };

  const handleExportFinancial = () => {
    if (!company) return;
    try {
      exportReportPDF("financial", transactions || [], company, "Relatório Financeiro");
      toast.success("Relatório financeiro exportado!");
    } catch (error) {
      toast.error("Erro ao exportar relatório");
    }
  };

  const handleExportTeamPerformance = () => {
    if (!company) return;
    try {
      exportReportPDF("team-performance", teamPerformance || [], company, "Desempenho da Equipe");
      toast.success("Relatório de desempenho exportado!");
    } catch (error) {
      toast.error("Erro ao exportar relatório");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Relatórios</h1>
            <p className="text-muted-foreground">Análises e insights do seu negócio</p>
          </div>
          
          <FeatureGuard
            feature="reports_export"
            fallback={
              <Button disabled variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                Exportar
                <FeatureBadge requiredPlan="Pro" />
              </Button>
            }
          >
            <Button onClick={handleExportProperties} variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Exportar
            </Button>
          </FeatureGuard>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="properties">Imóveis</TabsTrigger>
            <TabsTrigger value="contracts">Contratos</TabsTrigger>
            <TabsTrigger value="financial">Financeiro</TabsTrigger>
            
            {hasReportsAdvanced && (
              <TabsTrigger value="team-performance">Desempenho da Equipe</TabsTrigger>
            )}
            
            {hasBIAdvanced && (
              <TabsTrigger value="bi" className="gap-2">
                BI Avançado
                <FeatureBadge requiredPlan="Premium" size="sm" />
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Imóveis</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{properties.length}</div>
                  <p className="text-xs text-muted-foreground">Cadastrados no sistema</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Clientes Ativos</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {clients.filter(c => c.status === "active").length}
                  </div>
                  <p className="text-xs text-muted-foreground">De {clients.length} total</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Contratos</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{contracts.length}</div>
                  <p className="text-xs text-muted-foreground">Total de contratos</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Transações</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{transactions.length}</div>
                  <p className="text-xs text-muted-foreground">Registros financeiros</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="properties" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Imóveis por Tipo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(propertiesByType).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <span className="font-medium">{type}</span>
                      <span className="text-muted-foreground">{count as number} imóveis</span>
                    </div>
                  ))}
                  {Object.keys(propertiesByType).length === 0 && (
                    <p className="text-center text-muted-foreground">Nenhum imóvel cadastrado</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Imóveis por Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {["Disponível", "Negociação", "Vendido", "Alugado"].map((status) => {
                    const count = properties.filter(p => p.status === status).length;
                    return (
                      <div key={status} className="flex items-center justify-between">
                        <span className="font-medium">{status}</span>
                        <span className="text-muted-foreground">{count} imóveis</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contracts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Contratos por Tipo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(contractsByType).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <span className="font-medium">{type}</span>
                      <span className="text-muted-foreground">{count} contratos</span>
                    </div>
                  ))}
                  {Object.keys(contractsByType).length === 0 && (
                    <p className="text-center text-muted-foreground">Nenhum contrato cadastrado</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contratos por Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {["draft", "active", "completed", "cancelled"].map((status) => {
                    const count = contracts.filter(c => c.status === status).length;
                    const labels: Record<string, string> = {
                      draft: "Rascunho",
                      active: "Ativo",
                      completed: "Concluído",
                      cancelled: "Cancelado",
                    };
                    return (
                      <div key={status} className="flex items-center justify-between">
                        <span className="font-medium">{labels[status]}</span>
                        <span className="text-muted-foreground">{count} contratos</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="financial" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Receitas por Categoria</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(revenueByCategory).map(([category, amount]) => (
                    <div key={category} className="flex items-center justify-between">
                      <span className="font-medium capitalize">{category}</span>
                      <span className="text-green-600">
                        R$ {(amount / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                  {Object.keys(revenueByCategory).length === 0 && (
                    <p className="text-center text-muted-foreground">Nenhuma receita registrada</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status de Pagamentos (Valores)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(paymentStatusSummary).map(([status, amount]) => {
                    const labels: Record<string, string> = {
                      pending: "Pendente",
                      paid: "Pago",
                      overdue: "Atrasado",
                      cancelled: "Cancelado",
                    };
                    return (
                      <div key={status} className="flex items-center justify-between">
                        <span className="font-medium">{labels[status]}</span>
                        <span className={amount >= 0 ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}>
                          R$ {(amount / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {hasReportsAdvanced && (
            <TabsContent value="team-performance" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Desempenho da Equipe</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingPerformance ? (
                    <p className="text-center py-8">Carregando...</p>
                  ) : teamPerformance.length === 0 ? (
                    <p className="text-center py-8 text-muted-foreground">Nenhum dado disponível</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Corretor</TableHead>
                          <TableHead className="text-right">Contratos</TableHead>
                          <TableHead className="text-right">Volume Vendas</TableHead>
                          <TableHead className="text-right">Comissão Bruta</TableHead>
                          <TableHead className="text-right">Impostos</TableHead>
                          <TableHead className="text-right">Comissão Líquida</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {teamPerformance.map((broker: any) => (
                          <TableRow key={broker.broker_id}>
                            <TableCell className="font-medium">{broker.broker_name}</TableCell>
                            <TableCell className="text-right">{broker.contracts_count}</TableCell>
                            <TableCell className="text-right">
                              R$ {(broker.total_sales_volume_cents / 100).toLocaleString('pt-BR')}
                            </TableCell>
                            <TableCell className="text-right">
                              R$ {(broker.gross_commission_cents / 100).toLocaleString('pt-BR')}
                            </TableCell>
                            <TableCell className="text-right text-red-600">
                              R$ {(broker.tax_amount_cents / 100).toLocaleString('pt-BR')}
                            </TableCell>
                            <TableCell className="text-right text-green-600 font-semibold">
                              R$ {(broker.net_commission_cents / 100).toLocaleString('pt-BR')}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {hasBIAdvanced && (
            <TabsContent value="bi" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>BI Avançado</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      Dashboards de BI avançado em desenvolvimento
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
