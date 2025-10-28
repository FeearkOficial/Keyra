import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { toast } from "sonner";

export interface EmployeeBenefit {
  id: string;
  user_id: string;
  company_id: string;
  benefit_type: string;
  amount_cents: number;
  description?: string;
  payment_date: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export function useEmployeeBenefits(userId: string, startDate: string, endDate: string) {
  const { data: company } = useCompany();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["employee-benefits", userId, startDate, endDate],
    queryFn: async () => {
      if (!company?.id) return [];

      const { data, error } = await (supabase as any)
        .from("employee_benefits")
        .select("*")
        .eq("user_id", userId)
        .eq("company_id", company.id)
        .gte("payment_date", startDate)
        .lte("payment_date", endDate)
        .order("payment_date", { ascending: false });

      if (error) throw error;
      return (data || []) as EmployeeBenefit[];
    },
    enabled: !!userId && !!company?.id,
  });

  const createBenefit = useMutation({
    mutationFn: async (benefit: {
      user_id: string;
      benefit_type: string;
      amount_cents: number;
      description?: string;
      payment_date: string;
      status?: string;
    }) => {
      if (!company?.id) throw new Error("Company not found");

      const { data, error } = await (supabase as any)
        .from("employee_benefits")
        .insert({
          ...benefit,
          company_id: company.id,
          status: benefit.status || "pending",
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employee-benefits"] });
      queryClient.invalidateQueries({ queryKey: ["team-payroll"] });
      queryClient.invalidateQueries({ queryKey: ["payroll-calculation"] });
      toast.success("Benefício adicionado com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao adicionar benefício");
    },
  });

  const updateBenefit = useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: {
      id: string;
      benefit_type?: string;
      amount_cents?: number;
      description?: string;
      payment_date?: string;
      status?: string;
    }) => {
      const { data, error } = await (supabase as any)
        .from("employee_benefits")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employee-benefits"] });
      queryClient.invalidateQueries({ queryKey: ["team-payroll"] });
      queryClient.invalidateQueries({ queryKey: ["payroll-calculation"] });
      toast.success("Benefício atualizado com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao atualizar benefício");
    },
  });

  const deleteBenefit = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any)
        .from("employee_benefits")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employee-benefits"] });
      queryClient.invalidateQueries({ queryKey: ["team-payroll"] });
      queryClient.invalidateQueries({ queryKey: ["payroll-calculation"] });
      toast.success("Benefício removido com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao remover benefício");
    },
  });

  return {
    ...query,
    createBenefit,
    updateBenefit,
    deleteBenefit,
  };
}
