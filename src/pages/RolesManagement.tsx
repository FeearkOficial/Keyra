import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRoles, Role } from "@/hooks/useRoles";
import { Plus, Shield, Users, Pencil, Trash2, Eye } from "lucide-react";
import { RolePermissionsDialog } from "@/components/roles/RolePermissionsDialog";
import { CreateRoleDialog } from "@/components/roles/CreateRoleDialog";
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

export default function RolesManagement() {
  const { data: roles = [], isLoading, deleteRole } = useRoles();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showPermissionsDialog, setShowPermissionsDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);

  const handleViewPermissions = (role: Role) => {
    setSelectedRole(role);
    setShowPermissionsDialog(true);
  };

  const handleDeleteRole = (role: Role) => {
    if (role.is_system_role) {
      return;
    }
    setRoleToDelete(role);
  };

  const confirmDelete = () => {
    if (roleToDelete) {
      deleteRole.mutate(roleToDelete.id);
      setRoleToDelete(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Cargos e Permissões</h1>
            <p className="text-muted-foreground mt-2">
              Gerencie os cargos e defina permissões para cada um
            </p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Criar Cargo Customizado
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Carregando cargos...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Cargos do Sistema
              </h2>
              <div className="grid gap-4">
                {roles
                  .filter((role) => role.is_system_role)
                  .map((role) => (
                    <Card key={role.id} className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold">{role.name}</h3>
                            <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                              Sistema
                            </span>
                          </div>
                          {role.description && (
                            <p className="text-sm text-muted-foreground mb-3">
                              {role.description}
                            </p>
                          )}
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>{role.user_count} usuários</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewPermissions(role)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Permissões
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewPermissions(role)}
                          >
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
              </div>
            </div>

            {roles.some((role) => !role.is_system_role) && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Cargos Customizados</h2>
                <div className="grid gap-4">
                  {roles
                    .filter((role) => !role.is_system_role)
                    .map((role) => (
                      <Card key={role.id} className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold mb-2">{role.name}</h3>
                            {role.description && (
                              <p className="text-sm text-muted-foreground mb-3">
                                {role.description}
                              </p>
                            )}
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Users className="h-4 w-4" />
                              <span>{role.user_count} usuários</span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewPermissions(role)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Ver
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewPermissions(role)}
                            >
                              <Pencil className="h-4 w-4 mr-2" />
                              Editar
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteRole(role)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Deletar
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {selectedRole && (
        <RolePermissionsDialog
          role={selectedRole}
          open={showPermissionsDialog}
          onOpenChange={setShowPermissionsDialog}
        />
      )}

      <CreateRoleDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />

      <AlertDialog open={!!roleToDelete} onOpenChange={() => setRoleToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o cargo "{roleToDelete?.name}"?
              {roleToDelete && roleToDelete.user_count > 0 && (
                <span className="block mt-2 text-destructive font-medium">
                  Atenção: Este cargo possui {roleToDelete.user_count} usuário(s) associado(s).
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Confirmar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
