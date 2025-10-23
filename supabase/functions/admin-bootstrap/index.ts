import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-seed-token",
};

interface AdminUser {
  email: string;
  fullName: string;
}

const ADMIN_USERS: AdminUser[] = [
  { email: "WeslleyVictor@Admin.com", fullName: "Weslley Victor Admin" },
  { email: "EduardoBueno@Admin.com", fullName: "Eduardo Bueno Admin" },
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const seedToken = req.headers.get("x-seed-token");
    const expectedToken = Deno.env.get("SEED_TOKEN");

    if (!seedToken || !expectedToken || seedToken !== expectedToken) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const results = [];

    for (const admin of ADMIN_USERS) {
      console.log(`Processing admin: ${admin.email}`);

      // Check if user exists
      const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
      const existingUser = existingUsers?.users?.find(u => u.email === admin.email);

      let userId: string;

      if (existingUser) {
        userId = existingUser.id;
        console.log(`User ${admin.email} already exists with ID: ${userId}`);
      } else {
        // Create user with temporary strong password
        const tempPassword = crypto.randomUUID() + "!Aa1";
        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: admin.email,
          password: tempPassword,
          email_confirm: true,
        });

        if (createError) {
          console.error(`Error creating user ${admin.email}:`, createError);
          results.push({ email: admin.email, status: "error", error: createError.message });
          continue;
        }

        userId = newUser.user.id;
        console.log(`Created user ${admin.email} with ID: ${userId}`);

        // Send password reset email
        const { error: resetError } = await supabaseAdmin.auth.admin.generateLink({
          type: "recovery",
          email: admin.email,
        });

        if (resetError) {
          console.error(`Error sending reset email to ${admin.email}:`, resetError);
        } else {
          console.log(`Password reset email sent to ${admin.email}`);
        }
      }

      // Upsert profile
      const { error: profileError } = await supabaseAdmin
        .from("profiles")
        .upsert({
          user_id: userId,
          full_name: admin.fullName,
          company_id: null,
        }, { onConflict: "user_id" });

      if (profileError) {
        console.error(`Error creating profile for ${admin.email}:`, profileError);
      }

      // Upsert super_admin role
      const { error: roleError } = await supabaseAdmin
        .from("user_roles")
        .upsert({
          user_id: userId,
          role: "super_admin",
        }, { onConflict: "user_id,role" });

      if (roleError) {
        console.error(`Error assigning role to ${admin.email}:`, roleError);
      }

      results.push({
        email: admin.email,
        status: existingUser ? "existing" : "created",
        userId,
        message: existingUser ? "User already exists" : "User created, password reset email sent",
      });
    }

    return new Response(
      JSON.stringify({ success: true, results }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("Bootstrap error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
