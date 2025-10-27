import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useEmployeeBenefits } from "@/hooks/useEmployeeBenefits";
import { Trash2, Plus } from "lucide-react";
import { format } from "date-fns";

interface BenefitsDialogProps {
  userId: string;
  userName: string;
  startDate: string;
  endDate: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const BENEFIT_TYPES = {
  meal_voucher: "Vale-Alimentação",
  transport: "Vale-Transporte",
  bonus: "Bônus",
  health_insurance: "Plano de Saúde",
  other: "Outros",
};

export function BenefitsDialog({
  userId,
  userName,
  startDate,
  endDate,
  open,
  onOpenChange,
}: BenefitsDialogProps) {
  const { data: benefits, createBenefit, deleteBenefit } = useEmployeeBenefits(userId, startDate, endDate);
  
  const [formData, setFormData] = useState({
    benefit_type: "meal_voucher",
    amount: 0,
    description: "",
    payment_date: format(new Date(), "yyyy-MM-dd"),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.amount <= 0) {
      return;
    }

    await createBenefit.mutateAsync({
      user_id: userId,
      benefit_type: formData.benefit_type,
      amount_cents: Math.round(formData.amount * 100),
      description: formData.description || undefined,
      payment_date: formData.payment_date,
    });

    setFormData({
      benefit_type: "meal_voucher",
      amount: 0,
      description: "",
      payment_date: format(new Date(), "yyyy-MM-dd"),
    });
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(cents / 100);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gerenciar Benefícios - {userName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Formulário de Novo Benefício */}
          <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-lg bg-muted/50">
            <h3 className="font-semibold">Adicionar Novo Benefício</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo de Benefício</Label>
                <Select
                  value={formData.benefit_type}
                  onValueChange={(value) => setFormData({ ...formData, benefit_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(BENEFIT_TYPES).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Valor (R$)</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={formData.amount || ""}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Data de Pagamento</Label>
                <Input
                  type="date"
                  value={formData.payment_date}
                  onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2 col-span-2">
                <Label>Descrição (opcional)</Label>
                <Textarea
                  placeholder="Detalhes adicionais..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={createBenefit.isPending}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Benefício
            </Button>
          </form>

          {/* Lista de Benefícios Existentes */}
          <div className="space-y-3">
            <h3 className="font-semibold">Benefícios Cadastrados</h3>
            
            {!benefits || benefits.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Nenhum benefício cadastrado neste período
              </p>
            ) : (
              <div className="space-y-2">
                {benefits.map((benefit) => (
                  <div
                    key={benefit.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {BENEFIT_TYPES[benefit.benefit_type as keyof typeof BENEFIT_TYPES] || benefit.benefit_type}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(benefit.payment_date), "dd/MM/yyyy")}
                        </span>
                      </div>
                      {benefit.description && (
                        <p className="text-sm text-muted-foreground mt-1">{benefit.description}</p>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">{formatCurrency(benefit.amount_cents)}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteBenefit.mutate(benefit.id)}
                        disabled={deleteBenefit.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
