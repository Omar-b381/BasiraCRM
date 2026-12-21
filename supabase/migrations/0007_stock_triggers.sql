-- Basira CRM — 0007: stock moves automatically with sales and returns.
CREATE OR REPLACE FUNCTION public.basira_invoice_item_stock() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_variant_id INTEGER;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT id INTO v_variant_id FROM public.product_variants
      WHERE id = NEW.product_id
         OR (product_name = NEW.product_name AND variant_name = COALESCE(NEW.variant_name,''))
      ORDER BY (id = NEW.product_id) DESC LIMIT 1;
    IF v_variant_id IS NOT NULL THEN
      UPDATE public.product_variants SET stock_quantity = stock_quantity - NEW.quantity WHERE id = v_variant_id;
      INSERT INTO public.stock_movements (product_variant_id, movement_type, quantity, reference_type, reference_id, created_by)
      VALUES (v_variant_id, 'sale_out', -NEW.quantity, 'invoice', NEW.invoice_id, auth.uid());
    END IF;
    RETURN NEW;
  ELSE
    SELECT id INTO v_variant_id FROM public.product_variants
      WHERE id = OLD.product_id
         OR (product_name = OLD.product_name AND variant_name = COALESCE(OLD.variant_name,''))
      ORDER BY (id = OLD.product_id) DESC LIMIT 1;
    IF v_variant_id IS NOT NULL THEN
      UPDATE public.product_variants SET stock_quantity = stock_quantity + OLD.quantity WHERE id = v_variant_id;
      INSERT INTO public.stock_movements (product_variant_id, movement_type, quantity, reference_type, reference_id, created_by)
      VALUES (v_variant_id, 'return_in', OLD.quantity, 'invoice_item_deleted', OLD.invoice_id, auth.uid());
    END IF;
    RETURN OLD;
  END IF;
END $$;
DROP TRIGGER IF EXISTS trg_invoice_item_stock_insert ON public.invoice_items;
CREATE TRIGGER trg_invoice_item_stock_insert AFTER INSERT ON public.invoice_items
  FOR EACH ROW EXECUTE FUNCTION public.basira_invoice_item_stock();
DROP TRIGGER IF EXISTS trg_invoice_item_stock_delete ON public.invoice_items;
CREATE TRIGGER trg_invoice_item_stock_delete AFTER DELETE ON public.invoice_items
  FOR EACH ROW EXECUTE FUNCTION public.basira_invoice_item_stock();

CREATE OR REPLACE FUNCTION public.basira_return_item_stock() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_restock BOOLEAN;
BEGIN
  SELECT restock INTO v_restock FROM public.returns WHERE id = NEW.return_id;
  IF COALESCE(v_restock, true) AND NEW.product_variant_id IS NOT NULL THEN
    UPDATE public.product_variants SET stock_quantity = stock_quantity + NEW.quantity WHERE id = NEW.product_variant_id;
    INSERT INTO public.stock_movements (product_variant_id, movement_type, quantity, reference_type, reference_id, created_by)
    VALUES (NEW.product_variant_id, 'return_in', NEW.quantity, 'return', NEW.return_id, auth.uid());
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_return_item_stock ON public.return_items;
CREATE TRIGGER trg_return_item_stock AFTER INSERT ON public.return_items
  FOR EACH ROW EXECUTE FUNCTION public.basira_return_item_stock();

UPDATE public.basira_app_meta SET schema_version = 7 WHERE id = 1;
