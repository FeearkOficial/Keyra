import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { toast } from "sonner";

export interface TeamMember {
  user_id: string;
  full_name: string;
  email: string;
  role: string;
  role_id?: string;
  avatar_url?: string;
  created_at: string;
  is_active: boolean;
  admission_date?: string;
  dismissal_date?: string;
  fixed_salary_cents?: number;
}

export function useTeamMembers() {
  const { data: company } = useCompany();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["team-members", company?.id],
    queryFn: async () => {
      if (!company?.id) return [];

      const { data, error } = await (supabase as any)
        .rpc("get_team_members", { _company_id: company.id });

      if (error) throw error;
      return (data || []) as TeamMember[];
    },
    enabled: !!company?.id,
    staleTime: 1000 * 60 * 5,
  });

  const createUser = useMutation({
    mutationFn: async (data: {
      email: string;
      password: string;
      fullName: string;
      roleId: string;
      admissionDate?: string;
      dismissalDate?: string;
    }) => {
      const { data: result, error } = await supabase.functions.invoke(
        "create-user",
        { body: data }
      );

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
      toast.success("Usuário criado com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao criar usuário");
    },
  });

  const updateUser = useMutation({
    mutationFn: async (data: {
      userId: string;
      fullName?: string;
      password?: string;
      roleId?: string;
      admissionDate?: string;
      dismissalDate?: string;
      fixedSalaryCents?: number;
    }) => {
      const { data: result, error } = await supabase.functions.invoke(
        "update-user",
        { body: data }
      );

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
      queryClient.invalidateQueries({ queryKey: ["team-payroll"] });
      queryClient.invalidateQueries({ queryKey: ["payroll-calculation"] });
      toast.success("Usuário atualizado com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao atualizar usuário");
    },
  });

  const removeUser = useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase
        .from("profiles")
        .delete()
        .eq("user_id", userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
      toast.success("Usuário removido com sucesso");
    },
    onError: () => {
      toast.error("Erro ao remover usuário");
    },
  });

  const toggleUserStatus = useMutation({
    mutationFn: async ({ userId, isActive }: { userId: string; isActive: boolean }) => {
      const { data, error } = await (supabase as any)
        .rpc("toggle_user_status", { 
          _user_id: userId, 
          _is_active: isActive 
        });

      if (error) throw error;
      if (!data.success) throw new Error(data.error);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
      toast.success(variables.isActive ? "Usuário reativado com sucesso!" : "Usuário inativado com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao alterar status do usuário");
    },
  });

  return {
    ...query,
    createUser,
    updateUser,
    removeUser,
    toggleUserStatus,
  };
}
