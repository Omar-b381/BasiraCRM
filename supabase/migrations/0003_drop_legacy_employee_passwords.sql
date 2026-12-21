-- Basira CRM — 0003: remove legacy employee passwords.
-- Login is Supabase Auth only (see 0002); no password may live in app tables.
ALTER TABLE public.system_employees DROP COLUMN IF EXISTS password;
UPDATE public.basira_app_meta SET schema_version = 3 WHERE id = 1;
