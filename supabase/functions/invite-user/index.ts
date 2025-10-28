import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[INVITE-USER] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");
    
    // Validate input
    const inviteSchema = z.object({
      email: z.string().email().max(255),
      role: z.string().min(1).max(100),
      fullName: z.string().min(1).max(100),
      permissions: z.record(z.array(z.string())).optional(),
    });

    const requestBody = await req.json();
    const validationResult = inviteSchema.safeParse(requestBody);
    
    if (!validationResult.success) {
      logStep("Validation failed", validationResult.error.issues);
      return new Response(
        JSON.stringify({ 
          error: 'Dados inválidos', 
          details: validationResult.error.issues 
        }), 
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { email, role, permissions, fullName } = validationResult.data;
    logStep("Request data", { email, role, fullName });

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // 1. Autenticar admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Não autenticado");
    
    const token = authHeader.replace("Bearer ", "");
    const { data: userData } = await supabaseClient.auth.getUser(token);
    const user = userData.user;
    if (!user) throw new Error("Não autenticado");
    logStep("User authenticated", { userId: user.id });

    // 2. Buscar company do admin
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("company_id")
      .eq("user_id", user.id)
      .single();

    if (!profile?.company_id) throw new Error("Empresa não encontrada");
    logStep("Company found", { companyId: profile.company_id });

    // 3. Verificar se é admin
    const { data: hasAdminRole } = await supabaseClient
      .rpc("has_role", { _user_id: user.id, _role: "company_admin" });

    if (!hasAdminRole) throw new Error("Sem permissão");
    logStep("Admin role confirmed");

    // 4. Verificar limite de usuários
    const { data: canAddUser } = await supabaseClient
      .rpc("check_user_limit", { _company_id: profile.company_id });

    if (!canAddUser) {
      throw new Error("Limite de usuários atingido para seu plano");
    }
    logStep("User limit check passed");

    // 5. Verificar se usuário já existe
    const { data: existingUsers } = await supabaseClient.auth.admin.listUsers();
    const userExists = existingUsers?.users?.some(u => u.email === email);

    if (userExists) {
      const { data: existingProfile } = await supabaseClient
        .from("profiles")
        .select("user_id")
        .eq("company_id", profile.company_id)
        .maybeSingle();

      if (existingProfile) {
        throw new Error("Usuário já faz parte da empresa");
      }
    }
    logStep("User doesn't exist in company");

    // 6. Verificar convite pendente
    const { data: pendingInvite } = await supabaseClient
      .from("user_invitations")
      .select("id")
      .eq("email", email)
      .eq("company_id", profile.company_id)
      .eq("status", "pending")
      .maybeSingle();

    if (pendingInvite) {
      throw new Error("Já existe um convite pendente para este e-mail");
    }
    logStep("No pending invite found");

    // 7. Criar convite
    const token_invite = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 dias

    const { data: invitation, error: inviteError } = await supabaseClient
      .from("user_invitations")
      .insert({
        email,
        full_name: fullName,
        company_id: profile.company_id,
        invited_by: user.id,
        role,
        permissions,
        token: token_invite,
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (inviteError) throw inviteError;
    logStep("Invitation created", { invitationId: invitation.id });

    // 8. Buscar nome da empresa
    const { data: company } = await supabaseClient
      .from("companies")
      .select("name")
      .eq("id", profile.company_id)
      .single();

    // 9. Enviar e-mail via Resend
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const inviteUrl = `${req.headers.get("origin")}/accept-invitation?token=${token_invite}`;

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: "Sistema Imobiliário <onboarding@resend.dev>",
        to: [email],
        subject: `Convite para ${company?.name || "a equipe"}`,
        html: `
          <h1>Você foi convidado!</h1>
          <p>Olá${fullName ? ` ${fullName}` : ''},</p>
          <p>${user.email} convidou você para fazer parte da equipe de <strong>${company?.name}</strong>.</p>
          <p><a href="${inviteUrl}" style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Aceitar Convite</a></p>
          <p>Este convite expira em 7 dias.</p>
          <p style="color: #666; font-size: 14px;">Se você não esperava este convite, pode ignorar este e-mail.</p>
        `,
      }),
    });

    if (!emailResponse.ok) {
      console.error("Error sending email:", await emailResponse.text());
    } else {
      logStep("Email sent");
    }

    // 10. Log de auditoria
    await supabaseClient.from("audit_logs").insert({
      user_id: user.id,
      company_id: profile.company_id,
      action: "invite_user",
      entity_type: "user_invitations",
      entity_id: invitation.id,
      new_data: { email, role },
    });

    return new Response(JSON.stringify({ success: true, invitation }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
