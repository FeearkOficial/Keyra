import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[ACCEPT-INVITATION] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");
    const { token, password, fullName } = await req.json();
    logStep("Request data received");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // 1. Buscar convite
    const { data: invitation, error: inviteError } = await supabaseClient
      .from("user_invitations")
      .select("*")
      .eq("token", token)
      .eq("status", "pending")
      .single();

    if (inviteError || !invitation) {
      throw new Error("Convite inválido ou expirado");
    }
    logStep("Invitation found", { invitationId: invitation.id });

    // 2. Verificar expiração
    if (new Date(invitation.expires_at) < new Date()) {
      await supabaseClient
        .from("user_invitations")
        .update({ status: "expired" })
        .eq("id", invitation.id);
      throw new Error("Convite expirado");
    }
    logStep("Invitation is valid");

    // 3. Criar usuário no Auth
    const { data: authData, error: authError } = await supabaseClient.auth.admin.createUser({
      email: invitation.email,
      password,
      email_confirm: true,
    });

    if (authError) throw authError;
    logStep("User created in auth", { userId: authData.user.id });

    // 4. Criar profile
    const { error: profileError } = await supabaseClient
      .from("profiles")
      .insert({
        user_id: authData.user.id,
        full_name: fullName || invitation.full_name,
        company_id: invitation.company_id,
        role: invitation.role,
      });

    if (profileError) throw profileError;
    logStep("Profile created");

    // 5. Criar role
    const { error: roleError } = await supabaseClient
      .from("user_roles")
      .insert({
        user_id: authData.user.id,
        role: "company_user",
      });

    if (roleError) throw roleError;
    logStep("User role assigned");

    // 6. Criar permissões
    if (invitation.permissions) {
      const permissionsArray = Object.entries(invitation.permissions).map(
        ([module, actions]) => ({
          user_id: authData.user.id,
          company_id: invitation.company_id,
          module,
          actions,
        })
      );

      const { error: permError } = await supabaseClient
        .from("user_permissions")
        .insert(permissionsArray);

      if (permError) {
        console.error("Error creating permissions:", permError);
      } else {
        logStep("Permissions created");
      }
    }

    // 7. Marcar convite como aceito
    await supabaseClient
      .from("user_invitations")
      .update({ 
        status: "accepted",
        accepted_at: new Date().toISOString()
      })
      .eq("id", invitation.id);
    logStep("Invitation marked as accepted");

    // 8. Log de auditoria
    await supabaseClient.from("audit_logs").insert({
      user_id: authData.user.id,
      company_id: invitation.company_id,
      action: "accept_invitation",
      entity_type: "profiles",
      entity_id: authData.user.id,
    });

    return new Response(JSON.stringify({ success: true }), {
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
