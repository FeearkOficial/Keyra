import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTeamMembers, TeamMember } from "@/hooks/useTeamMembers";
import { useRoles } from "@/hooks/useRoles";
import { z } from "zod";

const updateUserSchema = z.object({
  fullName: z.string().min(2, "Nome muito curto"),
  password: z.string().min(8, "Senha deve ter no mínimo 8 caracteres").optional().or(z.literal("")),
  roleId: z.string().min(1, "Cargo é obrigatório"),
  admissionDate: z.string().optional(),
  dismissalDate: z.string().optional(),
  fixedSalary: z.number().min(0, "Salário não pode ser negativo").optional(),
  defaultCommissionPercentage: z.number().min(0).max(100).optional(),
});

export function EditUserDialog({ 
  open, 
  onOpenChange,
  user 
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: TeamMember | null;
}) {
  const { updateUser } = useTeamMembers();
  const { data: roles = [] } = useRoles();
  const [formData, setFormData] = useState({
    fullName: "",
    password: "",
    roleId: "",
    admissionDate: "",
    dismissalDate: "",
    fixedSalary: 0,
    defaultCommissionPercentage: 0,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.full_name,
        password: "",
        roleId: user.role_id || "",
        admissionDate: user.admission_date || "",
        dismissalDate: user.dismissal_date || "",
        fixedSalary: user.fixed_salary_cents ? user.fixed_salary_cents / 100 : 0,
        defaultCommissionPercentage: (user as any).default_commission_percentage || 0,
      });
      setError(null);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!user) return;
    
    try {
      updateUserSchema.parse(formData);
      
      const updatePayload: any = {
        full_name: formData.fullName,
        role_id: formData.roleId,
        admission_date: formData.admissionDate || null,
        dismissal_date: formData.dismissalDate || null,
        fixed_salary_cents: Math.round(formData.fixedSalary * 100),
        default_commission_percentage: formData.defaultCommissionPercentage,
      };

      // Se data de demissão foi preenchida, inativar usuário
      if (formData.dismissalDate) {
        updatePayload.is_active = false;
      }

      // Só inclui senha se foi preenchida
      if (formData.password) {
        updatePayload.password = formData.password;
      }
      
      await updateUser.mutateAsync({
        userId: user.user_id,
        ...updatePayload
      });
      
      onOpenChange(false);
      setFormData({ 
        fullName: "",
        password: "",
        roleId: "",
        admissionDate: "",
        dismissalDate: "",
        fixedSalary: 0,
        defaultCommissionPercentage: 0,
      });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      } else {
        setError(err.message || "Erro ao atualizar usuário");
      }
    }
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Usuário</DialogTitle>
          <DialogDescription>
            Atualize os dados do membro da equipe. Deixe a senha em branco para não alterá-la.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Nome Completo</Label>
            <Input
              value={formData.fullName}
              onChange={(e) =>
                setFormData({ ...formData, fullName: e.target.value })
              }
              placeholder="João Silva"
              required
            />
          </div>
          <div>
            <Label>E-mail</Label>
            <Input
              type="email"
              value={user.email}
              disabled
              className="bg-muted cursor-not-allowed"
            />
            <p className="text-xs text-muted-foreground mt-1">
              O e-mail não pode ser alterado
            </p>
          </div>
          <div>
            <Label>Nova Senha (opcional)</Label>
            <Input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              placeholder="Deixe em branco para não alterar"
              minLength={8}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Data de Admissão</Label>
              <Input
                type="date"
                value={formData.admissionDate}
                onChange={(e) =>
                  setFormData({ ...formData, admissionDate: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Data de Demissão</Label>
              <Input
                type="date"
                value={formData.dismissalDate}
                onChange={(e) =>
                  setFormData({ ...formData, dismissalDate: e.target.value })
                }
              />
            </div>
          </div>
          <div>
            <Label>Cargo</Label>
            <Select
              value={formData.roleId}
              onValueChange={(value) =>
                setFormData({ ...formData, roleId: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o cargo" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    <div className="flex flex-col">
                      <span>{role.name} {role.is_system_role && "(Sistema)"}</span>
                      {role.description && (
                        <span className="text-xs text-muted-foreground">
                          {role.description}
                        </span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
            <div>
              <Label>Salário Fixo (R$)</Label>
              <Input
                type="number"
                value={formData.fixedSalary}
                onChange={(e) => setFormData({ ...formData, fixedSalary: parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
              />
            </div>

            {/* Comissão padrão */}
            {formData.roleId && roles.find(r => r.id === formData.roleId)?.name && 
             ['Administrador', 'Gestor Comercial', 'Corretor'].includes(roles.find(r => r.id === formData.roleId)!.name) && (
              <div className="space-y-2">
                <Label htmlFor="defaultCommission">Comissão Padrão (%)</Label>
                <Input
                  id="defaultCommission"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.defaultCommissionPercentage}
                  onChange={(e) => setFormData({ ...formData, defaultCommissionPercentage: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                />
                <p className="text-xs text-muted-foreground">
                  Porcentagem padrão de comissão em novos contratos
                </p>
              </div>
            )}

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={updateUser.isPending}>
            {updateUser.isPending ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
