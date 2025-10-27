import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTeamMembers } from "@/hooks/useTeamMembers";

interface EditSalaryDialogProps {
  userId: string;
  userName: string;
  currentSalary: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditSalaryDialog({
  userId,
  userName,
  currentSalary,
  open,
  onOpenChange,
}: EditSalaryDialogProps) {
  const { updateUser } = useTeamMembers();
  const [salary, setSalary] = useState(currentSalary / 100);

  useEffect(() => {
    setSalary(currentSalary / 100);
  }, [currentSalary]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    await updateUser.mutateAsync({
      userId,
      fixedSalaryCents: Math.round(salary * 100),
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar Salário Fixo - {userName}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Salário Fixo Mensal (R$)</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="0,00"
              value={salary || ""}
              onChange={(e) => setSalary(parseFloat(e.target.value) || 0)}
              required
            />
            <p className="text-sm text-muted-foreground">
              Valor bruto mensal do salário fixo do colaborador
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" disabled={updateUser.isPending}>
              {updateUser.isPending ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
