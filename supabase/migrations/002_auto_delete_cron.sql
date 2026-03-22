-- supabase/migrations/002_auto_delete_cron.sql
-- Run in Supabase Dashboard → SQL Editor
-- Requires pg_cron extension (enable via Dashboard → Database → Extensions → pg_cron)

create extension if not exists pg_cron;

-- Auto-delete notes trashed more than 7 days ago
select cron.schedule(
  'delete-old-trash',
  '0 3 * * *',  -- daily at 3am UTC
  $$delete from notes where is_trashed = true and trashed_at < now() - interval '7 days'$$
);
