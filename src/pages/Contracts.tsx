import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { PermissionGuard } from "@/components/PermissionGuard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, FileText, Search, Pencil, Trash2 } from "lucide-react";
import { useContracts } from "@/hooks/useContracts";
import { useProperties } from "@/hooks/useProperties";
import { useClients } from "@/hooks/useClients";
import { useCompany } from "@/hooks/useCompany";
import { useAuth } from "@/contexts/AuthContext";
import { ContractDialog } from "@/components/contracts/ContractDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

export default function Contracts() {
  const { contracts, createContract, updateContract, deleteContract, isLoading } = useContracts();
  const { properties } = useProperties();
  const { clients } = useClients();
  const { data: company } = useCompany();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [contractToDelete, setContractToDelete] = useState<any>(null);

  const filteredContracts = contracts.filter((contract) => {
    const matchesSearch =
      contract.contract_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.client?.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.property?.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || contract.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = async (data: any) => {
    if (!company?.id || !user?.id) return;

    const contractData = {
      ...data,
      company_id: company.id,
      created_by: user.id,
    };
    
    console.log("📄 Dados do contrato a serem enviados:", contractData);

    try {
      if (editingContract) {
        await updateContract({ id: editingContract.id, ...contractData });
      } else {
        await createContract(contractData);
      }
      // Fechar o diálogo e limpar o estado de edição
      setDialogOpen(false);
      setEditingContract(null);
    } catch (error) {
      // Erro já foi tratado pelo hook useContracts
      console.error("Erro ao salvar contrato:", error);
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setEditingContract(null);
    }
  };

  const handleNewContract = () => {
    setEditingContract(null);
    setDialogOpen(true);
  };

  const handleEditContract = (contract: any) => {
    setEditingContract(contract);
    setDialogOpen(true);
  };

  const handleDeleteClick = (contract: any) => {
    setContractToDelete(contract);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (contractToDelete) {
      deleteContract(contractToDelete.id);
      setDeleteDialogOpen(false);
      setContractToDelete(null);
    }
  };

  const statusColors: Record<string, string> = {
    draft: "secondary",
    active: "default",
    completed: "outline",
    cancelled: "destructive",
  };

  const statusLabels: Record<string, string> = {
    draft: "Rascunho",
    active: "Ativo",
    completed: "Concluído",
    cancelled: "Cancelado",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Contratos</h1>
            <p className="text-muted-foreground">Gerencie seus contratos</p>
          </div>
          <PermissionGuard module="contracts" action="create">
            <Button onClick={handleNewContract} className="gradient-primary shadow-primary">
              <Plus className="mr-2 h-4 w-4" />
              Novo Contrato
            </Button>
          </PermissionGuard>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por número, cliente ou imóvel..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="draft">Rascunho</SelectItem>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="completed">Concluído</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Contratos ({filteredContracts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-center py-8 text-muted-foreground">Carregando...</p>
            ) : filteredContracts.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">
                Nenhum contrato encontrado
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Imóvel</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Documento</TableHead>
                    <TableHead>Data Início</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[80px]">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContracts.map((contract) => (
                    <TableRow key={contract.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          {contract.contract_number}
                        </div>
                      </TableCell>
                      <TableCell>{contract.client?.full_name}</TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {contract.property?.title}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {contract.contract_type === "sale" ? "Venda" : "Locação"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        R$ {(contract.value_cents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell>
                        {contract.documents && typeof contract.documents === 'object' && 'pdf' in contract.documents && (contract.documents as any).pdf ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open((contract.documents as any).pdf, '_blank')}
                          >
                            <FileText className="h-4 w-4 mr-2" />
                            Ver PDF
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">Sem documento</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {new Date(contract.start_date).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusColors[contract.status] as any}>
                          {statusLabels[contract.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <PermissionGuard module="contracts" action="edit">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditContract(contract)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </PermissionGuard>
                          <PermissionGuard module="contracts" action="delete">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteClick(contract)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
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

        <ContractDialog
          open={dialogOpen}
          onOpenChange={handleDialogOpenChange}
          contract={editingContract}
          properties={properties || []}
          clients={clients || []}
          onSubmit={handleSubmit}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir o contrato <strong>{contractToDelete?.contract_number}</strong>?
                Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
