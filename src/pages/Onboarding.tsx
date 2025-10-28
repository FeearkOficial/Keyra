import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

const onboardingSchema = z.object({
  companyName: z.string().trim().min(2, "Nome deve ter pelo menos 2 caracteres").max(100),
  fullName: z.string().trim().min(2, "Nome deve ter pelo menos 2 caracteres").max(100),
});

export default function Onboarding() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    companyName: "",
    fullName: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setIsLoading(true);
      
      const validated = onboardingSchema.parse(formData);

      // Find or create company
      let company = null;
      
      // First, try to find existing company
      const { data: existingCompany } = await supabase
        .from("companies")
        .select("*")
        .eq("owner_user_id", user.id)
        .maybeSingle();

      if (existingCompany) {
        // Company exists, update name if provided
        const { data: updatedCompany, error: updateError } = await supabase
          .from("companies")
          .update({ name: validated.companyName })
          .eq("id", existingCompany.id)
          .select()
          .single();
        
        if (updateError) throw updateError;
        company = updatedCompany;
      } else {
        // Create new company
        const { data: newCompany, error: createError } = await supabase
          .from("companies")
          .insert({
            owner_user_id: user.id,
            name: validated.companyName,
          })
          .select()
          .single();
        
        if (createError) throw createError;
        company = newCompany;
      }

      if (!company) throw new Error("Falha ao criar empresa");

      // Create or update profile
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          user_id: user.id,
          full_name: validated.fullName,
          company_id: company.id,
        }, {
          onConflict: 'user_id',
          ignoreDuplicates: false
        });

      if (profileError) throw profileError;

      // Setup admin role with full permissions
      const { error: roleSetupError } = await supabase
        .rpc('setup_admin_role_for_company', {
          _company_id: company.id,
          _user_id: user.id
        });

      if (roleSetupError) {
        console.error("Erro ao configurar papel:", roleSetupError);
        // Don't block onboarding for this
      }

      // Assign company_admin role (check if exists first)
      const { data: existingRole } = await supabase
        .from("user_roles")
        .select("*")
        .eq("user_id", user.id)
        .eq("role", "company_admin")
        .maybeSingle();

      if (!existingRole) {
        const { error: roleError } = await supabase
          .from("user_roles")
          .insert({
            user_id: user.id,
            role: "company_admin",
          });

        if (roleError) throw roleError;
      }

      // Create Demo subscription automatically
      const { data: demoPlan } = await supabase
        .from("plans")
        .select("id")
        .eq("name", "Demo")
        .single();

      if (demoPlan) {
        const trialEndsAt = new Date();
        trialEndsAt.setDate(trialEndsAt.getDate() + 2); // +2 days

        const { error: subscriptionError } = await supabase
          .from("subscriptions")
          .insert({
            company_id: company.id,
            plan_id: demoPlan.id,
            status: "active",
            started_at: new Date().toISOString(),
            expires_at: null,
            trial_ends_at: trialEndsAt.toISOString(),
          });

        if (subscriptionError) throw subscriptionError;

        // Update plan_id in company
        await supabase
          .from("companies")
          .update({ plan_id: demoPlan.id })
          .eq("id", company.id);

        // Log audit
        await supabase.from("audit_logs").insert({
          user_id: user.id,
          company_id: company.id,
          action: "trial_started",
          entity_type: "subscription",
          new_data: { plan: "Demo", trial_ends_at: trialEndsAt.toISOString() },
        });
      }

      // Invalidate company cache to force CompanyGate to refetch
      queryClient.invalidateQueries({ queryKey: ["company", user.id] });

      toast.success("Bem-vindo! Você tem 2 dias de acesso gratuito para testar todas as funcionalidades.");
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Onboarding error:", error);
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error(error.message || "Erro ao configurar conta");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Building2 className="h-12 w-12 text-primary mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">Bem-vindo!</h1>
          <p className="text-muted-foreground">
            Vamos configurar sua conta em alguns passos
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Configure sua Imobiliária</CardTitle>
            <CardDescription>
              Essas informações nos ajudarão a personalizar sua experiência
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Seu Nome Completo</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="João Silva"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyName">Nome da Imobiliária</Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="Minha Imobiliária"
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full gradient-primary shadow-primary"
                disabled={isLoading}
              >
                {isLoading ? "Configurando..." : "Começar"}
              </Button>
            </CardContent>
          </form>
        </Card>
      </div>
    </div>
  );
}
