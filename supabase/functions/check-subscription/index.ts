import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");
    
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated");
    
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Buscar company_id do usuário
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("company_id")
      .eq("user_id", user.id)
      .single();

    if (!profile?.company_id) {
      logStep("No company found for user");
      return new Response(JSON.stringify({ subscribed: false }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    
    if (customers.data.length === 0) {
      logStep("No Stripe customer found");
      return new Response(JSON.stringify({ subscribed: false }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Stripe customer found", { customerId });

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });

    const hasActiveSub = subscriptions.data.length > 0;
    let stripePriceId = null;
    let subscriptionEnd = null;
    let stripeSubscriptionId = null;

    if (hasActiveSub) {
      const subscription = subscriptions.data[0];
      
      // Validar estrutura da subscription
      if (!subscription) {
        logStep("ERROR: Subscription data is null");
        return new Response(JSON.stringify({ subscribed: false }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      if (!subscription.items?.data?.length) {
        logStep("ERROR: Subscription has no items");
        return new Response(JSON.stringify({ subscribed: false }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      stripeSubscriptionId = subscription.id;
      
      // Log de debug da subscription raw
      logStep("Raw subscription data", {
        id: subscription.id,
        status: subscription.status,
        current_period_end: subscription.current_period_end,
        current_period_end_type: typeof subscription.current_period_end,
        items_count: subscription.items.data.length
      });
      
      // Validar e converter current_period_end com segurança
      try {
        if (subscription.current_period_end) {
          subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
        } else {
          logStep("WARNING: Subscription has no current_period_end", { subscriptionId: subscription.id });
          subscriptionEnd = null;
        }
      } catch (dateError) {
        logStep("ERROR converting date", { 
          error: dateError instanceof Error ? dateError.message : String(dateError),
          value: subscription.current_period_end 
        });
        subscriptionEnd = null;
      }
      
      stripePriceId = subscription.items.data[0]?.price?.id || null;
      
      logStep("Active subscription found", { 
        subscriptionId: subscription.id, 
        endDate: subscriptionEnd,
        priceId: stripePriceId,
        status: subscription.status
      });

      // Buscar plano correspondente no banco
      const { data: plan } = await supabaseClient
        .from("plans")
        .select("id")
        .eq("stripe_price_id", stripePriceId)
        .single();

      if (plan) {
        logStep("Updating local subscription", { planId: plan.id });

        // Salvar/atualizar stripe_customer
        await supabaseClient
          .from("stripe_customers")
          .upsert({
            company_id: profile.company_id,
            stripe_customer_id: customerId,
            stripe_subscription_id: stripeSubscriptionId,
          }, {
            onConflict: "company_id"
          });

        // Atualizar subscription local
        const { data: existingSub } = await supabaseClient
          .from("subscriptions")
          .select("id")
          .eq("company_id", profile.company_id)
          .single();

        if (existingSub) {
          await supabaseClient
            .from("subscriptions")
            .update({
              plan_id: plan.id,
              status: "active",
              expires_at: subscriptionEnd || null,
              trial_ends_at: null,
            })
            .eq("id", existingSub.id);
        } else {
          await supabaseClient
            .from("subscriptions")
            .insert({
              company_id: profile.company_id,
              plan_id: plan.id,
              status: "active",
              started_at: new Date().toISOString(),
              expires_at: subscriptionEnd || null,
              trial_ends_at: null,
            });
        }

        // Atualizar company.plan_id
        await supabaseClient
          .from("companies")
          .update({ plan_id: plan.id })
          .eq("id", profile.company_id);

        logStep("Local subscription synchronized");
      }
    } else {
      logStep("No active subscription");
    }

    return new Response(JSON.stringify({
      subscribed: hasActiveSub,
      stripe_price_id: stripePriceId,
      subscription_end: subscriptionEnd,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
