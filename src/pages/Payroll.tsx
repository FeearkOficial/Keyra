import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTeamPayroll } from "@/hooks/usePayrollCalculation";
import { useCompany } from "@/hooks/useCompany";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Download, DollarSign, Users, TrendingUp, Calendar, Edit, Plus } from "lucide-react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { FeatureGuard } from "@/components/FeatureGuard";
import { BenefitsDialog } from "@/components/payroll/BenefitsDialog";
import { EditSalaryDialog } from "@/components/payroll/EditSalaryDialog";
import { exportPayrollPDF } from "@/lib/pdf-export";
import { toast } from "sonner";

export default function Payroll() {
  const { data: company } = useCompany();
  const [dateRange, setDateRange] = useState({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  const [benefitsDialog, setBenefitsDialog] = useState<{
    open: boolean;
    userId: string;
    userName: string;
  }>({ open: false, userId: "", userName: "" });

  const [editSalaryDialog, setEditSalaryDialog] = useState<{
    open: boolean;
    userId: string;
    userName: string;
    currentSalary: number;
  }>({ open: false, userId: "", userName: "", currentSalary: 0 });

  const { data: payroll, isLoading } = useTeamPayroll(
    format(dateRange.from, "yyyy-MM-dd"),
    format(dateRange.to, "yyyy-MM-dd")
  );

  const totalPayroll = payroll?.reduce((acc, p) => acc + (p.gross_total_cents || 0), 0) || 0;
  const totalCommissions = payroll?.reduce((acc, p) => acc + (p.commission_total_cents || 0), 0) || 0;

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(cents / 100);
  };

  const handleExportPDF = () => {
    if (!payroll || !company) {
      toast.error("Não há dados para exportar");
      return;
    }

    try {
      exportPayrollPDF(
        payroll as any,
        company,
        { from: new Date(dateRange.from), to: new Date(dateRange.to) }
      );
      toast.success("PDF exportado com sucesso!");
    } catch (error) {
      console.error("Erro ao exportar PDF:", error);
      toast.error("Erro ao exportar PDF");
    }
  };

  return (
    <FeatureGuard feature="financial_full" showUpgradeDialog>
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Folha de Pagamento</h1>
              <p className="text-muted-foreground">
                Gestão de salários, comissões e benefícios
              </p>
            </div>
            <div className="flex gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline">
                    <Calendar className="mr-2 h-4 w-4" />
                    {format(dateRange.from, "PP", { locale: ptBR })} - {format(dateRange.to, "PP", { locale: ptBR })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <div className="p-3 space-y-2">
                    <p className="text-sm font-medium">Período</p>
                    <CalendarComponent
                      mode="range"
                      selected={{ from: dateRange.from, to: dateRange.to }}
                      onSelect={(range: any) => {
                        if (range?.from && range?.to) {
                          setDateRange({ from: range.from, to: range.to });
                        }
                      }}
                      locale={ptBR}
                    />
                  </div>
                </PopoverContent>
              </Popover>
            <Button onClick={handleExportPDF}>
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            </div>
          </div>

          {/* Cards de Resumo */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total da Folha</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalPayroll)}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {format(dateRange.from, "PP", { locale: ptBR })} - {format(dateRange.to, "PP", { locale: ptBR })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Comissões</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalCommissions)}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {totalPayroll > 0 ? ((totalCommissions / totalPayroll) * 100).toFixed(1) : 0}% da folha
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Colaboradores Ativos</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{payroll?.length || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Neste período</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabela Detalhada */}
          <Card>
            <CardHeader>
              <CardTitle>Detalhamento por Colaborador</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : payroll && payroll.length > 0 ? (
                <div className="space-y-4">
                  {payroll.map((member) => (
                    <div key={member.user_id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-lg">{member.full_name}</h3>
                          <p className="text-sm text-muted-foreground">{member.role}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold">{formatCurrency(member.gross_total_cents || 0)}</p>
                          <p className="text-xs text-muted-foreground">Total</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Salário Fixo</p>
                          <p className="font-semibold">{formatCurrency(member.fixed_salary_cents || 0)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Comissões</p>
                          <p className="font-semibold">{formatCurrency(member.commission_total_cents || 0)}</p>
                          {(!member.commission_total_cents || member.commission_total_cents === 0) && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Sem contratos concluídos no período
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="text-muted-foreground">Benefícios</p>
                          <p className="font-semibold">{formatCurrency(member.benefits_total_cents || 0)}</p>
                        </div>
                      </div>

                      {/* Botões de Ação */}
                      <div className="flex gap-2 mt-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditSalaryDialog({
                            open: true,
                            userId: member.user_id,
                            userName: member.full_name,
                            currentSalary: member.fixed_salary_cents || 0,
                          })}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Editar Salário
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setBenefitsDialog({
                            open: true,
                            userId: member.user_id,
                            userName: member.full_name,
                          })}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Gerenciar Benefícios
                        </Button>
                      </div>

                      {/* Detalhamento de Contratos */}
                      {member.contract_details && Array.isArray(member.contract_details) && member.contract_details.length > 0 && (
                        <details className="mt-4">
                          <summary className="cursor-pointer text-sm text-primary font-medium">
                            Ver {member.contract_details.length} contrato(s)
                          </summary>
                          <div className="mt-3 space-y-2 pl-4 border-l-2 border-primary/20">
                            {member.contract_details.map((contract: any) => (
                              <div key={contract.contract_id} className="text-sm">
                                <p className="font-medium">
                                  {contract.contract_number} - {contract.client_name}
                                </p>
                                <div className="flex gap-4 text-xs text-muted-foreground">
                                  <span>{contract.property_title}</span>
                                  <span>Comissão: {formatCurrency(contract.commission_cents)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Nenhum dado de folha de pagamento encontrado para este período.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dialogs */}
          <BenefitsDialog
            userId={benefitsDialog.userId}
            userName={benefitsDialog.userName}
            startDate={format(dateRange.from, "yyyy-MM-dd")}
            endDate={format(dateRange.to, "yyyy-MM-dd")}
            open={benefitsDialog.open}
            onOpenChange={(open) => setBenefitsDialog({ ...benefitsDialog, open })}
          />

          <EditSalaryDialog
            userId={editSalaryDialog.userId}
            userName={editSalaryDialog.userName}
            currentSalary={editSalaryDialog.currentSalary}
            open={editSalaryDialog.open}
            onOpenChange={(open) => setEditSalaryDialog({ ...editSalaryDialog, open })}
          />
        </div>
      </DashboardLayout>
    </FeatureGuard>
  );
}
