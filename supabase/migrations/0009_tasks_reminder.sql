-- Basira CRM — 0009: task reminders column the app already queries.
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS reminder_at TIMESTAMPTZ;
UPDATE public.basira_app_meta SET schema_version = 9 WHERE id = 1;
