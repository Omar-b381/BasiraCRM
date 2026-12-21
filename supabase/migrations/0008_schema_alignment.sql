-- Basira CRM — 0008: align schema with columns the app already queries.
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS customer_phone_2 TEXT;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS email TEXT;
UPDATE public.customers SET customer_phone_2 = phone_2 WHERE customer_phone_2 IS NULL AND phone_2 IS NOT NULL;
ALTER TABLE public.invoice_items
  ADD COLUMN IF NOT EXISTS item_id INTEGER GENERATED ALWAYS AS (id) STORED;
UPDATE public.basira_app_meta SET schema_version = 8 WHERE id = 1;
