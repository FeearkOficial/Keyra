import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Plus, Search, MapPin, Bed, Bath, Square, Building2, Pencil, Trash2 } from "lucide-react";
import propertyPlaceholder from "@/assets/property-placeholder.jpg";
import type { PropertyImage } from "@/components/properties/ImageUpload";
import { Camera } from "lucide-react";
import { useProperties } from "@/hooks/useProperties";
import { useCompany } from "@/hooks/useCompany";
import { PropertyDialog } from "@/components/properties/PropertyDialog";
import { PermissionGuard } from "@/components/PermissionGuard";
import type { Tables } from "@/integrations/supabase/types";

const statusColors = {
  "Disponível": "bg-success text-success-foreground",
  "Negociação": "bg-yellow-500 text-white",
  "Vendido": "bg-muted text-muted-foreground",
};

export default function Properties() {
  const navigate = useNavigate();
  const { data: company, isLoading: isLoadingCompany } = useCompany();
  const { properties, isLoading, createProperty, updateProperty, deleteProperty } = useProperties();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Tables<"properties"> | undefined>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState<string | null>(null);

  // Show empty state if no company
  if (!isLoadingCompany && !company) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
          <Building2 className="h-24 w-24 text-muted-foreground/50" />
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold">Configure sua Imobiliária</h2>
            <p className="text-muted-foreground max-w-md">
              Para começar a gerenciar imóveis, você precisa configurar sua imobiliária primeiro.
            </p>
          </div>
          <Button onClick={() => navigate("/onboarding")} className="gradient-primary">
            Configurar Imobiliária
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const filteredProperties = properties.filter((property) => {
    const matchesSearch = property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || property.type === typeFilter;
    const matchesStatus = statusFilter === "all" || property.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleNewProperty = () => {
    setEditingProperty(undefined);
    setDialogOpen(true);
  };

  const handleEditProperty = (property: Tables<"properties">) => {
    setEditingProperty(property);
    setDialogOpen(true);
  };

  const handleSaveProperty = (data: any) => {
    if (editingProperty) {
      return updateProperty(data);
    } else {
      return createProperty(data);
    }
  };

  const handleDeleteClick = (id: string) => {
    setPropertyToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (propertyToDelete) {
      deleteProperty(propertyToDelete);
      setDeleteDialogOpen(false);
      setPropertyToDelete(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Imóveis</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie seu portfólio de imóveis
            </p>
          </div>
          <PermissionGuard module="properties" action="create">
            <Button 
              className="gradient-primary shadow-primary" 
              onClick={handleNewProperty}
              disabled={isLoadingCompany || !company}
            >
              <Plus className="mr-2 h-4 w-4" />
              Novo Imóvel
            </Button>
          </PermissionGuard>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar por título ou endereço..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  <SelectItem value="Apartamento">Apartamento</SelectItem>
                  <SelectItem value="Casa">Casa</SelectItem>
                  <SelectItem value="Cobertura">Cobertura</SelectItem>
                  <SelectItem value="Studio">Studio</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="Disponível">Disponível</SelectItem>
                  <SelectItem value="Negociação">Negociação</SelectItem>
                  <SelectItem value="Vendido">Vendido</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="gradient-card">
            <CardHeader className="pb-3">
              <div className="text-sm font-medium text-muted-foreground">Total de Imóveis</div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{properties.length}</div>
            </CardContent>
          </Card>
          <Card className="gradient-card">
            <CardHeader className="pb-3">
              <div className="text-sm font-medium text-muted-foreground">Disponíveis</div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">
                {properties.filter(p => p.status === "Disponível").length}
              </div>
            </CardContent>
          </Card>
          <Card className="gradient-card">
            <CardHeader className="pb-3">
              <div className="text-sm font-medium text-muted-foreground">Em Negociação</div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">
                {properties.filter(p => p.status === "Negociação").length}
              </div>
            </CardContent>
          </Card>
          <Card className="gradient-card">
            <CardHeader className="pb-3">
              <div className="text-sm font-medium text-muted-foreground">Valor Total</div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                  notation: 'compact',
                  maximumFractionDigits: 1
                }).format(properties.reduce((acc, p) => acc + p.price_cents / 100, 0))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Properties Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((property) => (
            <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-smooth">
              <div className="relative h-48 overflow-hidden">
                <img
                  src={
                    property.images && Array.isArray(property.images) && property.images.length > 0
                      ? (property.images as unknown as PropertyImage[]).find(img => img.isCover)?.url || (property.images as unknown as PropertyImage[])[0]?.url || propertyPlaceholder
                      : propertyPlaceholder
                  }
                  alt={property.title}
                  className="w-full h-full object-cover transition-smooth hover:scale-110"
                />
                {property.images && Array.isArray(property.images) && property.images.length > 0 && (
                  <Badge className="absolute top-4 left-4 bg-background/80 backdrop-blur-sm">
                    <Camera className="h-3 w-3 mr-1" />
                    {property.images.length}
                  </Badge>
                )}
                <Badge className={`absolute top-4 right-4 ${statusColors[property.status as keyof typeof statusColors]}`}>
                  {property.status}
                </Badge>
              </div>
              <CardHeader>
                <div className="space-y-1">
                  <h3 className="font-semibold text-lg line-clamp-1">{property.title}</h3>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="line-clamp-1">{property.address}</span>
                  </div>
                  {(property as any).client && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Cliente: <span className="font-medium">{(property as any).client.full_name}</span>
                    </div>
                  )}
                  {(property as any).created_by_user && (
                    <Badge variant="outline" className="text-xs mt-1">
                      Cadastrado por: {(property as any).created_by_user.full_name}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Bed className="h-4 w-4 text-muted-foreground" />
                    <span>{property.bedrooms || 0}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Bath className="h-4 w-4 text-muted-foreground" />
                    <span>{property.bathrooms || 0}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Square className="h-4 w-4 text-muted-foreground" />
                    <span>{property.area_sqm || 0}m²</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex items-center justify-between border-t pt-4">
                <div>
                  <div className="text-xs text-muted-foreground">Valor</div>
                  <div className="text-xl font-bold text-primary">
                    {new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                      maximumFractionDigits: 0
                    }).format(property.price_cents / 100)}
                  </div>
                </div>
                <div className="flex gap-2">
                  <PermissionGuard module="properties" action="edit">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditProperty(property)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </PermissionGuard>
                  <PermissionGuard module="properties" action="delete">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteClick(property.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </PermissionGuard>
                </div>
              </CardFooter>
            </Card>
          ))}
          </div>
        )}

        {!isLoading && filteredProperties.length === 0 && (
          <Card className="py-12">
            <CardContent className="text-center text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg">Nenhum imóvel encontrado</p>
              <p className="text-sm mt-2">
                {properties.length === 0 
                  ? "Clique em 'Novo Imóvel' para adicionar seu primeiro imóvel"
                  : "Tente ajustar os filtros de busca"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      <PropertyDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        property={editingProperty}
        onSave={handleSaveProperty}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este imóvel? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
