import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useDefaultCommission(userId: string | null | undefined) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["default-commission", userId],
    queryFn: async () => {
      if (!userId) return null;

      const { data, error } = await supabase
        .from("profiles")
        .select("default_commission_percentage")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) throw error;
      return data?.default_commission_percentage ?? 0;
    },
    enabled: !!userId,
  });

  const updateMutation = useMutation({
    mutationFn: async ({ userId, percentage }: { userId: string; percentage: number }) => {
      const { data, error } = await supabase
        .from("profiles")
        .update({ default_commission_percentage: percentage })
        .eq("user_id", userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["default-commission"] });
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
      toast.success("Porcentagem de comissão atualizada com sucesso!");
    },
    onError: (error: any) => {
      console.error("Error updating commission:", error);
      toast.error("Erro ao atualizar porcentagem de comissão");
    },
  });

  return {
    percentage: query.data,
    isLoading: query.isLoading,
    updatePercentage: (userId: string, percentage: number) =>
      updateMutation.mutateAsync({ userId, percentage }),
  };
}
