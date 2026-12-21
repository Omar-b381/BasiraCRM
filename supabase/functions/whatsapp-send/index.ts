// Basira CRM — WhatsApp send proxy (deploy with: supabase functions deploy whatsapp-send)
// Provider tokens stay server-side: this function reads whatsapp_providers with
// the service_role key from function secrets; the client app never sees tokens.
// Caller must be a signed-in, active staff profile (admin/manager/agent).
import { createClient } from "jsr:@supabase/supabase-js@2";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const authHeader = req.headers.get("Authorization") ?? "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData.user) return new Response("Unauthorized", { status: 401 });

  const admin = createClient(supabaseUrl, serviceKey);
  const { data: profile } = await admin
    .from("basira_profiles")
    .select("role, is_active")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (!profile?.is_active || !["admin", "manager", "agent"].includes(profile.role)) {
    return new Response("Forbidden", { status: 403 });
  }

  const { providerId, to, body } = await req.json().catch(() => ({}));
  if (!providerId || !to || !body) return new Response("Missing fields", { status: 400 });

  const { data: provider } = await admin
    .from("whatsapp_providers")
    .select("api_key, config_json, provider_type")
    .eq("id", providerId)
    .maybeSingle();
  if (!provider?.api_key) return new Response("Provider not configured", { status: 400 });

  // Meta WhatsApp Cloud API send. Twilio providers keep using the desktop path
  // until migrated; reject explicitly instead of silently failing.
  if (provider.provider_type && provider.provider_type !== "meta") {
    return new Response("Provider type not supported by proxy yet", { status: 501 });
  }
  const phoneNumberId = provider.config_json?.phone_number_id;
  if (!phoneNumberId) return new Response("Missing phone_number_id", { status: 400 });

  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${provider.api_key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body },
    }),
  });
  const payload = await res.json().catch(() => ({}));
  return new Response(JSON.stringify(payload), {
    status: res.status,
    headers: { "Content-Type": "application/json" },
  });
});
