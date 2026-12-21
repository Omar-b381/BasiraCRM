-- Basira CRM — 0004: tables the app already uses but the base schema never created.
-- Columns inferred from app queries (WhatsApp, Campaigns, Shipping, Settings).
-- Identity RLS + GRANTs together, same model as 0002. Anon gets nothing.

CREATE TABLE IF NOT EXISTS public.conversations (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER REFERENCES public.customers(customer_id) ON DELETE CASCADE,
  provider_id INTEGER REFERENCES public.whatsapp_providers(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active',
  last_message_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('inbound','outbound')),
  content TEXT,
  message_type TEXT NOT NULL DEFAULT 'text',
  status TEXT NOT NULL DEFAULT 'sent',
  provider_msg_id TEXT,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.campaigns (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  provider_id INTEGER REFERENCES public.whatsapp_providers(id) ON DELETE SET NULL,
  template_content TEXT,
  target_segment TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  scheduled_at TIMESTAMPTZ,
  sent_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  delivered_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.notifications_log (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER REFERENCES public.customers(customer_id) ON DELETE SET NULL,
  campaign_id INTEGER REFERENCES public.campaigns(id) ON DELETE SET NULL,
  type TEXT NOT NULL DEFAULT 'whatsapp',
  status TEXT NOT NULL DEFAULT 'sent',
  provider_id INTEGER REFERENCES public.whatsapp_providers(id) ON DELETE SET NULL,
  message_content TEXT,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.message_templates (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.shipping_rates (
  id SERIAL PRIMARY KEY,
  region_name TEXT NOT NULL,
  rate NUMERIC(15,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id, sent_at);
CREATE INDEX IF NOT EXISTS idx_conversations_customer ON public.conversations(customer_id);
CREATE INDEX IF NOT EXISTS idx_notifications_campaign ON public.notifications_log(campaign_id);

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['conversations','messages','campaigns','notifications_log','message_templates','shipping_rates'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('DROP POLICY IF EXISTS "staff read" ON public.%I', t);
    EXECUTE format('CREATE POLICY "staff read" ON public.%I FOR SELECT TO authenticated USING (public.basira_current_role() IS NOT NULL)', t);
    EXECUTE format('DROP POLICY IF EXISTS "staff write" ON public.%I', t);
    EXECUTE format('CREATE POLICY "staff write" ON public.%I FOR INSERT TO authenticated WITH CHECK (public.basira_current_role() IN (''admin'',''manager'',''agent''))', t);
    EXECUTE format('DROP POLICY IF EXISTS "staff update" ON public.%I', t);
    EXECUTE format('CREATE POLICY "staff update" ON public.%I FOR UPDATE TO authenticated USING (public.basira_current_role() IN (''admin'',''manager'',''agent''))', t);
    EXECUTE format('DROP POLICY IF EXISTS "manager delete" ON public.%I', t);
    EXECUTE format('CREATE POLICY "manager delete" ON public.%I FOR DELETE TO authenticated USING (public.basira_current_role() IN (''admin'',''manager''))', t);
  END LOOP;
END $$;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;
UPDATE public.basira_app_meta SET schema_version = 4 WHERE id = 1;
