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

      // Create or get company
      let { data: company, error: companyError } = await supabase
        .from("companies")
        .upsert({
          owner_user_id: user.id,
          name: validated.companyName,
        }, {
          onConflict: 'owner_user_id',
          ignoreDuplicates: false
        })
        .select()
        .single();

      // If RLS prevented the select, fetch by owner_user_id directly
      if (!company && !companyError) {
        const { data: existingCompany, error: fetchError } = await supabase
          .from("companies")
          .select("*")
          .eq("owner_user_id", user.id)
          .single();
        
        if (fetchError) throw fetchError;
        company = existingCompany;
      }

      if (companyError) throw companyError;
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

      // Assign company_admin role (ignore if already exists)
      const { error: roleError } = await supabase
        .from("user_roles")
        .upsert({
          user_id: user.id,
          role: "company_admin",
        }, {
          onConflict: 'user_id,role',
          ignoreDuplicates: true
        });

      // Only throw if it's not a duplicate error
      if (roleError && !roleError.message.includes("duplicate")) {
        throw roleError;
      }

      // Invalidate company cache to force CompanyGate to refetch
      queryClient.invalidateQueries({ queryKey: ["company", user.id] });

      toast.success("Conta configurada com sucesso!");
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
