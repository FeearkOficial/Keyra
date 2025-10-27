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
  roleId?: string;
  admissionDate?: string;
  dismissalDate?: string;
  fixedSalaryCents?: number;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, fullName, password, roleId, admissionDate, dismissalDate, fixedSalaryCents }: UpdateUserRequest = await req.json();

    if (!userId) {
      return new Response(JSON.stringify({ error: 'ID do usuário é obrigatório' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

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

    if (password) {
      await supabase.auth.admin.updateUserById(userId, { password });
    }

    const updateData: any = {};
    if (fullName) updateData.full_name = fullName;
    if (roleId) updateData.role_id = roleId;
    if (admissionDate !== undefined) updateData.admission_date = admissionDate || null;
    if (dismissalDate !== undefined) updateData.dismissal_date = dismissalDate || null;
    if (fixedSalaryCents !== undefined) updateData.fixed_salary_cents = fixedSalaryCents;

    const { error: profileError } = await supabase.from('profiles').update(updateData).eq('user_id', userId);
    if (profileError) throw profileError;

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
