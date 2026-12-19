-- Optional backup: send queued emails every minute even if nobody has the page open.
-- 1) Database > Extensions: enable pg_cron and pg_net
-- 2) Replace the two values below, then run this once in SQL Editor.
select cron.schedule(
  'hr-os-send-emails',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://bhsztjzfuulcjtypbyqy.supabase.co/functions/v1/send-emails',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer sb_publishable_3kxkK732cXoJRn6L8gfdZw_U3jMTbGX'),
    body := '{}'::jsonb
  );
  $$
);
