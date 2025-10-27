import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  role: string;
  permissions: Record<string, string[]>;
  admissionDate?: string;
  dismissalDate?: string;
}

const logStep = (step: string, details?: any) => {
  console.log(`[CREATE-USER] ${step}`, details || '');
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep('Starting create-user function');

    const {
      email,
      password,
      fullName,
      role,
      permissions,
      admissionDate,
      dismissalDate
    }: CreateUserRequest = await req.json();

    logStep('Request data', { email, fullName, role });

    // Validar dados obrigatórios
    if (!email || !password || !fullName || !role) {
      logStep('Missing required fields');
      return new Response(
        JSON.stringify({ error: 'Email, senha, nome completo e perfil são obrigatórios' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validar senha (mínimo 8 caracteres)
    if (password.length < 8) {
      logStep('Password too short');
      return new Response(
        JSON.stringify({ error: 'A senha deve ter no mínimo 8 caracteres' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Inicializar cliente Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Obter token de autenticação
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      logStep('No authorization header');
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
    const { data: adminProfile, error: profileError } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('user_id', adminUser.id)
      .single();

    if (profileError || !adminProfile?.company_id) {
      logStep('Admin profile not found', profileError);
      return new Response(
        JSON.stringify({ error: 'Perfil do administrador não encontrado' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const companyId = adminProfile.company_id;
    logStep('Company found', { companyId });

    // Verificar se admin tem permissão (company_admin)
    const { data: hasAdminRole, error: roleError } = await supabase
      .rpc('has_role', { _user_id: adminUser.id, _role: 'company_admin' });

    if (roleError || !hasAdminRole) {
      logStep('Not authorized - not company_admin', roleError);
      return new Response(
        JSON.stringify({ error: 'Sem permissão para criar usuários' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verificar limite de usuários
    const { data: canAddUser, error: limitError } = await supabase
      .rpc('check_user_limit', { _company_id: companyId });

    if (limitError) {
      logStep('Error checking user limit', limitError);
      return new Response(
        JSON.stringify({ error: 'Erro ao verificar limite de usuários' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!canAddUser) {
      logStep('User limit reached');
      return new Response(
        JSON.stringify({ error: 'Limite de usuários atingido para o plano atual' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verificar se email já existe
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('company_id', companyId)
      .ilike('email', email)
      .single();

    if (existingUser) {
      logStep('User already exists');
      return new Response(
        JSON.stringify({ error: 'Já existe um usuário com este e-mail na empresa' }),
        { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Criar usuário no Supabase Auth
    logStep('Creating user in Supabase Auth');
    const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Confirmar email automaticamente
      user_metadata: {
        full_name: fullName,
      }
    });

    if (createError || !newUser.user) {
      logStep('Error creating user', createError);
      return new Response(
        JSON.stringify({ error: createError?.message || 'Erro ao criar usuário' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userId = newUser.user.id;
    logStep('User created in Auth', { userId });

    // Criar perfil na tabela profiles
    const { error: profileInsertError } = await supabase
      .from('profiles')
      .insert({
        user_id: userId,
        full_name: fullName,
        role,
        company_id: companyId,
        admission_date: admissionDate || null,
        dismissal_date: dismissalDate || null,
      });

    if (profileInsertError) {
      logStep('Error creating profile', profileInsertError);
      // Rollback: deletar usuário criado
      await supabase.auth.admin.deleteUser(userId);
      return new Response(
        JSON.stringify({ error: 'Erro ao criar perfil do usuário' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    logStep('Profile created');

    // Atribuir role company_admin se o role for Administrador
    if (role === 'Administrador') {
      const { error: roleInsertError } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: 'company_admin'
        });

      if (roleInsertError) {
        logStep('Error assigning role', roleInsertError);
      }
    }

    // Inserir permissões
    if (permissions) {
      const permissionInserts = Object.entries(permissions).map(([module, perms]) => ({
        user_id: userId,
        module,
        permissions: perms,
      }));

      const { error: permError } = await supabase
        .from('user_permissions')
        .insert(permissionInserts);

      if (permError) {
        logStep('Error inserting permissions', permError);
      }
    }

    // Log de auditoria
    await supabase
      .from('audit_logs')
      .insert({
        user_id: adminUser.id,
        company_id: companyId,
        action: 'user_created',
        entity_type: 'user',
        entity_id: userId,
        metadata: {
          email,
          full_name: fullName,
          role,
          created_by: adminUser.id,
        },
      });

    logStep('User creation completed successfully');

    return new Response(
      JSON.stringify({
        message: 'Usuário criado com sucesso',
        userId,
      }),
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
