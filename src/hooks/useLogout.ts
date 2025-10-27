import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useLogout() {
  const navigate = useNavigate();

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        toast.error("Erro ao fazer logout");
        console.error("Logout error:", error);
        return;
      }

      toast.success("Logout realizado com sucesso");
      navigate("/auth");
    } catch (error) {
      console.error("Unexpected logout error:", error);
      toast.error("Erro inesperado ao fazer logout");
    }
  };

  return { logout };
}
