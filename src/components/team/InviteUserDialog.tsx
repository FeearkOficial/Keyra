import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTeamMembers } from "@/hooks/useTeamMembers";
import { TEAM_PROFILES } from "@/lib/team-profiles";
import { z } from "zod";

const inviteSchema = z.object({
  email: z.string().email("E-mail inválido"),
  fullName: z.string().min(2, "Nome muito curto"),
  role: z.string(),
});

export function InviteUserDialog({ open, onOpenChange }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { inviteUser } = useTeamMembers();
  const [formData, setFormData] = useState({
    email: "",
    fullName: "",
    role: "Corretor",
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    try {
      inviteSchema.parse(formData);
      
      const selectedProfile = TEAM_PROFILES[formData.role as keyof typeof TEAM_PROFILES];
      
      await inviteUser.mutateAsync({
        ...formData,
        permissions: selectedProfile.permissions,
      });
      
      onOpenChange(false);
      setFormData({ email: "", fullName: "", role: "Corretor" });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      } else {
        setError(err.message || "Erro ao enviar convite");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Convidar Membro da Equipe</DialogTitle>
          <DialogDescription>
            O novo membro receberá um e-mail com instruções para criar sua conta.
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

          <Button type="submit" className="w-full" disabled={inviteUser.isPending}>
            {inviteUser.isPending ? "Enviando..." : "Enviar Convite"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
