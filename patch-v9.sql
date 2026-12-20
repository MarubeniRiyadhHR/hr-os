-- patch-v9: daily reminders for requests waiting at a step
--   every morning (8:00 Riyadh) whoever a pending request is waiting with gets a reminder email:
--   HR in the platform, the reviewer or General Manager with their decision link
--   settings: reminder_enabled (default on), reminder_days (default 1 = every new day)

alter table public.leave_requests add column if not exists last_reminded_at timestamptz;
insert into public.settings (key, value) values ('reminder_enabled', 'true'::jsonb), ('reminder_days', '1'::jsonb)
on conflict (key) do nothing;

create or replace function public.leave_send_reminders() returns int
language plpgsql security definer set search_path = public as $$
declare
  r public.leave_requests;
  e public.employees;
  a jsonb;
  x record;
  tk text;
  n int := 0;
  every int := greatest(1, coalesce((select (value #>> '{}')::int from public.settings where key = 'reminder_days'), 1));
  td date := (now() at time zone 'Asia/Riyadh')::date;
  base text := regexp_replace(coalesce((select value #>> '{}' from public.settings where key = 'app_url'), ''), '/+$', '');
  moved date;
begin
  if coalesce((select (value #>> '{}')::boolean from public.settings where key = 'reminder_enabled'), true) = false then return 0; end if;
  if coalesce((select (value #>> '{}')::boolean from public.settings where key = 'email_enabled'), true) = false then return 0; end if;

  for r in select * from public.leave_requests where status in ('pending_hr', 'pending_reviewer', 'pending_gm') loop
    -- the day the request reached its current step
    moved := coalesce((select max((h->>'at')::timestamptz) from jsonb_array_elements(r.history) h where h->>'to' = r.status), r.created_at);
    moved := (moved at time zone 'Asia/Riyadh')::date;
    continue when td - moved < every;
    continue when r.last_reminded_at is not null and td - (r.last_reminded_at at time zone 'Asia/Riyadh')::date < every;
    select * into e from public.employees where id = r.employee_id;

    if r.status = 'pending_hr' then
      for x in select q.email from public.role_recipients(array['admin','hr']) q where q.email is not null loop
        perform public.mail_leave(x.email, 'your_turn', r, e);
      end loop;
    end if;

    for a in select * from jsonb_array_elements(coalesce((select value from public.settings where key =
        case r.status when 'pending_hr' then 'approvers_hr' when 'pending_gm' then 'approvers_gm' else 'approvers_review' end), '[]'::jsonb)) loop
      continue when coalesce(btrim(a->>'email'), '') = '';
      continue when coalesce((a->>'active')::boolean, true) = false;
      -- reuse the person's open link, or make a new one if it expired
      select token into tk from public.approval_tokens
        where request_id = r.id and stage = r.status and lower(email) = lower(btrim(a->>'email')) and used_at is null and expires_at > now() + interval '1 day'
        order by created_at desc limit 1;
      if tk is null then
        insert into public.approval_tokens (request_id, stage, name, email) values (r.id, r.status, nullif(btrim(a->>'name'), ''), btrim(a->>'email')) returning token into tk;
      end if;
      perform public.mail_leave(a->>'email', 'decide', r, e, case when base = '' then null else base || '/decide.html?t=' || tk end);
      tk := null;
    end loop;

    perform set_config('hr.bypass', 'on', true);
    update public.leave_requests set last_reminded_at = now() where id = r.id;
    perform set_config('hr.bypass', 'off', true);
    n := n + 1;
  end loop;

  -- mark this run's emails as reminders
  update public.email_outbox set subject = '🔔 Reminder / تذكير: ' || subject
    where created_at = now() and subject not like '🔔%';
  return n;
end $$;
revoke all on function public.leave_send_reminders() from public, anon, authenticated;

-- the daily job: queue the reminders, then ask the email function to send them
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

do $$ begin
  perform cron.unschedule('hr-os-reminders') where exists (select 1 from cron.job where jobname = 'hr-os-reminders');
end $$;
select cron.schedule('hr-os-reminders', '0 5 * * *', $job$
  select public.leave_send_reminders();
  select net.http_post(url := 'https://bhsztjzfuulcjtypbyqy.supabase.co/functions/v1/send-emails', body := '{}'::jsonb, headers := '{"Content-Type": "application/json"}'::jsonb);
$job$);
