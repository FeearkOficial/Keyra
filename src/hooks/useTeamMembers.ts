import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCompany } from "./useCompany";
import { toast } from "sonner";

export interface TeamMember {
  user_id: string;
  full_name: string;
  email: string;
  role: string;
  avatar_url?: string;
  created_at: string;
}

export function useTeamMembers() {
  const { data: company } = useCompany();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["team-members", company?.id],
    queryFn: async () => {
      if (!company?.id) return [];

      // @ts-ignore - Nova função RPC
      const { data, error } = await supabase
        .rpc("get_team_members", { _company_id: company.id }) as any;

      if (error) throw error;
      return (data || []) as TeamMember[];
    },
    enabled: !!company?.id,
    staleTime: 1000 * 60 * 5,
  });

  const inviteUser = useMutation({
    mutationFn: async (data: {
      email: string;
      fullName: string;
      role: string;
      permissions: any;
    }) => {
      const { data: result, error } = await supabase.functions.invoke(
        "invite-user",
        { body: data }
      );

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
      queryClient.invalidateQueries({ queryKey: ["invitations"] });
      toast.success("Convite enviado com sucesso!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Erro ao enviar convite");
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

  return {
    ...query,
    inviteUser,
    removeUser,
  };
}
