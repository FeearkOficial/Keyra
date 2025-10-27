import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { toast } from "sonner";

interface SubscriptionData {
  plan_id: string;
  status: string;
  started_at: string;
  expires_at: string;
}

export function useSubscription() {
  const { data: company } = useCompany();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["subscription", company?.id],
    retry: 0,
    staleTime: 1000 * 60 * 5,
    queryFn: async () => {
      if (!company?.id) throw new Error("Company not found");

      const { data, error } = await supabase
        .from("subscriptions")
        .select(`
          *,
          plans (*)
        `)
        .eq("company_id", company.id)
        .eq("status", "active")
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data;
    },
    enabled: !!company?.id,
  });

  const createOrUpdateSubscription = useMutation({
    mutationFn: async ({ planId, interval }: { planId: string; interval: string }) => {
      if (!company?.id) throw new Error("Company not found");

      const startedAt = new Date();
      const expiresAt = new Date();
      
      if (interval === "monthly") {
        expiresAt.setMonth(expiresAt.getMonth() + 1);
      } else if (interval === "yearly") {
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);
      }

      // Check if subscription exists
      const { data: existingSubscription } = await supabase
        .from("subscriptions")
        .select("id")
        .eq("company_id", company.id)
        .single();

      if (existingSubscription) {
        // Update existing subscription
        const { data, error } = await supabase
          .from("subscriptions")
          .update({
            plan_id: planId,
            status: "active",
            started_at: startedAt.toISOString(),
            expires_at: expiresAt.toISOString(),
          })
          .eq("id", existingSubscription.id)
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        // Create new subscription
        const { data, error } = await supabase
          .from("subscriptions")
          .insert({
            company_id: company.id,
            plan_id: planId,
            status: "active",
            started_at: startedAt.toISOString(),
            expires_at: expiresAt.toISOString(),
          })
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    },
    onSuccess: async (_, variables) => {
      // Update company plan_id
      await supabase
        .from("companies")
        .update({ plan_id: variables.planId })
        .eq("id", company?.id);

      queryClient.invalidateQueries({ queryKey: ["subscription", company?.id] });
      queryClient.invalidateQueries({ queryKey: ["company"] });
      toast.success("Plano atualizado com sucesso!");
    },
    onError: (error) => {
      console.error("Error updating subscription:", error);
      toast.error("Erro ao atualizar plano");
    },
  });

  return {
    ...query,
    createOrUpdateSubscription,
  };
}
