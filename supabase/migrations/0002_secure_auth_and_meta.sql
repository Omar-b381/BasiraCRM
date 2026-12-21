-- Basira CRM — 0002: replace the shared-header RLS model with Supabase Auth identity.
-- Apply AFTER 0001 (the existing base schema) on a FRESH client project,
-- and only together with an app build that logs in via Supabase Auth.
-- The old model trusted a fixed header value shipped in the client code;
-- anyone holding the anon key could replay it. This migration removes it.

-- 1) Schema version marker the client app reads (publishable key, read-only).
CREATE TABLE IF NOT EXISTS public.basira_app_meta (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  schema_version INTEGER NOT NULL,
  provisioned_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO public.basira_app_meta (id, schema_version) VALUES (1, 2)
ON CONFLICT (id) DO UPDATE SET schema_version = EXCLUDED.schema_version;
ALTER TABLE public.basira_app_meta ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "meta readable" ON public.basira_app_meta;
CREATE POLICY "meta readable" ON public.basira_app_meta
  FOR SELECT TO anon, authenticated USING (true);
REVOKE ALL ON public.basira_app_meta FROM anon, authenticated;
GRANT SELECT ON public.basira_app_meta TO anon, authenticated;

-- 2) Employee identity = Supabase Auth user + role profile. No passwords in app tables.
CREATE TABLE IF NOT EXISTS public.basira_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'agent' CHECK (role IN ('admin', 'manager', 'agent', 'viewer')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  permissions TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.basira_profiles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.basira_current_role()
RETURNS TEXT
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT role FROM public.basira_profiles
  WHERE user_id = auth.uid() AND is_active;
$$;

DROP POLICY IF EXISTS "own profile readable" ON public.basira_profiles;
CREATE POLICY "own profile readable" ON public.basira_profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.basira_current_role() = 'admin');
DROP POLICY IF EXISTS "admin manages profiles" ON public.basira_profiles;
CREATE POLICY "admin manages profiles" ON public.basira_profiles
  FOR ALL TO authenticated
  USING (public.basira_current_role() = 'admin')
  WITH CHECK (public.basira_current_role() = 'admin');
REVOKE ALL ON public.basira_profiles FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.basira_profiles TO authenticated;

-- 3) Drop every shared-header policy and the helper function.
DO $$
DECLARE t TEXT; p TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'product_definitions','product_variants','system_employees','customers',
    'invoices','invoice_items','whatsapp_providers','print_settings',
    'deal_stages','lead_sources','leads','deals','tasks','activity_log','notifications'
  ] LOOP
    FOREACH p IN ARRAY ARRAY['Secure client select','Secure client insert','Secure client update','Secure client delete'] LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', p, t);
    END LOOP;
  END LOOP;
END $$;
DROP FUNCTION IF EXISTS public.is_authorized_client();

-- 4) Identity-based access: anon gets nothing; active staff work; viewers read-only;
--    sensitive tables (employees, WhatsApp provider keys) are admin-only.
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'product_definitions','product_variants','customers','invoices','invoice_items',
    'print_settings','deal_stages','lead_sources','leads','deals','tasks','activity_log','notifications'
  ] LOOP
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
  FOREACH t IN ARRAY ARRAY['system_employees','whatsapp_providers'] LOOP
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('DROP POLICY IF EXISTS "admin only" ON public.%I', t);
    EXECUTE format('CREATE POLICY "admin only" ON public.%I FOR ALL TO authenticated USING (public.basira_current_role() = ''admin'') WITH CHECK (public.basira_current_role() = ''admin'')', t);
  END LOOP;
END $$;

-- 5) Sequences used by SERIAL keys need usage grants for authenticated inserts.
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;

-- NOTE (phased, deliberate): system_employees.password still exists for the legacy
-- login. It is now admin-only at the RLS layer, but the column must be dropped and
-- legacy login removed in the same release that switches the app to Supabase Auth.
-- Do not seed any default admin row; Omar creates the first Auth user + admin
-- profile during provisioning (see README-AR.md).
