import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Building2, User, CreditCard, Settings2, HelpCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useCompany } from "@/hooks/useCompany";
import { useProfile } from "@/hooks/useProfile";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/contexts/AuthContext";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";

// Schema de validação para empresa
const companySchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  cnpj: z.string().optional(),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip_code: z.string().optional(),
  tax_rate_percentage: z.number().min(0).max(100).optional(),
});

// Schema de validação para perfil
const profileSchema = z.object({
  full_name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  phone: z.string().optional(),
  role: z.string().optional(),
});

// Schema de validação para senha
const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Senha atual é obrigatória"),
  newPassword: z.string().min(8, "Nova senha deve ter pelo menos 8 caracteres"),
  confirmPassword: z.string().min(1, "Confirmação é obrigatória"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "As senhas não coincidem",
  path: ["confirmPassword"],
});

type CompanyFormData = z.infer<typeof companySchema>;
type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function Settings() {
  const navigate = useNavigate();
  const { data: company, updateCompany } = useCompany();
  const { data: profile, updateProfile } = useProfile();
  const { data: subscription } = useSubscription();
  const { user } = useAuth();

  // Formulário da empresa
  const companyForm = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: "",
      cnpj: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zip_code: "",
      tax_rate_percentage: 0,
    },
  });

  // Formulário do perfil
  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: "",
      phone: "",
      role: "",
    },
  });

  // Formulário de senha
  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Carregar dados da empresa
  useEffect(() => {
    if (company) {
      companyForm.reset({
        name: company.name || "",
        cnpj: company.cnpj || "",
        email: company.email || "",
        phone: company.phone || "",
        address: company.address || "",
        city: company.city || "",
        state: company.state || "",
        zip_code: company.zip_code || "",
        tax_rate_percentage: company.tax_rate_percentage || 0,
      });
    }
  }, [company, companyForm]);

  // Carregar dados do perfil
  useEffect(() => {
    if (profile) {
      profileForm.reset({
        full_name: profile.full_name || "",
        phone: profile.phone || "",
        role: profile.role || "",
      });
    }
  }, [profile, profileForm]);

  // Handler para salvar empresa
  const onSubmitCompany = async (data: CompanyFormData) => {
    try {
      await updateCompany.mutateAsync(data);
    } catch (error) {
      console.error("Error updating company:", error);
    }
  };

  // Handler para salvar perfil
  const onSubmitProfile = async (data: ProfileFormData) => {
    try {
      await updateProfile.mutateAsync(data);
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  // Handler para alterar senha
  const onSubmitPassword = async (data: PasswordFormData) => {
    try {
      // Primeiro, validar a senha atual
      if (!user?.email) {
        toast.error("Email do usuário não encontrado");
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: data.currentPassword,
      });

      if (signInError) {
        toast.error("Senha atual incorreta");
        return;
      }

      // Se a senha atual estiver correta, atualizar para a nova senha
      const { error: updateError } = await supabase.auth.updateUser({
        password: data.newPassword,
      });

      if (updateError) {
        toast.error("Erro ao atualizar senha");
        return;
      }

      toast.success("Senha alterada com sucesso!");
      passwordForm.reset();
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error("Erro ao alterar senha");
    }
  };


  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(cents / 100);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const formatExpirationDate = (subscription: any) => {
    const expirationDate = subscription.trial_ends_at || subscription.expires_at;
    if (!expirationDate) return "Indeterminado";

    const expDate = new Date(expirationDate);
    const now = new Date();
    const diffTime = expDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Para trials
    if (subscription.trial_ends_at) {
      if (diffDays < 0) return "Período de teste expirado";
      if (diffDays === 0) return "Teste expira hoje";
      if (diffDays === 1) return "Teste expira amanhã";
      if (diffDays <= 7) return `Teste expira em ${diffDays} dias`;
      return `Teste gratuito até ${formatDate(expirationDate)}`;
    }

    // Para planos pagos
    if (diffDays < 0) return "Plano expirado";
    if (diffDays === 0) return "Renova hoje";
    if (diffDays === 1) return "Renova amanhã";
    if (diffDays <= 30) return `Renova em ${diffDays} dias`;
    return `Válido até ${formatDate(expirationDate)}`;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Configurações</h1>
          <p className="text-muted-foreground">Gerencie suas preferências e configurações</p>
        </div>

        <Tabs defaultValue="company" className="space-y-4">
          <TabsList>
            <TabsTrigger value="company">
              <Building2 className="mr-2 h-4 w-4" />
              Empresa
            </TabsTrigger>
            <TabsTrigger value="profile">
              <User className="mr-2 h-4 w-4" />
              Perfil
            </TabsTrigger>
            <TabsTrigger value="plan">
              <CreditCard className="mr-2 h-4 w-4" />
              Plano
            </TabsTrigger>
            <TabsTrigger value="preferences">
              <Settings2 className="mr-2 h-4 w-4" />
              Preferências
            </TabsTrigger>
          </TabsList>

          <TabsContent value="company" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Informações da Empresa</CardTitle>
                <CardDescription>Atualize os dados da sua empresa</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={companyForm.handleSubmit(onSubmitCompany)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome da Empresa *</Label>
                      <Input
                        id="name"
                        {...companyForm.register("name")}
                        placeholder="Digite o nome da empresa"
                      />
                      {companyForm.formState.errors.name && (
                        <p className="text-sm text-destructive">{companyForm.formState.errors.name.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cnpj">CNPJ</Label>
                      <Input
                        id="cnpj"
                        {...companyForm.register("cnpj")}
                        placeholder="00.000.000/0000-00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">E-mail Corporativo</Label>
                      <Input
                        id="email"
                        type="email"
                        {...companyForm.register("email")}
                        placeholder="contato@empresa.com"
                      />
                      {companyForm.formState.errors.email && (
                        <p className="text-sm text-destructive">{companyForm.formState.errors.email.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefone</Label>
                      <Input
                        id="phone"
                        {...companyForm.register("phone")}
                        placeholder="(11) 99999-9999"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="address">Endereço</Label>
                      <Input
                        id="address"
                        {...companyForm.register("address")}
                        placeholder="Rua, número, complemento"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">Cidade</Label>
                      <Input
                        id="city"
                        {...companyForm.register("city")}
                        placeholder="São Paulo"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">Estado</Label>
                      <Input
                        id="state"
                        {...companyForm.register("state")}
                        placeholder="SP"
                        maxLength={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="zip_code">CEP</Label>
                      <Input
                        id="zip_code"
                        {...companyForm.register("zip_code")}
                        placeholder="00000-000"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tax_rate_percentage" className="flex items-center gap-2">
                        Alíquota Média de Impostos (%)
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p>Consulte seu contador. Informe a alíquota total de impostos que sua empresa paga sobre o faturamento (ex: 11.33).</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </Label>
                      <Input
                        id="tax_rate_percentage"
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        placeholder="Ex: 11.33"
                        {...companyForm.register("tax_rate_percentage", { valueAsNumber: true })}
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={updateCompany.isPending}>
                    {updateCompany.isPending ? "Salvando..." : "Salvar Alterações"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Perfil do Usuário</CardTitle>
                <CardDescription>Gerencie suas informações pessoais</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={profileForm.handleSubmit(onSubmitProfile)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      type="email"
                      value={user?.email || ""}
                      disabled
                    />
                    <p className="text-sm text-muted-foreground">O email não pode ser alterado</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Nome Completo *</Label>
                    <Input
                      id="full_name"
                      {...profileForm.register("full_name")}
                      placeholder="Seu nome completo"
                    />
                    {profileForm.formState.errors.full_name && (
                      <p className="text-sm text-destructive">{profileForm.formState.errors.full_name.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profile_phone">Telefone</Label>
                    <Input
                      id="profile_phone"
                      {...profileForm.register("phone")}
                      placeholder="(11) 99999-9999"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Função</Label>
                    <Input
                      id="role"
                      {...profileForm.register("role")}
                      placeholder="Corretor, Gerente, etc."
                    />
                  </div>
                  <Button type="submit" disabled={updateProfile.isPending}>
                    {updateProfile.isPending ? "Atualizando..." : "Atualizar Perfil"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Alterar Senha</CardTitle>
                <CardDescription>Mantenha sua conta segura</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={passwordForm.handleSubmit(onSubmitPassword)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Senha Atual *</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      {...passwordForm.register("currentPassword")}
                      placeholder="Digite sua senha atual"
                    />
                    {passwordForm.formState.errors.currentPassword && (
                      <p className="text-sm text-destructive">{passwordForm.formState.errors.currentPassword.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">Nova Senha *</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      {...passwordForm.register("newPassword")}
                      placeholder="Digite a nova senha (mínimo 8 caracteres)"
                    />
                    {passwordForm.formState.errors.newPassword && (
                      <p className="text-sm text-destructive">{passwordForm.formState.errors.newPassword.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar Nova Senha *</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      {...passwordForm.register("confirmPassword")}
                      placeholder="Confirme a nova senha"
                    />
                    {passwordForm.formState.errors.confirmPassword && (
                      <p className="text-sm text-destructive">{passwordForm.formState.errors.confirmPassword.message}</p>
                    )}
                  </div>
                  <Button type="submit">
                    Alterar Senha
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="plan" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Plano Atual</CardTitle>
                <CardDescription>Informações sobre sua assinatura</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {subscription ? (
                  <>
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-semibold text-lg">{subscription.plans?.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Até {subscription.plans?.max_properties === 999999 ? "imóveis ilimitados" : `${subscription.plans?.max_properties} imóveis`} e {subscription.plans?.max_users} usuários
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatExpirationDate(subscription)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">{formatPrice(subscription.plans?.price_cents || 0)}</p>
                        <p className="text-sm text-muted-foreground">
                          por {subscription.plans?.interval === "month" ? "mês" : "ano"}
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => navigate("/plans")}
                    >
                      Ver Outros Planos
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="text-center p-8 border rounded-lg">
                      <p className="text-muted-foreground mb-4">Você ainda não tem um plano ativo</p>
                      <Button onClick={() => navigate("/plans")}>
                        Escolher um Plano
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preferences" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Aparência</CardTitle>
                <CardDescription>Personalize a aparência do sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <ThemeToggle />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notificações</CardTitle>
                <CardDescription>Gerencie como você recebe notificações</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Notificações por E-mail</Label>
                      <p className="text-sm text-muted-foreground">
                        Receba atualizações importantes por e-mail
                      </p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Notificações Push</Label>
                      <p className="text-sm text-muted-foreground">
                        Receba notificações instantâneas no navegador
                      </p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Localização</CardTitle>
                <CardDescription>Configure preferências regionais</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="language">Idioma</Label>
                  <Input
                    id="language"
                    value="Português (Brasil)"
                    disabled
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Moeda</Label>
                  <Input
                    id="currency"
                    value="Real (BRL)"
                    disabled
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Fuso Horário</Label>
                  <Input
                    id="timezone"
                    value="America/Sao_Paulo"
                    disabled
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  Essas configurações estarão disponíveis em breve.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
