import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface CompanyData {
  name: string;
  cnpj?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
}

export function useCompany() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["company", user?.id],
    retry: 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
    queryFn: async () => {
      if (!user) throw new Error("User not authenticated");

      const { data: profile } = await supabase
        .from("profiles")
        .select("company_id")
        .eq("user_id", user.id)
        .maybeSingle();

      // If profile has company, return it
      if (profile?.company_id) {
        const { data, error } = await supabase
          .from("companies")
          .select("*")
          .eq("id", profile.company_id)
          .single();
        if (error) throw error;
        return data;
      }

      // Fallback: if no company_id on profile, try to find a company owned by this user
      const { data: ownedCompany, error: ownedCompanyError } = await supabase
        .from("companies")
        .select("*")
        .eq("owner_user_id", user.id)
        .maybeSingle();

      if (ownedCompanyError) throw ownedCompanyError;

      // If found, persist the link on profile and return it
      if (ownedCompany) {
        await supabase
          .from("profiles")
          .upsert(
            { user_id: user.id, company_id: ownedCompany.id },
            { onConflict: "user_id" }
          );
        return ownedCompany;
      }

      // No company found -> onboarding
      return null;
    },
    enabled: !!user,
  });

  const updateCompany = useMutation({
    mutationFn: async (companyData: Partial<CompanyData>) => {
      const companyId = query.data?.id;
      if (!companyId) throw new Error("Company not found");

      const { data, error } = await supabase
        .from("companies")
        .update(companyData)
        .eq("id", companyId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company", user?.id] });
      toast.success("Empresa atualizada com sucesso!");
    },
    onError: (error) => {
      console.error("Error updating company:", error);
      toast.error("Erro ao atualizar empresa");
    },
  });

  return {
    ...query,
    updateCompany,
  };
}
