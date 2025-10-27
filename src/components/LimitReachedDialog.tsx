import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useNavigate } from "react-router-dom";

export function LimitReachedDialog({
  open,
  onOpenChange,
  limitType,
  currentLimit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  limitType: "users" | "properties";
  currentLimit: number;
}) {
  const navigate = useNavigate();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Limite Atingido</AlertDialogTitle>
          <AlertDialogDescription>
            Você atingiu o limite de {currentLimit}{" "}
            {limitType === "properties" ? "imóveis" : "usuários"} do seu plano
            atual. Faça upgrade para desbloquear mais recursos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={() => navigate("/plans")}>
            Ver Planos
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
