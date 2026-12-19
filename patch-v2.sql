-- =========================================================
-- v2: editable leave types, approval by email link (no accounts), open summary link
-- =========================================================

create table if not exists public.leave_types (
  code text primary key,
  name_en text not null,
  name_ar text,
  name_ja text,
  deducts_balance boolean not null default false,
  active boolean not null default true,
  sort int not null default 100,
  created_at timestamptz not null default now()
);
alter table public.leave_types enable row level security;
drop policy if exists lt_read on public.leave_types;
create policy lt_read on public.leave_types for select to authenticated using (true);
drop policy if exists lt_write on public.leave_types;
create policy lt_write on public.leave_types for all to authenticated using (public.is_hr()) with check (public.is_hr());
insert into public.leave_types (code, name_en, name_ar, name_ja, deducts_balance, sort) values
  ('annual', 'Annual leave', 'إجازة سنوية', '年次休暇', true, 10),
  ('sick', 'Sick leave', 'إجازة مرضية', '病気休暇', false, 20),
  ('emergency', 'Emergency leave', 'إجازة اضطرارية', '緊急休暇', false, 30),
  ('unpaid', 'Unpaid leave', 'إجازة بدون راتب', '無給休暇', false, 40),
  ('business_trip', 'Business trip', 'انتداب', '出張', false, 50),
  ('other', 'Other', 'أخرى', 'その他', false, 90)
on conflict (code) do nothing;
grant select, insert, update, delete on public.leave_types to authenticated;

alter table public.leave_requests drop constraint if exists leave_requests_kind_check;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'leave_requests_kind_fk') then
    alter table public.leave_requests add constraint leave_requests_kind_fk foreign key (kind) references public.leave_types(code) on update cascade;
  end if;
end $$;

create or replace function public.public_leave_types() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('code', code, 'en', name_en, 'ar', name_ar, 'ja', name_ja, 'deducts', deducts_balance) order by sort, name_en), '[]'::jsonb)
  from public.leave_types where active
$$;
revoke all on function public.public_leave_types() from public;
grant execute on function public.public_leave_types() to anon, authenticated;

-- approvers, edited by HR in Settings
insert into public.settings (key, value) values
  ('approvers_review', '[{"name":"Noriko Kita","email":"kita-noriko@marubeni.com"},{"name":"Mizunoya","email":"mizunoya-h@marubeni.com"}]'::jsonb),
  ('approvers_gm', '[{"name":"Toyoda","email":"toyoda-a@marubeni.com"}]'::jsonb),
  ('leave_gm_step', 'false'::jsonb),
  ('exec_link_key', to_jsonb(encode(gen_random_bytes(16), 'hex')))
on conflict (key) do nothing;

create table if not exists public.approval_tokens (
  token text primary key default encode(gen_random_bytes(24), 'hex'),
  request_id uuid not null references public.leave_requests(id) on delete cascade,
  stage text not null,
  name text,
  email text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '21 days',
  used_at timestamptz
);
alter table public.approval_tokens enable row level security;
revoke all on public.approval_tokens from anon, authenticated;

-- balance counts the types that deduct
create or replace function public.leave_balance_of(emp uuid, yr int default null, exclude uuid default null) returns jsonb
language sql stable security definer set search_path = public as $$
  with e as (select * from public.employees where id = emp),
  y as (select coalesce(yr, extract(year from (now() at time zone 'Asia/Riyadh'))::int) as y),
  k as (select code from public.leave_types where deducts_balance)
  select jsonb_build_object(
    'entitlement', case when (select hire_date from e) is not null and (select hire_date from e) <= make_date((select y from y), 12, 31) - interval '5 years' then 30 else 21 end,
    'carry', coalesce((select annual_leave_carry from e), 0),
    'used', coalesce((select sum(days) from public.leave_requests l where l.employee_id = emp and l.kind in (select code from k) and l.status = 'approved'
                      and extract(year from l.start_date) = (select y from y) and (exclude is null or l.id <> exclude)), 0),
    'pending', coalesce((select sum(days) from public.leave_requests l where l.employee_id = emp and l.kind in (select code from k) and l.status like 'pending%'
                      and extract(year from l.start_date) = (select y from y) and (exclude is null or l.id <> exclude)), 0)
  )
$$;
revoke all on function public.leave_balance_of(uuid, int, uuid) from public, anon;
grant execute on function public.leave_balance_of(uuid, int, uuid) to authenticated;

-- moves a request one step (no permission checks here; callers check)
create or replace function public.leave_move(req uuid, approve boolean, reason text, who text, actor text) returns text
language plpgsql security definer set search_path = public as $$
declare
  r public.leave_requests;
  nxt text;
  mgr_step boolean := coalesce((select (value #>> '{}')::boolean from public.settings where key = 'leave_manager_step'), false);
  gm_step boolean := coalesce((select (value #>> '{}')::boolean from public.settings where key = 'leave_gm_step'), false);
  has_mgr boolean;
  bal numeric;
begin
  select * into r from public.leave_requests where id = req for update;
  if not found then raise exception 'Request not found'; end if;
  if r.status not like 'pending%' then raise exception 'This request is already decided'; end if;
  select manager_id is not null into has_mgr from public.employees where id = r.employee_id;
  if approve then
    nxt := case r.status
      when 'pending_hr' then 'pending_reviewer'
      when 'pending_reviewer' then case when mgr_step and has_mgr then 'pending_manager' when gm_step then 'pending_gm' else 'approved' end
      when 'pending_manager' then case when gm_step then 'pending_gm' else 'approved' end
      else 'approved' end;
  else
    if coalesce(btrim(reason), '') = '' then raise exception 'A rejection needs a reason'; end if;
    nxt := 'rejected';
  end if;
  if nxt = 'approved' and exists (select 1 from public.leave_types where code = r.kind and deducts_balance) then
    select (b->>'entitlement')::numeric + (b->>'carry')::numeric - (b->>'used')::numeric into bal
    from (select public.leave_balance_of(r.employee_id, extract(year from r.start_date)::int, r.id) b) q;
  end if;
  perform set_config('hr.bypass', 'on', true);
  update public.leave_requests set
    balance_before = case when bal is not null then bal else balance_before end,
    balance_after = case when bal is not null then bal - r.days else balance_after end,
    status = nxt,
    rejection_reason = case when approve then rejection_reason else btrim(reason) end,
    rejected_stage = case when approve then rejected_stage else r.status end,
    history = history || jsonb_build_array(jsonb_build_object('at', now(), 'by', who, 'role', actor, 'from', r.status, 'to', nxt, 'note', nullif(btrim(coalesce(reason, '')), '')))
  where id = req;
  perform set_config('hr.bypass', 'off', true);
  return nxt;
end $$;
revoke all on function public.leave_move(uuid, boolean, text, text, text) from public, anon, authenticated;

create or replace function public.leave_decide(req uuid, approve boolean, reason text default null) returns text
language plpgsql security definer set search_path = public as $$
declare
  st text;
  me text := coalesce(public.my_role(), '');
  who text;
begin
  select status into st from public.leave_requests where id = req;
  if st is null then raise exception 'Request not found'; end if;
  if not (me in ('admin', 'hr')
      or (st = 'pending_reviewer' and me = 'reviewer')
      or (st = 'pending_manager' and public.is_manager_of((select employee_id from public.leave_requests where id = req)))
      or (st = 'pending_gm' and me = 'gm')) then
    raise exception 'This approval step is not yours';
  end if;
  select coalesce(full_name, email) into who from public.profiles where id = auth.uid();
  return public.leave_move(req, approve, reason, who, me);
end $$;
revoke all on function public.leave_decide(uuid, boolean, text) from public, anon;
grant execute on function public.leave_decide(uuid, boolean, text) to authenticated;

-- approval page (no account): view and decide with the emailed link
create or replace function public.decide_view(t text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  k public.approval_tokens; r public.leave_requests; e public.employees; lt public.leave_types;
begin
  select * into k from public.approval_tokens where token = t;
  if not found then return jsonb_build_object('error', 'invalid'); end if;
  select * into r from public.leave_requests where id = k.request_id;
  if not found then return jsonb_build_object('error', 'invalid'); end if;
  select * into e from public.employees where id = r.employee_id;
  select * into lt from public.leave_types where code = r.kind;
  return jsonb_build_object(
    'state', case when k.used_at is not null or r.status <> k.stage then 'done' when k.expires_at < now() then 'expired' else 'open' end,
    'approver', coalesce(k.name, k.email), 'stage', k.stage,
    'name_en', e.full_name_en, 'name_ar', e.full_name_ar, 'title', e.job_title, 'department', e.department, 'emp_no', e.emp_no,
    'kind', r.kind, 'kind_en', coalesce(lt.name_en, r.kind), 'kind_ar', coalesce(lt.name_ar, lt.name_en, r.kind), 'kind_ja', coalesce(lt.name_ja, lt.name_en, r.kind),
    'start', r.start_date, 'end', r.end_date, 'days', r.days, 'destination', r.destination, 'scope', r.trip_scope,
    'notes', r.notes, 'status', r.status, 'reason', r.rejection_reason, 'attachment', r.attachment_path,
    'balance', case when coalesce(lt.deducts_balance, false) then public.leave_balance_of(r.employee_id, extract(year from r.start_date)::int, r.id) end,
    'history', r.history);
end $$;
revoke all on function public.decide_view(text) from public;
grant execute on function public.decide_view(text) to anon, authenticated;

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
  nxt := public.leave_move(k.request_id, approve, left(comment, 2000), coalesce(k.name, k.email), case when k.stage = 'pending_gm' then 'gm' else 'reviewer' end);
  update public.approval_tokens set used_at = now() where request_id = k.request_id and stage = k.stage and used_at is null;
  return jsonb_build_object('ok', true, 'status', nxt);
end $$;
revoke all on function public.decide_submit(text, boolean, text) from public;
grant execute on function public.decide_submit(text, boolean, text) to anon, authenticated;

-- the approver can open the attached form while the link is valid
create or replace function public.token_file_ok(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.approval_tokens k join public.leave_requests r on r.id = k.request_id
                 where r.attachment_path = p and k.used_at is null and k.expires_at > now())
$$;
revoke all on function public.token_file_ok(text) from public;
grant execute on function public.token_file_ok(text) to anon, authenticated;
drop policy if exists lf_token_read on storage.objects;
create policy lf_token_read on storage.objects for select to anon using (bucket_id = 'leave-forms' and public.token_file_ok(name));

-- public employee picker and submit accept the editable types
create or replace function public.regen_exec_link() returns text
language plpgsql security definer set search_path = public as $$
declare k text := encode(gen_random_bytes(16), 'hex');
begin
  if not public.is_hr() then raise exception 'Not allowed'; end if;
  insert into public.settings (key, value) values ('exec_link_key', to_jsonb(k)) on conflict (key) do update set value = excluded.value;
  return k;
end $$;
revoke all on function public.regen_exec_link() from public, anon;
grant execute on function public.regen_exec_link() to authenticated;

create or replace function public.submit_leave_public(
  p_employee uuid, p_kind text, p_start date, p_end date, p_attachment text,
  p_destination text default null, p_trip_scope text default null, p_notes text default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  e public.employees;
  recent int;
  d numeric;
  code text;
begin
  select count(*) into recent from public.public_attempts where at > now() - interval '10 minutes';
  if recent >= 30 then return jsonb_build_object('error', 'locked'); end if;
  insert into public.public_attempts (ok) values (true);

  select * into e from public.employees where id = p_employee and status <> 'terminated';
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if not exists (select 1 from public.leave_types where code = p_kind and active) then return jsonb_build_object('error', 'bad_kind'); end if;
  if p_start is null or p_end is null or p_end < p_start or p_end - p_start > 120 then return jsonb_build_object('error', 'bad_dates'); end if;
  if coalesce(p_attachment, '') not like 'incoming/%' then return jsonb_build_object('error', 'need_file'); end if;

  if p_kind = 'business_trip' or coalesce((select value #>> '{}' from public.settings where key = 'leave_count'), 'workdays') = 'calendar' then
    d := (p_end - p_start) + 1;
  else
    d := public.count_workdays(p_start, p_end);
  end if;

  perform set_config('hr.bypass', 'on', true);
  insert into public.leave_requests (employee_id, kind, start_date, end_date, days, destination, trip_scope, notes,
    status, submitted_via, attachment_path, created_by, history)
  values (e.id, p_kind, p_start, p_end, d,
    case when p_kind = 'business_trip' then left(p_destination, 200) end,
    case when p_kind = 'business_trip' and p_trip_scope in ('domestic','international') then p_trip_scope end,
    left(p_notes, 2000), 'pending_hr', 'link', p_attachment, null,
    jsonb_build_array(jsonb_build_object('at', now(), 'by', e.full_name_en, 'role', 'employee', 'from', null, 'to', 'pending_hr')))
  returning tracking_code into code;
  perform set_config('hr.bypass', 'off', true);
  return jsonb_build_object('code', code, 'days', d, 'name_en', e.full_name_en, 'name_ar', e.full_name_ar, 'has_email', e.email is not null);
end $$;

revoke all on function public.submit_leave_public(uuid, text, date, date, text, text, text, text) from public;
grant execute on function public.submit_leave_public(uuid, text, date, date, text, text, text, text) to anon, authenticated;

create or replace function public.exec_summary(pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  h text;
  fails int;
  td date := (now() at time zone 'Asia/Riyadh')::date;
  wk int[];
  cyc_day int;
  cs date;
  ce date;
  res jsonb;
begin
  select count(*) into fails from public.exec_attempts where not ok and at > now() - interval '15 minutes';
  if fails >= 30 then return jsonb_build_object('error', 'locked'); end if;

  if coalesce(pass, '') = '' or pass is distinct from (select value #>> '{}' from public.settings where key = 'exec_link_key') then
    select pass_hash into h from public.exec_access where id = 1;
    if h is null or crypt(coalesce(pass, ''), h) <> h then
      insert into public.exec_attempts (ok) values (false);
      return jsonb_build_object('error', 'invalid');
    end if;
  end if;
  delete from public.exec_attempts where at < now() - interval '2 days';

  select coalesce(array(select jsonb_array_elements_text(value)::int from public.settings where key = 'weekend'), array[5,6]) into wk;
  select coalesce((select (value #>> '{}')::int from public.settings where key = 'cycle_day'), 15) into cyc_day;
  if extract(day from td) >= cyc_day then cs := make_date(extract(year from td)::int, extract(month from td)::int, cyc_day);
  else cs := (make_date(extract(year from td)::int, extract(month from td)::int, cyc_day) - interval '1 month')::date; end if;
  ce := (cs + interval '1 month' - interval '1 day')::date;

  with act as (
    select * from public.employees where status <> 'terminated'
  ),
  days as (
    select d::date as d from generate_series(cs, td - 1, interval '1 day') d
    where not (extract(dow from d)::int = any (wk))
      and d::date not in (select day from public.holidays)
  ),
  leave_days as (
    select l.employee_id, g::date as d from public.leave_requests l,
      generate_series(l.start_date, l.end_date, interval '1 day') g
    where l.status = 'approved'
  ),
  exp as (
    select a.id as employee_id, a.department, dd.d from act a cross join days dd
    where (a.hire_date is null or dd.d >= a.hire_date)
      and not exists (select 1 from leave_days ld where ld.employee_id = a.id and ld.d = dd.d)
  ),
  pres as (
    select e.employee_id, e.department, e.d,
      exists (select 1 from public.attendance t where t.employee_id = e.employee_id and t.work_date = e.d and (t.check_in is not null or t.remote_start is not null)) as present
    from exp e
  )
  select jsonb_build_object(
    'generated_at', now(),
    'today', td,
    'cycle', jsonb_build_object('start', cs, 'end', ce),
    'modules', coalesce((select value from public.settings where key = 'modules'), '{}'::jsonb),
    'headcount', (select count(*) from act),
    'payroll', (select coalesce(sum(basic_salary + housing_allowance + other_allowance), 0) from act),
    'attendance', jsonb_build_object('expected', (select count(*) from pres), 'present', (select count(*) from pres where present)),
    'departments', coalesce((select jsonb_agg(x order by x->>'n' desc) from (
        select jsonb_build_object(
          'name', coalesce(a.department, ''),
          'n', count(*),
          'payroll', sum(a.basic_salary + a.housing_allowance + a.other_allowance),
          'expected', (select count(*) from pres p where coalesce(p.department, '') = coalesce(a.department, '')),
          'present', (select count(*) from pres p where coalesce(p.department, '') = coalesce(a.department, '') and p.present),
          'violations', (select count(*) from public.violations v join public.employees e2 on e2.id = v.employee_id
                         where v.status <> 'cancelled' and v.date_from > td - 180 and coalesce(e2.department, '') = coalesce(a.department, ''))
        ) x from act a group by a.department) q), '[]'::jsonb),
    'away', coalesce((select jsonb_agg(jsonb_build_object(
        'name_en', e.full_name_en, 'name_ar', e.full_name_ar, 'title', e.job_title, 'department', e.department,
        'kind', l.kind, 'start', l.start_date, 'end', l.end_date, 'days', l.days,
        'destination', l.destination, 'scope', l.trip_scope, 'per_diem', l.per_diem, 'status', l.status) order by l.start_date)
      from public.leave_requests l join public.employees e on e.id = l.employee_id
      where l.status in ('approved','pending_hr','pending_reviewer','pending_manager','pending_gm')
        and l.end_date >= td - 7 and l.start_date <= td + 45), '[]'::jsonb),
    'pending', jsonb_build_object(
      'hr', (select count(*) from public.leave_requests where status = 'pending_hr'),
      'reviewer', (select count(*) from public.leave_requests where status = 'pending_reviewer'),
      'manager', (select count(*) from public.leave_requests where status = 'pending_manager'),
      'gm', (select count(*) from public.leave_requests where status = 'pending_gm'),
      'violations_gm', (select count(*) from public.violations where status = 'gm'),
      'letters_gm', (select count(*) from public.letters where status = 'gm')),
    'trips_month', jsonb_build_object(
      'count', (select count(*) from public.leave_requests where kind = 'business_trip' and status not in ('rejected','cancelled') and date_trunc('month', start_date) = date_trunc('month', td)),
      'per_diem', (select coalesce(sum(per_diem), 0) from public.leave_requests where kind = 'business_trip' and status not in ('rejected','cancelled') and date_trunc('month', start_date) = date_trunc('month', td)),
      'international', (select count(*) from public.leave_requests where kind = 'business_trip' and trip_scope = 'international' and status not in ('rejected','cancelled') and date_trunc('month', start_date) = date_trunc('month', td))),
    'leave_months', coalesce((select jsonb_agg(jsonb_build_object('m', to_char(m, 'YYYY-MM'),
        'leave', (select coalesce(sum(days), 0) from public.leave_requests where status = 'approved' and kind <> 'business_trip' and date_trunc('month', start_date) = m),
        'trips', (select coalesce(sum(days), 0) from public.leave_requests where status = 'approved' and kind = 'business_trip' and date_trunc('month', start_date) = m),
        'violations', (select count(*) from public.violations where status <> 'cancelled' and date_trunc('month', date_from) = m)) order by m)
      from generate_series(date_trunc('month', td) - interval '5 months', date_trunc('month', td), interval '1 month') m), '[]'::jsonb),
    'leave_days_year', (select coalesce(sum(days), 0) from public.leave_requests where status = 'approved' and kind <> 'business_trip' and extract(year from start_date) = extract(year from td)),
    'contracts', coalesce((select jsonb_agg(jsonb_build_object('name_en', full_name_en, 'name_ar', full_name_ar, 'title', job_title, 'end', contract_end) order by contract_end)
      from act where contract_end is not null and contract_end <= td + 90), '[]'::jsonb),
    'violations_cycle', (select count(*) from public.violations where status <> 'cancelled' and date_from between cs and ce),
    'present_today', (select count(*) from act a where not (extract(dow from td)::int = any (wk)) and td not in (select day from public.holidays)
        and not exists (select 1 from public.leave_requests l where l.employee_id = a.id and l.status = 'approved' and td between l.start_date and l.end_date)),
    'workday_today', not (extract(dow from td)::int = any (wk)) and td not in (select day from public.holidays),
    'leave_types', public.public_leave_types(),
    'requests', coalesce((select jsonb_agg(jsonb_build_object('name_en', e.full_name_en, 'name_ar', e.full_name_ar, 'department', e.department,
        'kind', l.kind, 'start', l.start_date, 'end', l.end_date, 'days', l.days, 'status', l.status, 'destination', l.destination) order by l.start_date desc)
      from public.leave_requests l join public.employees e on e.id = l.employee_id
      where l.start_date >= td - 400), '[]'::jsonb)
  ) into res;
  return res;
end $$;

revoke all on function public.exec_summary(text) from public;
grant execute on function public.exec_summary(text) to anon, authenticated;

drop function if exists public.mail_leave(text, text, public.leave_requests, public.employees);
create or replace function public.mail_leave(to_addr text, kind text, r public.leave_requests, e public.employees, p_link text default null, p_copy boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare
  app text := nullif((select value #>> '{}' from public.settings where key = 'app_url'), '');
  base text;
  trip boolean := r.kind = 'business_trip';
  kind_en text := coalesce((select name_en from public.leave_types where code = r.kind), initcap(replace(r.kind, '_', ' ')));
  kind_ar text := coalesce((select coalesce(name_ar, name_en) from public.leave_types where code = r.kind), r.kind);
  deducts boolean := coalesce((select deducts_balance from public.leave_types where code = r.kind), false);
  stage_en text := case coalesce(r.rejected_stage, '') when 'pending_hr' then 'HR' when 'pending_reviewer' then 'Review' when 'pending_manager' then 'Direct manager' when 'pending_gm' then 'General Manager' else '' end;
  stage_ar text := case coalesce(r.rejected_stage, '') when 'pending_hr' then 'الموارد البشرية' when 'pending_reviewer' then 'المراجعة' when 'pending_manager' then 'المدير المباشر' when 'pending_gm' then 'المدير العام' else '' end;
  name_ar text := coalesce(nullif(e.full_name_ar, ''), e.full_name_en);
  subj text; title_en text; title_ar text; sub_en text; sub_ar text;
  tone text; tone_soft text; badge_en text; badge_ar text; icon text;
  link text; link_en text; link_ar text;
  steps text[]; labels_en text[]; labels_ar text[];
  cur int := 0; rej int := 0; i int;
  dot text; dcol text; lcol text; track text := ''; line text;
  extra text := ''; logo text; html text;
begin
  if to_addr is null or btrim(to_addr) = '' then return; end if;
  if coalesce((select (value #>> '{}')::boolean from public.settings where key = 'email_enabled'), true) = false then return; end if;
  base := case when app is null then null else regexp_replace(app, '/+$', '') end;
  logo := case when base is null
    then '<span style="font-family:Arial Black,Arial,sans-serif;font-size:26px;font-weight:900;color:#C8102E;letter-spacing:-.5px">Marubeni</span>'
    else '<img src="' || base || '/marubeni-logo.png" alt="Marubeni" width="170" style="display:block;width:170px;height:auto;border:0">' end;

  -- who acts next, and the message
  if kind in ('result_approved', 'result_rejected') then
    link := case when base is null then null else base || '/request.html?track=' || r.tracking_code end;
    link_en := 'Track your request'; link_ar := 'تابع طلبك';
  else
    link := case when base is null then null else base || '/index.html#/leave?req=' || r.id end;
    link_en := case when kind in ('new', 'your_turn') then 'Review the request' else 'Open the request' end;
    link_ar := case when kind in ('new', 'your_turn') then 'مراجعة الطلب' else 'فتح الطلب' end;
  end if;

  if p_link is not null then
    link := p_link;
    link_en := 'Review and decide'; link_ar := 'مراجعة واتخاذ القرار';
  end if;

  if kind = 'decide' then
    subj := '⏳ Your decision is needed: ' || kind_en || ', ' || e.full_name_en;
    title_en := 'Your decision is needed'; title_ar := 'الطلب بانتظار قرارك';
    sub_en := 'HR has approved this request. Please review it and approve or reject it with your comment.';
    sub_ar := 'اعتمدت الموارد البشرية هذا الطلب. نرجو مراجعته واعتماده أو رفضه مع ملاحظتك.';
    tone := '#B86E00'; tone_soft := '#FFF4E0'; badge_en := 'Action needed'; badge_ar := 'بانتظارك'; icon := '⏳';
  elsif kind = 'new' then
    subj := '📝 New ' || lower(kind_en) || ' request: ' || e.full_name_en;
    title_en := 'New ' || lower(kind_en) || ' request'; title_ar := 'طلب ' || kind_ar || ' جديد';
    sub_en := e.full_name_en || ' submitted a request. It is waiting for HR review.';
    sub_ar := name_ar || ' قدّم طلب، وهو بانتظار مراجعة الموارد البشرية.';
    tone := '#1F5FBF'; tone_soft := '#E8F0FC'; badge_en := 'New'; badge_ar := 'جديد'; icon := '📝';
  elsif kind = 'your_turn' then
    subj := '⏳ Your approval is needed: ' || kind_en || ', ' || e.full_name_en;
    title_en := 'Your approval is needed'; title_ar := 'الطلب بانتظار قرارك';
    sub_en := 'This request passed the previous step. Please approve or reject it.';
    sub_ar := 'الطلب اجتاز المرحلة السابقة، نرجو اعتماده أو رفضه.';
    tone := '#B86E00'; tone_soft := '#FFF4E0'; badge_en := 'Action needed'; badge_ar := 'بانتظارك'; icon := '⏳';
  elsif kind = 'result_approved' then
    subj := '✅ Approved: your ' || lower(kind_en) || ' request';
    title_en := 'Your request is approved'; title_ar := 'تم اعتماد طلبك';
    sub_en := 'Dear ' || e.full_name_en || ', all approvals are complete.';
    sub_ar := 'عزيزي ' || name_ar || '، اكتملت جميع الموافقات على طلبك.';
    tone := '#0F8A5F'; tone_soft := '#E6F5EE'; badge_en := 'Approved'; badge_ar := 'معتمد'; icon := '✅';
  elsif kind = 'result_rejected' then
    subj := '❌ Not approved: your ' || lower(kind_en) || ' request';
    title_en := 'Your request was not approved'; title_ar := 'لم يتم اعتماد طلبك';
    sub_en := 'Dear ' || e.full_name_en || ', your request was not approved at the ' || stage_en || ' step.';
    sub_ar := 'عزيزي ' || name_ar || '، لم يعتمد طلبك في مرحلة ' || stage_ar || '.';
    tone := '#C8102E'; tone_soft := '#FCEBED'; badge_en := 'Not approved'; badge_ar := 'مرفوض'; icon := '❌';
  else
    subj := case r.status when 'approved' then '✅ ' when 'rejected' then '❌ ' else '🔄 ' end
      || kind_en || ', ' || e.full_name_en || ': ' || case r.status
      when 'pending_reviewer' then 'approved by HR, now with the reviewer'
      when 'pending_manager' then 'now with the direct manager'
      when 'pending_gm' then 'now with the General Manager'
      when 'approved' then 'fully approved'
      when 'rejected' then 'not approved at ' || stage_en
      when 'cancelled' then 'cancelled'
      else replace(r.status, '_', ' ') end;
    title_en := case r.status when 'approved' then 'Final decision: approved' when 'rejected' then 'Final decision: not approved' else 'Request update' end;
    title_ar := case r.status when 'approved' then 'القرار النهائي: معتمد' when 'rejected' then 'القرار النهائي: مرفوض' else 'تحديث على الطلب' end;
    sub_en := 'The request of ' || e.full_name_en || ' moved to a new step.';
    sub_ar := 'طلب ' || name_ar || ' انتقل لمرحلة جديدة.';
    if r.status = 'approved' then
      tone := '#0F8A5F'; tone_soft := '#E6F5EE'; badge_en := 'Approved'; badge_ar := 'معتمد'; icon := '✅';
      sub_en := 'All approvals are complete for the request of ' || e.full_name_en || '.';
      sub_ar := 'اكتملت جميع الموافقات على طلب ' || name_ar || '.';
    elsif r.status = 'rejected' then
      tone := '#C8102E'; tone_soft := '#FCEBED'; badge_en := 'Not approved'; badge_ar := 'مرفوض'; icon := '❌';
      sub_en := 'The request of ' || e.full_name_en || ' was not approved at the ' || stage_en || ' step.';
      sub_ar := 'طلب ' || name_ar || ' لم يعتمد في مرحلة ' || stage_ar || '.';
    elsif r.status = 'cancelled' then
      tone := '#6B7280'; tone_soft := '#EEF0F3'; badge_en := 'Cancelled'; badge_ar := 'ملغى'; icon := '⛔';
    else
      tone := '#7A4FD1'; tone_soft := '#F3EEFF'; badge_en := 'In progress'; badge_ar := 'قيد الإجراء'; icon := '🔄';
    end if;
  end if;

  -- approval path tracker
  steps := array['pending_hr', 'pending_reviewer'];
  labels_en := array['HR', 'Review'];
  labels_ar := array['الموارد البشرية', 'المراجعة'];
  if coalesce((select (value #>> '{}')::boolean from public.settings where key = 'leave_manager_step'), false) and e.manager_id is not null then
    steps := steps || 'pending_manager'::text; labels_en := labels_en || 'Manager'::text; labels_ar := labels_ar || 'المدير المباشر'::text;
  end if;
  steps := steps || 'pending_gm'::text; labels_en := labels_en || 'GM'::text; labels_ar := labels_ar || 'المدير العام'::text;
  cur := coalesce(array_position(steps, r.status), 0);
  if r.status = 'approved' then cur := array_length(steps, 1) + 1; end if;
  if r.status = 'rejected' then rej := coalesce(array_position(steps, r.rejected_stage), 0); end if;

  for i in 1 .. array_length(steps, 1) loop
    if r.status = 'rejected' and i = rej then dot := '&#10005;'; dcol := '#C8102E'; lcol := '#C8102E';
    elsif r.status = 'rejected' and i > rej then dot := i::text; dcol := '#D7DAE0'; lcol := '#9AA0AA';
    elsif r.status = 'rejected' and i < rej then dot := '&#10003;'; dcol := '#0F8A5F'; lcol := '#0F8A5F';
    elsif i < cur then dot := '&#10003;'; dcol := '#0F8A5F'; lcol := '#0F8A5F';
    elsif i = cur then dot := i::text; dcol := '#E6A100'; lcol := '#B86E00';
    else dot := i::text; dcol := '#D7DAE0'; lcol := '#9AA0AA'; end if;
    line := case when i < array_length(steps, 1) then
      '<td style="padding:0 4px"><div style="height:3px;background:' || case when i < cur and r.status <> 'rejected' or (r.status = 'rejected' and i < rej) then '#0F8A5F' else '#E3E5EA' end || ';border-radius:3px;min-width:24px"></div></td>' else '' end;
    track := track || '<td align="center" style="vertical-align:top;width:70px">'
      || '<div style="width:34px;height:34px;line-height:34px;border-radius:50%;background:' || dcol || ';color:#fff;font-weight:700;font-size:15px;margin:0 auto">' || dot || '</div>'
      || '<div style="font-size:12px;font-weight:700;color:' || lcol || ';margin-top:6px">' || labels_en[i] || '</div>'
      || '<div style="font-size:11px;color:' || lcol || ';direction:rtl">' || labels_ar[i] || '</div></td>' || line;
  end loop;

  -- extras: balance, trip details, reason
  if deducts and r.status = 'approved' and r.balance_after is not null then
    extra := extra || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 0"><tr>'
      || '<td style="background:#E6F5EE;border-radius:14px;padding:16px 18px"><div style="font-size:12px;color:#0F8A5F;font-weight:700;letter-spacing:.3px">REMAINING BALANCE <span style="float:right;direction:rtl">الرصيد المتبقي</span></div>'
      || '<div style="font-size:34px;font-weight:800;color:#0B6B4A;margin-top:4px">' || r.balance_after || ' <span style="font-size:15px;font-weight:600">days / يوم</span></div>'
      || case when r.balance_before is not null then '<div style="font-size:12px;color:#3A6B58">Before this request / قبل الطلب: ' || r.balance_before || '</div>' else '' end
      || '</td></tr></table>';
  end if;
  if r.status <> 'rejected' and coalesce(r.history -> -1 ->> 'note', '') <> '' then
    extra := extra || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 0"><tr>'
      || '<td style="background:#F3EEFF;border-left:4px solid #7A4FD1;border-radius:10px;padding:14px 16px">'
      || '<div style="font-size:12px;font-weight:700;color:#5B3AA8">💬 COMMENT FROM ' || upper(public.h(coalesce(r.history -> -1 ->> 'by', ''))) || ' <span style="float:right;direction:rtl">ملاحظة</span></div>'
      || '<div style="font-size:15px;color:#2E1F57;margin-top:6px;line-height:1.6">' || public.h(r.history -> -1 ->> 'note') || '</div></td></tr></table>';
  end if;
  if r.status = 'rejected' and r.rejection_reason is not null then
    extra := extra || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 0"><tr>'
      || '<td style="background:#FCEBED;border-left:4px solid #C8102E;border-radius:10px;padding:14px 16px">'
      || '<div style="font-size:12px;font-weight:700;color:#9E0B23">REASON' || coalesce(' . ' || upper(public.h(nullif(r.history -> -1 ->> 'by', ''))), '') || ' <span style="float:right;direction:rtl">السبب</span></div>'
      || '<div style="font-size:15px;color:#5A0715;margin-top:6px;line-height:1.6">' || public.h(r.rejection_reason) || '</div></td></tr></table>';
  end if;

  html := '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#F1F2F6">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1F2F6"><tr><td align="center" style="padding:28px 12px">'
    || '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;font-family:Segoe UI,Arial,Helvetica,sans-serif;color:#15171C;box-shadow:0 6px 24px rgba(16,24,40,.08)">'
    -- brand bar
    || '<tr><td style="height:6px;background:#C8102E;background-image:linear-gradient(90deg,#C8102E,#E0405F,#7A4FD1)"></td></tr>'
    || '<tr><td style="padding:22px 28px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
    || '<td>' || logo || '</td>'
    || '<td align="right" style="font-size:12px;color:#6B7280;line-height:1.5"><b style="color:#C8102E;font-size:13px">HR OS</b><br>Riyadh Branch</td>'
    || '</tr></table></td></tr>'
    -- hero
    || '<tr><td style="padding:6px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
    || '<td style="background:' || tone_soft || ';border-radius:16px;padding:22px 22px 20px">'
    || '<span style="display:inline-block;background:' || tone || ';color:#fff;font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px">' || icon || '&nbsp; ' || badge_en || ' . ' || badge_ar || '</span>'
    || '<div style="font-size:24px;font-weight:800;margin:14px 0 4px;color:#15171C">' || title_en || '</div>'
    || '<div style="font-size:20px;font-weight:800;direction:rtl;text-align:right;color:#15171C;font-family:Tahoma,Arial,sans-serif">' || title_ar || '</div>'
    || '<div style="font-size:14px;color:#3A3F4A;margin-top:10px;line-height:1.6">' || public.h(sub_en) || '</div>'
    || '<div style="font-size:14px;color:#3A3F4A;direction:rtl;text-align:right;line-height:1.7;font-family:Tahoma,Arial,sans-serif">' || public.h(sub_ar) || '</div>'
    || '</td></tr></table></td></tr>'
    -- tracker
    || '<tr><td style="padding:22px 28px 6px"><div style="font-size:11px;font-weight:700;color:#9AA0AA;letter-spacing:.6px;margin-bottom:12px">APPROVAL PATH <span style="float:right;direction:rtl">مسار الموافقة</span></div>'
    || '<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr>' || track || '</tr></table></td></tr>'
    -- details
    || '<tr><td style="padding:18px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #ECEEF2;border-radius:14px;font-size:14px">'
    || '<tr><td style="padding:12px 16px;color:#6B7280;border-bottom:1px solid #ECEEF2;width:38%">Employee<br><span style="font-size:12px">الموظف</span></td><td style="padding:12px 16px;border-bottom:1px solid #ECEEF2"><b>' || public.h(e.full_name_en) || '</b>' || case when e.full_name_ar is not null then '<br><span style="direction:rtl">' || public.h(e.full_name_ar) || '</span>' else '' end || '</td></tr>'
    || '<tr><td style="padding:12px 16px;color:#6B7280;border-bottom:1px solid #ECEEF2">Type<br><span style="font-size:12px">النوع</span></td><td style="padding:12px 16px;border-bottom:1px solid #ECEEF2">' || case when r.kind = 'business_trip' then '✈️ ' else '🌴 ' end || kind_en || '<br><span style="direction:rtl">' || kind_ar || '</span></td></tr>'
    || '<tr><td style="padding:12px 16px;color:#6B7280;' || case when r.destination is not null then 'border-bottom:1px solid #ECEEF2' else '' end || '">Dates<br><span style="font-size:12px">التاريخ</span></td><td style="padding:12px 16px;' || case when r.destination is not null then 'border-bottom:1px solid #ECEEF2' else '' end || '"><b>' || to_char(r.start_date, 'DD Mon YYYY') || '</b> &rarr; <b>' || to_char(r.end_date, 'DD Mon YYYY') || '</b><br><span style="color:#6B7280">' || r.days || ' days / يوم</span></td></tr>'
    || case when r.destination is not null then '<tr><td style="padding:12px 16px;color:#6B7280">Destination<br><span style="font-size:12px">الوجهة</span></td><td style="padding:12px 16px">📍 ' || public.h(r.destination) || '</td></tr>' else '' end
    || '</table>' || extra || '</td></tr>'
    -- button
    || case when link is null then '' else
       '<tr><td align="center" style="padding:26px 28px 6px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#C8102E" style="border-radius:12px;background:#C8102E;background-image:linear-gradient(135deg,#C8102E,#E0405F)">'
       || '<a href="' || link || '" style="display:inline-block;padding:14px 30px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px">' || link_en || ' &nbsp;|&nbsp; ' || link_ar || ' &rarr;</a>'
       || '</td></tr></table></td></tr>' end
    -- footer
    || '<tr><td style="padding:26px 28px 24px"><div style="height:1px;background:#ECEEF2;margin-bottom:16px"></div>'
    || '<div style="font-size:12px;color:#9AA0AA;line-height:1.7;text-align:center">Marubeni Corporation . Riyadh Branch<br>'
    || 'This is an automated message from HR OS. Please do not reply.<br><span style="direction:rtl">رسالة تلقائية من نظام الموارد البشرية، نرجو عدم الرد عليها.</span><br>'
    || '<span style="color:#B8BCC4">Developed by Khadijah Kinanah . تطوير: خديجة كنانة</span></div></td></tr>'
    || '</table></td></tr></table></body></html>';

  if p_copy then subj := 'Copy / نسخة: ' || subj; end if;
  insert into public.email_outbox (to_email, subject, body_html) values (btrim(to_addr), subj, html);
end $$;

revoke execute on function public.mail_leave(text, text, public.leave_requests, public.employees, text, boolean) from public, anon, authenticated;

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

  -- HR follows every step; the final result reaches HR as a copy of the employee's email
  if not (final and coalesce(btrim(e.email), '') <> '') then
    for x in select r.email from public.role_recipients(array['admin','hr']) r where r.email is not null loop
      perform public.mail_leave(x.email, case when tg_op = 'INSERT' then 'new' else 'update' end, new, e);
    end loop;
  end if;

  -- approvers without accounts get a personal decision link
  if new.status in ('pending_reviewer', 'pending_gm') then
    for a in select * from jsonb_array_elements(coalesce((select value from public.settings where key = case when new.status = 'pending_gm' then 'approvers_gm' else 'approvers_review' end), '[]'::jsonb)) loop
      continue when coalesce(btrim(a->>'email'), '') = '';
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

  -- the reviewers hear the General Manager's final decision
  if tg_op = 'UPDATE' and final and old.status = 'pending_gm' then
    for a in select * from jsonb_array_elements(coalesce((select value from public.settings where key = 'approvers_review'), '[]'::jsonb)) loop
      continue when coalesce(btrim(a->>'email'), '') = '';
      perform public.mail_leave(a->>'email', 'update', new, e);
    end loop;
  end if;
  return new;
end $$;

drop trigger if exists trg_email_leave on public.leave_requests;
create trigger trg_email_leave after insert or update on public.leave_requests
  for each row execute function public.email_leave();
