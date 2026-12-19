-- =========================================================
-- v3: primary and backup approvers per step (HR, review, GM), all by email link
-- =========================================================
insert into public.settings (key, value) values
  ('approvers_hr', '[{"name":"Shiela Colesio","email":"colesio-shiela@marubeni.com","backup":true,"active":false}]'::jsonb),
  ('approvers_review', '[{"name":"Noriko Kita","email":"kita-noriko@marubeni.com","backup":false,"active":true},{"name":"Mizunoya","email":"mizunoya-h@marubeni.com","backup":true,"active":false}]'::jsonb),
  ('approvers_gm', '[{"name":"Toyoda","email":"toyoda-a@marubeni.com","backup":false,"active":true},{"name":"Mizunoya","email":"mizunoya-h@marubeni.com","backup":true,"active":false}]'::jsonb),
  ('leave_gm_step', 'true'::jsonb)
on conflict (key) do update set value = excluded.value;

create or replace function public.decide_submit(t text, approve boolean, comment text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  k public.approval_tokens; st text; nxt text;
begin
  select * into k from public.approval_tokens where token = t for update;
  if not found then return jsonb_build_object('error', 'invalid'); end if;
  select status into st from public.leave_requests where id = k.request_id;
  if k.used_at is not null or st is distinct from k.stage then return jsonb_build_object('error', 'done'); end if;
  if k.expires_at < now() then return jsonb_build_object('error', 'expired'); end if;
  if not approve and coalesce(btrim(comment), '') = '' then return jsonb_build_object('error', 'need_reason'); end if;
  nxt := public.leave_move(k.request_id, approve, left(comment, 2000), coalesce(k.name, k.email),
    case k.stage when 'pending_gm' then 'gm' when 'pending_hr' then 'hr' else 'reviewer' end);
  update public.approval_tokens set used_at = now() where request_id = k.request_id and stage = k.stage and used_at is null;
  return jsonb_build_object('ok', true, 'status', nxt);
end $$;
revoke all on function public.decide_submit(text, boolean, text) from public;
grant execute on function public.decide_submit(text, boolean, text) to anon, authenticated;

create or replace function public.email_leave() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  e public.employees;
  x record;
  a jsonb;
  tk text;
  base text := regexp_replace(coalesce((select value #>> '{}' from public.settings where key = 'app_url'), ''), '/+$', '');
  final boolean := new.status in ('approved', 'rejected');
begin
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then return new; end if;
  select * into e from public.employees where id = new.employee_id;

  -- HR (the admin account) follows every step; the final result reaches HR as a copy of the employee's email
  if not (final and coalesce(btrim(e.email), '') <> '') then
    for x in select r.email from public.role_recipients(array['admin','hr']) r where r.email is not null loop
      perform public.mail_leave(x.email, case when tg_op = 'INSERT' then 'new' else 'update' end, new, e);
    end loop;
  end if;

  -- approvers of the step get a personal decision link; a backup only while switched on
  if new.status in ('pending_hr', 'pending_reviewer', 'pending_gm') then
    for a in select * from jsonb_array_elements(coalesce((select value from public.settings where key =
        case new.status when 'pending_hr' then 'approvers_hr' when 'pending_gm' then 'approvers_gm' else 'approvers_review' end), '[]'::jsonb)) loop
      continue when coalesce(btrim(a->>'email'), '') = '';
      continue when coalesce((a->>'active')::boolean, true) = false;
      insert into public.approval_tokens (request_id, stage, name, email) values (new.id, new.status, nullif(btrim(a->>'name'), ''), btrim(a->>'email')) returning token into tk;
      perform public.mail_leave(a->>'email', 'decide', new, e, case when base = '' then null else base || '/decide.html?t=' || tk end);
    end loop;
  elsif new.status = 'pending_manager' then
    for x in select p.email from public.profiles p where p.employee_id = e.manager_id and p.email is not null loop
      perform public.mail_leave(x.email, 'your_turn', new, e);
    end loop;
  end if;

  if final and coalesce(btrim(e.email), '') <> '' then
    perform public.mail_leave(e.email, case when new.status = 'approved' then 'result_approved' else 'result_rejected' end, new, e);
    for x in select r.email from public.role_recipients(array['admin','hr']) r where r.email is not null loop
      perform public.mail_leave(x.email, case when new.status = 'approved' then 'result_approved' else 'result_rejected' end, new, e, null, true);
    end loop;
  end if;

  -- the review step hears the General Manager's final decision
  if tg_op = 'UPDATE' and final and old.status = 'pending_gm' then
    for a in select * from jsonb_array_elements(coalesce((select value from public.settings where key = 'approvers_review'), '[]'::jsonb)) loop
      continue when coalesce(btrim(a->>'email'), '') = '';
      continue when coalesce((a->>'active')::boolean, true) = false;
      perform public.mail_leave(a->>'email', 'update', new, e);
    end loop;
  end if;
  return new;
end $$;

drop trigger if exists trg_email_leave on public.leave_requests;
create trigger trg_email_leave after insert or update on public.leave_requests
  for each row execute function public.email_leave();
