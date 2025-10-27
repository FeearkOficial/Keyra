import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UpdateUserRequest {
  userId: string;
  fullName?: string;
  password?: string;
  role?: string;
  permissions?: Record<string, string[]>;
  admissionDate?: string;
  dismissalDate?: string;
}

const logStep = (step: string, details?: any) => {
  console.log(`[UPDATE-USER] ${step}`, details || '');
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep('Starting update-user function');

    const {
      userId,
      fullName,
      password,
      role,
      permissions,
      admissionDate,
      dismissalDate
    }: UpdateUserRequest = await req.json();

    logStep('Request data', { userId, fullName, role });

    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'ID do usuário é obrigatório' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validar senha se fornecida
    if (password && password.length < 8) {
      return new Response(
        JSON.stringify({ error: 'A senha deve ter no mínimo 8 caracteres' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Token de autenticação não fornecido' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user: adminUser }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !adminUser) {
      logStep('Authentication failed', authError);
      return new Response(
        JSON.stringify({ error: 'Autenticação inválida' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    logStep('Admin authenticated', { adminId: adminUser.id });

    // Buscar company_id do admin
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('user_id', adminUser.id)
      .single();

    if (!adminProfile?.company_id) {
      return new Response(
        JSON.stringify({ error: 'Perfil do administrador não encontrado' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const companyId = adminProfile.company_id;

    // Verificar se admin tem permissão
    const { data: hasAdminRole } = await supabase
      .rpc('has_role', { _user_id: adminUser.id, _role: 'company_admin' });

    if (!hasAdminRole) {
      return new Response(
        JSON.stringify({ error: 'Sem permissão para atualizar usuários' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verificar se usuário pertence à mesma empresa
    const { data: targetProfile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('user_id', userId)
      .single();

    if (!targetProfile || targetProfile.company_id !== companyId) {
      return new Response(
        JSON.stringify({ error: 'Usuário não encontrado ou não pertence à sua empresa' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Atualizar senha se fornecida
    if (password) {
      logStep('Updating password');
      const { error: passwordError } = await supabase.auth.admin.updateUserById(
        userId,
        { password }
      );

      if (passwordError) {
        logStep('Error updating password', passwordError);
        return new Response(
          JSON.stringify({ error: 'Erro ao atualizar senha' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Atualizar perfil
    const profileUpdates: any = {};
    if (fullName !== undefined) profileUpdates.full_name = fullName;
    if (role !== undefined) profileUpdates.role = role;
    if (admissionDate !== undefined) profileUpdates.admission_date = admissionDate || null;
    if (dismissalDate !== undefined) profileUpdates.dismissal_date = dismissalDate || null;

    if (Object.keys(profileUpdates).length > 0) {
      logStep('Updating profile', profileUpdates);
      const { error: profileError } = await supabase
        .from('profiles')
        .update(profileUpdates)
        .eq('user_id', userId);

      if (profileError) {
        logStep('Error updating profile', profileError);
        return new Response(
          JSON.stringify({ error: 'Erro ao atualizar perfil' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Atualizar role se mudou para/de Administrador
    if (role !== undefined) {
      if (role === 'Administrador') {
        // Adicionar role company_admin se não existir
        await supabase
          .from('user_roles')
          .upsert({
            user_id: userId,
            role: 'company_admin'
          }, { onConflict: 'user_id,role' });
      } else {
        // Remover role company_admin se não for mais Administrador
        await supabase
          .from('user_roles')
          .delete()
          .eq('user_id', userId)
          .eq('role', 'company_admin');
      }
    }

    // Atualizar permissões se fornecidas
    if (permissions) {
      logStep('Updating permissions');
      
      // Deletar permissões existentes
      await supabase
        .from('user_permissions')
        .delete()
        .eq('user_id', userId);

      // Inserir novas permissões
      const permissionInserts = Object.entries(permissions).map(([module, perms]) => ({
        user_id: userId,
        module,
        permissions: perms,
      }));

      const { error: permError } = await supabase
        .from('user_permissions')
        .insert(permissionInserts);

      if (permError) {
        logStep('Error updating permissions', permError);
      }
    }

    // Log de auditoria
    await supabase
      .from('audit_logs')
      .insert({
        user_id: adminUser.id,
        company_id: companyId,
        action: 'user_updated',
        entity_type: 'user',
        entity_id: userId,
        metadata: {
          updated_by: adminUser.id,
          changes: { fullName, role, admissionDate, dismissalDate, password_changed: !!password },
        },
      });

    logStep('User update completed successfully');

    return new Response(
      JSON.stringify({ message: 'Usuário atualizado com sucesso' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    logStep('Unexpected error', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Erro interno do servidor' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
