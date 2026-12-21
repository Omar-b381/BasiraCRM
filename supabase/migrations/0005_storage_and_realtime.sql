-- Basira CRM — 0005: storage bucket + realtime the app already expects.
-- MessageComposer uploads media to 'whatsapp-media' and shares a public URL
-- with the customer, so the bucket is public-read; writes are staff-only.
INSERT INTO storage.buckets (id, name, public)
VALUES ('whatsapp-media', 'whatsapp-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "whatsapp media public read" ON storage.objects;
CREATE POLICY "whatsapp media public read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'whatsapp-media');
DROP POLICY IF EXISTS "whatsapp media staff write" ON storage.objects;
CREATE POLICY "whatsapp media staff write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'whatsapp-media' AND public.basira_current_role() IN ('admin','manager','agent'));
DROP POLICY IF EXISTS "whatsapp media staff update" ON storage.objects;
CREATE POLICY "whatsapp media staff update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'whatsapp-media' AND public.basira_current_role() IN ('admin','manager','agent'));
DROP POLICY IF EXISTS "whatsapp media manager delete" ON storage.objects;
CREATE POLICY "whatsapp media manager delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'whatsapp-media' AND public.basira_current_role() IN ('admin','manager'));

-- Realtime: Electron main process listens for inbound messages live.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'conversations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
  END IF;
END $$;

UPDATE public.basira_app_meta SET schema_version = 5 WHERE id = 1;
