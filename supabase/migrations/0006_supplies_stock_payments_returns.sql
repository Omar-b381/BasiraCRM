-- Basira CRM — 0006: supplies (procurement), stock movements, payments, returns.
-- Light MVP: supplier + purchase invoice that increases stock + supplier balance.

ALTER TABLE public.product_variants
  ADD COLUMN IF NOT EXISTS stock_quantity INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.suppliers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.purchase_invoices (
  id SERIAL PRIMARY KEY,
  supplier_id INTEGER NOT NULL REFERENCES public.suppliers(id) ON DELETE RESTRICT,
  invoice_number TEXT,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('draft','received','cancelled')),
  sub_total NUMERIC(15,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
  total NUMERIC(15,2) NOT NULL DEFAULT 0,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  notes TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.purchase_invoice_items (
  id SERIAL PRIMARY KEY,
  purchase_invoice_id INTEGER NOT NULL REFERENCES public.purchase_invoices(id) ON DELETE CASCADE,
  product_variant_id INTEGER REFERENCES public.product_variants(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_cost NUMERIC(15,2) NOT NULL DEFAULT 0,
  sub_total NUMERIC(15,2) NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS public.supplier_payments (
  id SERIAL PRIMARY KEY,
  supplier_id INTEGER NOT NULL REFERENCES public.suppliers(id) ON DELETE RESTRICT,
  purchase_invoice_id INTEGER REFERENCES public.purchase_invoices(id) ON DELETE SET NULL,
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL DEFAULT 'cash',
  paid_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  notes TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.stock_movements (
  id SERIAL PRIMARY KEY,
  product_variant_id INTEGER REFERENCES public.product_variants(id) ON DELETE SET NULL,
  movement_type TEXT NOT NULL CHECK (movement_type IN ('purchase_in','sale_out','return_in','supplier_return_out','adjustment')),
  quantity INTEGER NOT NULL,
  reference_type TEXT,
  reference_id INTEGER,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.payments (
  id SERIAL PRIMARY KEY,
  invoice_id INTEGER REFERENCES public.invoices(invoice_id) ON DELETE SET NULL,
  customer_id INTEGER REFERENCES public.customers(customer_id) ON DELETE SET NULL,
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL DEFAULT 'cash' CHECK (method IN ('cash','instapay','card','bank','cod','other')),
  paid_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  notes TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.returns (
  id SERIAL PRIMARY KEY,
  invoice_id INTEGER REFERENCES public.invoices(invoice_id) ON DELETE SET NULL,
  customer_id INTEGER REFERENCES public.customers(customer_id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('pending','received','refunded','rejected')),
  reason TEXT,
  refund_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
  restock BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.return_items (
  id SERIAL PRIMARY KEY,
  return_id INTEGER NOT NULL REFERENCES public.returns(id) ON DELETE CASCADE,
  product_variant_id INTEGER REFERENCES public.product_variants(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(15,2) NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_purchase_supplier ON public.purchase_invoices(supplier_id);
CREATE INDEX IF NOT EXISTS idx_stock_variant ON public.stock_movements(product_variant_id, created_at);
CREATE INDEX IF NOT EXISTS idx_payments_invoice ON public.payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_returns_invoice ON public.returns(invoice_id);

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['suppliers','purchase_invoices','purchase_invoice_items','supplier_payments','stock_movements','payments','returns','return_items'] LOOP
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

-- Atomic purchase receipt: invoice + items + stock increase + movement + cost update.
-- SECURITY INVOKER: caller's RLS applies; no privilege bypass.
CREATE OR REPLACE FUNCTION public.receive_purchase_invoice(
  p_supplier_id INTEGER,
  p_invoice_number TEXT,
  p_discount NUMERIC,
  p_paid_amount NUMERIC,
  p_items JSONB
) RETURNS INTEGER
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
AS $$
DECLARE
  v_invoice_id INTEGER;
  v_sub_total NUMERIC := 0;
  v_item JSONB;
BEGIN
  IF public.basira_current_role() NOT IN ('admin','manager','agent') THEN
    RAISE EXCEPTION 'not allowed';
  END IF;
  SELECT COALESCE(SUM((i->>'quantity')::INTEGER * (i->>'unit_cost')::NUMERIC), 0)
    INTO v_sub_total FROM jsonb_array_elements(p_items) AS i;
  INSERT INTO public.purchase_invoices
    (supplier_id, invoice_number, status, sub_total, discount_amount, total, created_by)
  VALUES
    (p_supplier_id, p_invoice_number, 'received', v_sub_total, COALESCE(p_discount,0),
     GREATEST(0, v_sub_total - COALESCE(p_discount,0)), auth.uid())
  RETURNING id INTO v_invoice_id;
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    INSERT INTO public.purchase_invoice_items
      (purchase_invoice_id, product_variant_id, item_name, quantity, unit_cost, sub_total)
    VALUES (v_invoice_id, NULLIF(v_item->>'product_variant_id','')::INTEGER, v_item->>'item_name',
            (v_item->>'quantity')::INTEGER, (v_item->>'unit_cost')::NUMERIC,
            (v_item->>'quantity')::INTEGER * (v_item->>'unit_cost')::NUMERIC);
    IF NULLIF(v_item->>'product_variant_id','') IS NOT NULL THEN
      UPDATE public.product_variants
        SET stock_quantity = stock_quantity + (v_item->>'quantity')::INTEGER,
            cost_price = (v_item->>'unit_cost')::NUMERIC
        WHERE id = (v_item->>'product_variant_id')::INTEGER;
      INSERT INTO public.stock_movements
        (product_variant_id, movement_type, quantity, reference_type, reference_id, created_by)
      VALUES ((v_item->>'product_variant_id')::INTEGER, 'purchase_in',
              (v_item->>'quantity')::INTEGER, 'purchase_invoice', v_invoice_id, auth.uid());
    END IF;
  END LOOP;
  IF COALESCE(p_paid_amount,0) > 0 THEN
    INSERT INTO public.supplier_payments (supplier_id, purchase_invoice_id, amount, created_by)
    VALUES (p_supplier_id, v_invoice_id, p_paid_amount, auth.uid());
  END IF;
  RETURN v_invoice_id;
END $$;
REVOKE ALL ON FUNCTION public.receive_purchase_invoice(INTEGER,TEXT,NUMERIC,NUMERIC,JSONB) FROM anon;
GRANT EXECUTE ON FUNCTION public.receive_purchase_invoice(INTEGER,TEXT,NUMERIC,NUMERIC,JSONB) TO authenticated;

UPDATE public.basira_app_meta SET schema_version = 6 WHERE id = 1;
