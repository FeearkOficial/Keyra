import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTeamMembers } from "@/hooks/useTeamMembers";
import { TEAM_PROFILES } from "@/lib/team-profiles";
import { z } from "zod";

const createUserSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(8, "Senha deve ter no mínimo 8 caracteres"),
  fullName: z.string().min(2, "Nome muito curto"),
  role: z.string(),
  admissionDate: z.string().optional(),
  dismissalDate: z.string().optional(),
});

export function InviteUserDialog({ open, onOpenChange }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { createUser } = useTeamMembers();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    role: "Corretor",
    admissionDate: "",
    dismissalDate: "",
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    try {
      createUserSchema.parse(formData);
      
      const selectedProfile = TEAM_PROFILES[formData.role as keyof typeof TEAM_PROFILES];
      
      await createUser.mutateAsync({
        ...formData,
        permissions: selectedProfile.permissions,
      });
      
      onOpenChange(false);
      setFormData({ 
        email: "", 
        password: "",
        fullName: "", 
        role: "Corretor",
        admissionDate: "",
        dismissalDate: "",
      });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      } else {
        setError(err.message || "Erro ao criar usuário");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Criar Novo Usuário</DialogTitle>
          <DialogDescription>
            Preencha os dados para criar um novo membro da equipe. O usuário poderá fazer login imediatamente.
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
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              placeholder="joao@exemplo.com"
              required
            />
          </div>
          <div>
            <Label>Senha</Label>
            <Input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              placeholder="Mínimo 8 caracteres"
              required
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
            <Label>Perfil</Label>
            <Select
              value={formData.role}
              onValueChange={(value) =>
                setFormData({ ...formData, role: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TEAM_PROFILES).map(([name, profile]) => (
                  <SelectItem key={name} value={name}>
                    <div className="flex flex-col">
                      <span>{name}</span>
                      <span className="text-xs text-muted-foreground">
                        {profile.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={createUser.isPending}>
            {createUser.isPending ? "Criando..." : "Criar Usuário"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
