import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.1";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  roleId: string;
  admissionDate?: string;
  dismissalDate?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate input
    const createUserSchema = z.object({
      email: z.string().email().max(255),
      password: z.string().min(8).max(100),
      fullName: z.string().min(1).max(100),
      roleId: z.string().uuid(),
      admissionDate: z.string().optional().nullable(),
      dismissalDate: z.string().optional().nullable(),
    });

    const requestBody = await req.json();
    const validationResult = createUserSchema.safeParse(requestBody);
    
    if (!validationResult.success) {
      return new Response(
        JSON.stringify({ 
          error: 'Dados inválidos', 
          details: validationResult.error.issues 
        }), 
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { email, password, fullName, roleId, admissionDate, dismissalDate } = validationResult.data;

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user: adminUser }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !adminUser) {
      return new Response(JSON.stringify({ error: 'Não autorizado' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const { data: adminProfile } = await supabase.from('profiles').select('company_id').eq('user_id', adminUser.id).single();
    if (!adminProfile?.company_id) {
      return new Response(JSON.stringify({ error: 'Empresa não encontrada' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
      email, password, email_confirm: true
    });

    if (createError) throw createError;

    const { error: profileError } = await supabase.from('profiles').insert({
      user_id: newUser.user.id,
      company_id: adminProfile.company_id,
      full_name: fullName,
      role_id: roleId,
      admission_date: admissionDate || null,
      dismissal_date: dismissalDate || null,
    });

    if (profileError) {
      await supabase.auth.admin.deleteUser(newUser.user.id);
      throw profileError;
    }

    return new Response(JSON.stringify({ success: true, userId: newUser.user.id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
