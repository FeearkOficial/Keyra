import { useParams, useNavigate } from "react-router-dom";
import { useClientDetails } from "@/hooks/useClientDetails";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Mail, Phone, MapPin, Loader2, FileText, DollarSign } from "lucide-react";

export default function ClientDetails() {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const { client, contracts, transactions, isLoading } = useClientDetails(clientId!);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!client) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">Cliente não encontrado</p>
          <Button onClick={() => navigate("/clients")} variant="outline" className="mt-4">
            Voltar para Clientes
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const totalContractValue = contracts.reduce((acc, c) => acc + (c.value_cents || 0), 0);
  const totalTransactionValue = transactions.reduce((acc, t) => acc + (t.net_amount_cents || 0), 0);

  const clientTypeLabels: Record<string, string> = {
    buyer: "Comprador",
    seller: "Vendedor",
    tenant: "Inquilino",
    landlord: "Proprietário",
  };

  const contractTypeLabels: Record<string, string> = {
    sale: "Venda",
    rental: "Locação",
  };

  const statusLabels: Record<string, string> = {
    draft: "Rascunho",
    active: "Ativo",
    completed: "Concluído",
    cancelled: "Cancelado",
    pending: "Pendente",
    paid: "Pago",
    overdue: "Atrasado",
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/clients")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{client.full_name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary">
                  {clientTypeLabels[client.client_type] || client.client_type}
                </Badge>
                <Badge variant={client.status === 'active' ? 'default' : 'secondary'}>
                  {client.status === 'active' ? 'Ativo' : 'Inativo'}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* KPIs Grid */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Informações de Contato
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {client.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{client.email}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{client.phone}</span>
              </div>
              {client.city && client.state && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{client.city}, {client.state}</span>
                </div>
              )}
              {client.cpf_cnpj && (
                <div className="text-sm">
                  <span className="font-medium">CPF/CNPJ:</span> {client.cpf_cnpj}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Contratos Fechados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <div className="text-3xl font-bold">{contracts.length}</div>
                  <p className="text-sm text-muted-foreground">
                    Total: {formatCurrency(totalContractValue / 100)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Transações Financeiras
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <DollarSign className="h-8 w-8 text-green-600" />
                <div>
                  <div className="text-3xl font-bold">{transactions.length}</div>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(totalTransactionValue / 100)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="contracts" className="space-y-4">
          <TabsList>
            <TabsTrigger value="contracts">Contratos ({contracts.length})</TabsTrigger>
            <TabsTrigger value="transactions">Transações ({transactions.length})</TabsTrigger>
            <TabsTrigger value="notes">Observações</TabsTrigger>
          </TabsList>

          <TabsContent value="contracts">
            <Card>
              <CardHeader>
                <CardTitle>Contratos do Cliente</CardTitle>
              </CardHeader>
              <CardContent>
                {contracts.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    Nenhum contrato encontrado
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Número</TableHead>
                        <TableHead>Imóvel</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Data Início</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {contracts.map((contract) => (
                        <TableRow key={contract.id}>
                          <TableCell className="font-medium">{contract.contract_number}</TableCell>
                          <TableCell>{contract.property?.title || "-"}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {contractTypeLabels[contract.contract_type] || contract.contract_type}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={contract.status === 'active' ? 'default' : 'secondary'}>
                              {statusLabels[contract.status] || contract.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(contract.start_date)}</TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatCurrency(contract.value_cents / 100)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="transactions">
            <Card>
              <CardHeader>
                <CardTitle>Transações Financeiras</CardTitle>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    Nenhuma transação encontrada
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Descrição</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Data Vencimento</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Valor Líquido</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="font-medium">{transaction.description}</TableCell>
                          <TableCell className="capitalize">{transaction.category}</TableCell>
                          <TableCell>{formatDate(transaction.due_date)}</TableCell>
                          <TableCell>
                            <Badge variant={transaction.status === 'paid' ? 'default' : 'secondary'}>
                              {statusLabels[transaction.status] || transaction.status}
                            </Badge>
                          </TableCell>
                          <TableCell 
                            className={`text-right font-semibold ${
                              transaction.transaction_type === 'income' 
                                ? 'text-green-600' 
                                : 'text-red-600'
                            }`}
                          >
                            {formatCurrency((transaction.net_amount_cents || 0) / 100)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes">
            <Card>
              <CardHeader>
                <CardTitle>Observações</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none">
                  {client.notes ? (
                    <p className="whitespace-pre-wrap">{client.notes}</p>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">
                      Nenhuma observação registrada
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
