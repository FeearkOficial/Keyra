import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function AcceptInvitation() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");
  const [invitation, setInvitation] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (token) {
      loadInvitation();
    } else {
      setIsLoading(false);
    }
  }, [token]);

  const loadInvitation = async () => {
    try {
      // @ts-ignore - Nova tabela
      const { data, error } = await supabase
        .from("user_invitations")
        .select("*, companies(name)")
        .eq("token", token)
        .eq("status", "pending")
        .single() as any;

      if (error) throw error;
      
      // Verificar se expirou
      if (data?.expires_at && new Date(data.expires_at) < new Date()) {
        throw new Error("expired");
      }
      
      setInvitation(data);
      if (data?.full_name) {
        setFormData(prev => ({ ...prev, fullName: data.full_name }));
      }
    } catch (error: any) {
      if (error.message === "expired") {
        toast.error("Este convite expirou");
      } else {
        toast.error("Convite inválido ou já foi utilizado");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.functions.invoke("accept-invitation", {
        body: {
          token,
          password: formData.password,
          fullName: formData.fullName,
        },
      });

      if (error) throw error;

      toast.success("Conta criada com sucesso! Redirecionando...");
      
      setTimeout(() => {
        navigate("/auth");
      }, 2000);
    } catch (error: any) {
      toast.error(error.message || "Erro ao aceitar convite");
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background to-secondary/20">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Convite Inválido</h2>
            <p className="text-muted-foreground mb-4">
              Este convite é inválido, expirou ou já foi utilizado.
            </p>
            <Button onClick={() => navigate("/auth")} variant="outline">
              Ir para Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background to-secondary/20">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-4" />
          <CardTitle>Aceitar Convite</CardTitle>
          <CardDescription>
            Você foi convidado para <strong>{invitation.companies?.name}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nome Completo</Label>
              <Input
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                placeholder="Seu nome completo"
                required
              />
            </div>
            <div>
              <Label>Senha</Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                placeholder="Mínimo 6 caracteres"
                required
                minLength={6}
              />
            </div>
            <div>
              <Label>Confirmar Senha</Label>
              <Input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                placeholder="Digite a senha novamente"
                required
                minLength={6}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Criando conta..." : "Criar Conta e Entrar"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
