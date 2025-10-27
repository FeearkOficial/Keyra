import { useState } from "react";
import { useRoles } from "@/hooks/useRoles";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { UserPlus, MoreVertical, Mail } from "lucide-react";
import { useTeamMembers, TeamMember } from "@/hooks/useTeamMembers";
import { usePlanLimits } from "@/hooks/usePlanLimits";
import { InviteUserDialog } from "@/components/team/InviteUserDialog";
import { EditUserDialog } from "@/components/team/EditUserDialog";
import { LimitReachedDialog } from "@/components/LimitReachedDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

export default function TeamManagement() {
  const { data: members, isLoading, removeUser, toggleUserStatus } = useTeamMembers();
  const { data: limits } = usePlanLimits();
  const { data: roles = [] } = useRoles();
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showLimitDialog, setShowLimitDialog] = useState(false);
  const [userToRemove, setUserToRemove] = useState<string | null>(null);
  const [userToEdit, setUserToEdit] = useState<TeamMember | null>(null);
  const [roleFilter, setRoleFilter] = useState<string>("all");

  const handleAddUser = () => {
    const currentCount = members?.length || 0;
    const maxUsers = limits?.max_users || 1;

    if (currentCount >= maxUsers) {
      setShowLimitDialog(true);
      return;
    }

    setShowInviteDialog(true);
  };

  const handleRemoveUser = async () => {
    if (userToRemove) {
      await removeUser.mutateAsync(userToRemove);
      setUserToRemove(null);
    }
  };

  const handleToggleStatus = async (member: TeamMember) => {
    await toggleUserStatus.mutateAsync({
      userId: member.user_id,
      isActive: !member.is_active,
    });
  };

  const filteredMembers = members?.filter((m) => {
    if (roleFilter === "all") return true;
    return m.role_id === roleFilter;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Equipe</h1>
            <p className="text-muted-foreground">
              Gerencie os membros da sua imobiliária
            </p>
          </div>
          <Button onClick={handleAddUser}>
            <UserPlus className="mr-2 h-4 w-4" />
            Adicionar Usuário
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>
                  Membros da Equipe ({filteredMembers?.length || 0}/{members?.length || 0})
                </CardTitle>
                <CardDescription>
                  {limits?.plan_name && `Plano atual: ${limits.plan_name}`}
                </CardDescription>
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 border rounded-md bg-background"
              >
                <option value="all">Todos os cargos</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : filteredMembers && filteredMembers.length > 0 ? (
              <div className="space-y-4">
                {filteredMembers.map((member) => (
                  <div
                    key={member.user_id}
                    className={`flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors ${
                      !member.is_active ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={member.avatar_url} />
                        <AvatarFallback>
                          {member.full_name?.charAt(0).toUpperCase() || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{member.full_name || "Sem nome"}</p>
                          {!member.is_active && (
                            <Badge variant="destructive" className="text-xs">
                              Inativo
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          {member.email}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{member.role}</Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => setUserToEdit(member)}
                          >
                            Editar Perfil
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleToggleStatus(member)}
                            disabled={toggleUserStatus.isPending}
                          >
                            {member.is_active ? 'Inativar Usuário' : 'Reativar Usuário'}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => setUserToRemove(member.user_id)}
                          >
                            Remover Permanentemente
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-8 text-muted-foreground">
                <p>Nenhum membro na equipe ainda.</p>
                <p className="text-sm mt-2">Clique em "Adicionar Usuário" para convidar seu primeiro membro.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <InviteUserDialog
          open={showInviteDialog}
          onOpenChange={setShowInviteDialog}
        />

        <EditUserDialog
          open={!!userToEdit}
          onOpenChange={(open) => !open && setUserToEdit(null)}
          user={userToEdit}
        />

        <LimitReachedDialog
          open={showLimitDialog}
          onOpenChange={setShowLimitDialog}
          limitType="users"
          currentLimit={limits?.max_users || 1}
        />

        <AlertDialog open={!!userToRemove} onOpenChange={(open) => !open && setUserToRemove(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remover Usuário Permanentemente</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja remover permanentemente este usuário? Esta ação não pode ser desfeita. 
                Se você deseja apenas impedir o acesso temporariamente, use a opção "Inativar Usuário".
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleRemoveUser}>
                Remover
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
