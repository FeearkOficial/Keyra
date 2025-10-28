import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { PermissionGuard } from "@/components/PermissionGuard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Plus, TrendingUp, TrendingDown, DollarSign, Calendar, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useFinancial } from "@/hooks/useFinancial";
import { useContracts } from "@/hooks/useContracts";
import { useBrokers } from "@/hooks/useBrokers";
import { useClients } from "@/hooks/useClients";
import { useCompany } from "@/hooks/useCompany";
import { useAuth } from "@/contexts/AuthContext";
import { UpgradeDialog } from "@/components/UpgradeDialog";
import { useHasFeature } from "@/hooks/usePlanFeatures";

export default function Financial() {
  const hasFinancialFull = useHasFeature("financial_full");

  if (!hasFinancialFull) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <UpgradeDialog feature="financial_full" />
        </div>
      </DashboardLayout>
    );
  }
  const { transactions, createTransaction, updateTransaction, deleteTransaction, isLoading } = useFinancial();
  const { contracts } = useContracts();
  const { data: brokers = [] } = useBrokers();
  const { clients } = useClients();
  const { data: company } = useCompany();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    transaction_type: "income",
    category: "rent",
    description: "",
    gross_amount_cents: "",
    due_date: "",
    contract_id: "",
    broker_id: "",
    client_id: "",
  });

  const [calculatedValues, setCalculatedValues] = useState({
    tax_amount_cents: 0,
    net_amount_cents: 0,
  });
  const [manualTaxEntry, setManualTaxEntry] = useState(false);

  // Calcular impostos e valor líquido automaticamente
  useEffect(() => {
    if (!manualTaxEntry && formData.gross_amount_cents && company?.tax_rate_percentage) {
      const gross = parseInt(formData.gross_amount_cents) * 100;
      const taxRate = company.tax_rate_percentage;
      const taxAmount = Math.round((gross * taxRate) / 100);
      const netAmount = gross - taxAmount;
      
      setCalculatedValues({
        tax_amount_cents: taxAmount,
        net_amount_cents: netAmount,
      });
    } else if (!manualTaxEntry) {
      const gross = parseInt(formData.gross_amount_cents || "0") * 100;
      setCalculatedValues({
        tax_amount_cents: 0,
        net_amount_cents: gross,
      });
    }
  }, [formData.gross_amount_cents, company?.tax_rate_percentage, manualTaxEntry]);

  const filteredTransactions = transactions.filter((t) => {
    return typeFilter === "all" || t.transaction_type === typeFilter;
  });

  const totalIncome = transactions
    .filter(t => t.transaction_type === "income" && t.status === "paid")
    .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0);

  const totalExpense = transactions
    .filter(t => t.transaction_type === "expense" && t.status === "paid")
    .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0);

  const pendingIncome = transactions
    .filter(t => t.transaction_type === "income" && t.status === "pending")
    .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0);

  const pendingExpense = transactions
    .filter(t => t.transaction_type === "expense" && t.status === "pending")
    .reduce((acc, t) => acc + (t.net_amount_cents || t.amount_cents || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company?.id || !user?.id) return;
    
    createTransaction({
      ...formData,
      company_id: company.id,
      created_by: user.id,
      gross_amount_cents: parseInt(formData.gross_amount_cents) * 100,
      tax_amount_cents: calculatedValues.tax_amount_cents,
      net_amount_cents: calculatedValues.net_amount_cents,
      contract_id: formData.contract_id || null,
      broker_id: formData.broker_id || null,
      client_id: formData.client_id || null,
    } as any);
    
    setOpen(false);
    setFormData({
      transaction_type: "income",
      category: "rent",
      description: "",
      gross_amount_cents: "",
      due_date: "",
      contract_id: "",
      broker_id: "",
      client_id: "",
    });
  };

  const handleMarkAsPaid = (id: string) => {
    updateTransaction({
      id,
      status: "paid",
      payment_date: new Date().toISOString().split('T')[0],
    } as any);
  };

  const handleDeleteConfirm = () => {
    if (transactionToDelete) {
      deleteTransaction(transactionToDelete);
      setDeleteDialogOpen(false);
      setTransactionToDelete(null);
    }
  };

  const statusColors: Record<string, string> = {
    pending: "secondary",
    paid: "default",
    overdue: "destructive",
    cancelled: "outline",
  };

  const statusLabels: Record<string, string> = {
    pending: "Pendente",
    paid: "Pago",
    overdue: "Atrasado",
    cancelled: "Cancelado",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Financeiro</h1>
            <p className="text-muted-foreground">Controle suas finanças</p>
          </div>
          <PermissionGuard module="financial" action="create">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nova Transação
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Adicionar Transação</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="transaction_type">Tipo *</Label>
                      <Select
                        value={formData.transaction_type}
                        onValueChange={(value) => setFormData({ ...formData, transaction_type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="income">Receita</SelectItem>
                          <SelectItem value="expense">Despesa</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Categoria *</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) => setFormData({ ...formData, category: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="rent">Aluguel</SelectItem>
                          <SelectItem value="maintenance">Manutenção</SelectItem>
                          <SelectItem value="tax">Imposto</SelectItem>
                          <SelectItem value="salary">Salário</SelectItem>
                          <SelectItem value="benefit">Benefício</SelectItem>
                          <SelectItem value="other">Outro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="description">Descrição *</Label>
                      <Input
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gross_amount_cents">Valor Bruto (R$) *</Label>
                      <Input
                        id="gross_amount_cents"
                        type="number"
                        step="0.01"
                        value={formData.gross_amount_cents}
                        onChange={(e) => setFormData({ ...formData, gross_amount_cents: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="tax_amount">Impostos (R$)</Label>
                        <div className="flex items-center gap-2">
                          <Label htmlFor="manual-tax" className="text-xs text-muted-foreground cursor-pointer">
                            {manualTaxEntry ? "Manual" : "Automático"}
                          </Label>
                          <Switch
                            id="manual-tax"
                            checked={manualTaxEntry}
                            onCheckedChange={(checked) => {
                              setManualTaxEntry(checked);
                              if (!checked) {
                                // Recalcular automaticamente
                                if (formData.gross_amount_cents && company?.tax_rate_percentage) {
                                  const gross = parseInt(formData.gross_amount_cents) * 100;
                                  const taxRate = company.tax_rate_percentage;
                                  const taxAmount = Math.round((gross * taxRate) / 100);
                                  const netAmount = gross - taxAmount;
                                  setCalculatedValues({
                                    tax_amount_cents: taxAmount,
                                    net_amount_cents: netAmount,
                                  });
                                }
                              }
                            }}
                          />
                        </div>
                      </div>
                      {manualTaxEntry ? (
                        <Input
                          id="tax_amount"
                          type="number"
                          step="0.01"
                          placeholder="Digite o valor do imposto"
                          value={(calculatedValues.tax_amount_cents / 100).toFixed(2)}
                          onChange={(e) => {
                            const taxAmountReais = parseFloat(e.target.value) || 0;
                            const taxAmountCents = Math.round(taxAmountReais * 100);
                            const grossCents = parseInt(formData.gross_amount_cents || "0") * 100;
                            const netAmountCents = grossCents - taxAmountCents;
                            setCalculatedValues({
                              tax_amount_cents: taxAmountCents,
                              net_amount_cents: netAmountCents,
                            });
                          }}
                        />
                      ) : (
                        <Input
                          id="tax_amount"
                          type="number"
                          step="0.01"
                          value={(calculatedValues.tax_amount_cents / 100).toFixed(2)}
                          disabled
                          className="bg-muted"
                        />
                      )}
                      <p className="text-xs text-muted-foreground">
                        {manualTaxEntry 
                          ? "Digite o valor do imposto em R$" 
                          : `Calculado automaticamente (${company?.tax_rate_percentage || 0}%)`
                        }
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="net_amount">Valor Líquido (R$)</Label>
                      <Input
                        id="net_amount"
                        type="number"
                        step="0.01"
                        value={(calculatedValues.net_amount_cents / 100).toFixed(2)}
                        disabled
                        className="bg-muted font-semibold text-green-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="due_date">Data de Vencimento *</Label>
                      <Input
                        id="due_date"
                        type="date"
                        value={formData.due_date}
                        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label htmlFor="contract_id">Contrato Vinculado (Opcional)</Label>
                      <Select
                        value={formData.contract_id}
                        onValueChange={(value) => setFormData({ ...formData, contract_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um contrato" />
                        </SelectTrigger>
                        <SelectContent>
                          {contracts.map((contract) => (
                            <SelectItem key={contract.id} value={contract.id}>
                              {contract.contract_number} - {contract.client?.full_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="broker_id">Corretor Vinculado</Label>
                      <Select
                        value={formData.broker_id}
                        onValueChange={(value) => setFormData({ ...formData, broker_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um corretor" />
                        </SelectTrigger>
                        <SelectContent>
                          {brokers.map((broker) => (
                            <SelectItem key={broker.user_id} value={broker.user_id}>
                              {broker.full_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="client_id">Cliente Vinculado</Label>
                      <Select
                        value={formData.client_id}
                        onValueChange={(value) => setFormData({ ...formData, client_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um cliente" />
                        </SelectTrigger>
                        <SelectContent>
                          {clients.map((client) => (
                            <SelectItem key={client.id} value={client.id}>
                              {client.full_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit">Criar Transação</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Receitas (Pagas)</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                R$ {(totalIncome / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Despesas (Pagas)</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                R$ {(totalExpense / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">A Receber</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                R$ {(pendingIncome / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">A Pagar</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                R$ {(pendingExpense / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Transações</CardTitle>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="income">Receitas</SelectItem>
                  <SelectItem value="expense">Despesas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-center py-8 text-muted-foreground">Carregando...</p>
            ) : filteredTransactions.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">
                Nenhuma transação encontrada
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Corretor</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Vencimento</TableHead>
                    <TableHead className="text-right">Valor Líquido</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">
                        {transaction.description}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{transaction.category}</Badge>
                      </TableCell>
                      <TableCell>
                        {(transaction as any).broker?.full_name || "-"}
                      </TableCell>
                      <TableCell>
                        {(transaction as any).client?.full_name || "-"}
                      </TableCell>
                      <TableCell>
                        {transaction.transaction_type === "income" ? (
                          <Badge className="bg-green-500">Receita</Badge>
                        ) : (
                          <Badge className="bg-red-500">Despesa</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {new Date(transaction.due_date).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell className={
                        transaction.transaction_type === "income" 
                          ? "text-green-600 font-semibold text-right" 
                          : "text-red-600 font-semibold text-right"
                      }>
                        R$ {((transaction.net_amount_cents || transaction.amount_cents || 0) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusColors[transaction.status] as any}>
                          {statusLabels[transaction.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {transaction.status === "pending" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMarkAsPaid(transaction.id)}
                            >
                              Marcar como Pago
                            </Button>
                          )}
                          <PermissionGuard module="financial" action="delete">
                            <AlertDialog open={deleteDialogOpen && transactionToDelete === transaction.id} onOpenChange={(open) => {
                              setDeleteDialogOpen(open);
                              if (!open) setTransactionToDelete(null);
                            }}>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => {
                                    setTransactionToDelete(transaction.id);
                                    setDeleteDialogOpen(true);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Tem certeza que deseja excluir esta transação? Esta ação não pode ser desfeita.
                                    <br /><br />
                                    <strong>Transação:</strong> {transaction.description}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                    Excluir
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </PermissionGuard>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
