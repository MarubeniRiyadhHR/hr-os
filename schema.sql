-- HR OS | Marubeni Riyadh Branch
-- Database schema, access rules and reference data
-- Author: Khadijah Kinanah
-- Run once in Supabase > SQL Editor on an empty project.

create extension if not exists pgcrypto;

-- =========================================================
-- Core tables
-- =========================================================

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  emp_no text unique,
  device_id text,
  full_name_en text not null,
  full_name_ar text,
  job_title text,
  department text,
  nationality text,
  email text,
  phone text,
  manager_id uuid references public.employees(id) on delete set null,
  hire_date date,
  contract_type text not null default 'fixed' check (contract_type in ('fixed','indefinite')),
  contract_end date,
  basic_salary numeric(12,2) not null default 0,
  housing_allowance numeric(12,2) not null default 0,
  other_allowance numeric(12,2) not null default 0,
  status text not null default 'active' check (status in ('active','on_leave','terminated')),
  annual_leave_carry numeric not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'employee' check (role in ('admin','hr','reviewer','gm','manager','employee')),
  employee_id uuid references public.employees(id) on delete set null,
  is_backup boolean not null default false,
  away boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists is_backup boolean not null default false;
alter table public.profiles add column if not exists away boolean not null default false;
alter table public.profiles add column if not exists backup_of uuid references public.profiles(id) on delete set null;
alter table public.profiles add column if not exists delegate_active boolean not null default false;

create table if not exists public.violation_types (
  code int primary key,
  category text not null default 'other' check (category in ('lateness','absence','conduct','other')),
  name_en text not null,
  name_ar text not null,
  name_ja text,
  steps jsonb not null default '[]'::jsonb,
  deduct_absence boolean not null default false,
  deduct_late_minutes boolean not null default false,
  verified boolean not null default false,
  active boolean not null default true
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  work_date date not null,
  check_in time,
  check_out time,
  is_remote boolean not null default false,
  remote_start time,
  remote_end time,
  source text not null default 'manual' check (source in ('device','manual','email')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, work_date)
);

create table if not exists public.violations (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  code int not null references public.violation_types(code),
  date_from date not null,
  date_to date not null,
  late_minutes int not null default 0,
  absent_days int not null default 0,
  occurrence int not null default 1,
  penalty_kind text,
  penalty_value numeric,
  fine_amount numeric(12,2) not null default 0,
  wage_deduction numeric(12,2) not null default 0,
  capped boolean not null default false,
  discovered_on date not null default current_date,
  investigation_on date,
  employee_statement text,
  investigation_notes text,
  status text not null default 'draft' check (status in ('draft','investigation','review','gm','approved','applied','cancelled')),
  notes text,
  history jsonb not null default '[]'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (date_to >= date_from)
);

create table if not exists public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  kind text not null default 'annual' check (kind in ('annual','sick','emergency','unpaid','business_trip','other')),
  start_date date not null,
  end_date date not null,
  days numeric not null default 0,
  destination text,
  purpose text,
  trip_scope text check (trip_scope in ('domestic','international')),
  per_diem_rate numeric(12,2),
  per_diem numeric(12,2),
  ticket_needed boolean not null default false,
  hotel_needed boolean not null default false,
  advance_amount numeric(12,2),
  entered_by_hr boolean not null default false,
  notes text,
  status text not null default 'pending_hr' check (status in ('pending_hr','pending_reviewer','pending_manager','pending_gm','approved','rejected','cancelled')),
  rejection_reason text,
  rejected_stage text,
  submitted_via text not null default 'app' check (submitted_via in ('app','link','hr')),
  tracking_code text unique default encode(gen_random_bytes(6), 'hex'),
  attachment_path text,
  balance_before numeric,
  balance_after numeric,
  history jsonb not null default '[]'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create sequence if not exists public.letter_seq;

create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  ref_no text not null default ('HR-RYD-' || to_char(now(),'YYYY') || '-' || lpad(nextval('public.letter_seq')::text, 4, '0')),
  employee_id uuid not null references public.employees(id) on delete cascade,
  violation_id uuid references public.violations(id) on delete set null,
  kind text not null default 'warning' check (kind in ('warning','investigation','penalty','notice','general')),
  lang text not null default 'ar' check (lang in ('ar','en','ja')),
  subject text,
  body text,
  status text not null default 'draft' check (status in ('draft','review','gm','issued','delivered','refused','cancelled')),
  reviewer_notes text,
  issued_on date,
  delivered_on date,
  witness_name text,
  history jsonb not null default '[]'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.holidays (
  day date primary key,
  name text not null
);

create table if not exists public.settings (
  key text primary key,
  value jsonb not null
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  table_name text not null,
  record_id text,
  action text not null,
  actor uuid default auth.uid(),
  actor_email text,
  at timestamptz not null default now(),
  old_data jsonb,
  new_data jsonb
);

create index if not exists idx_att_emp_date on public.attendance(employee_id, work_date);
create index if not exists idx_vio_emp_date on public.violations(employee_id, date_from);
create index if not exists idx_leave_emp on public.leave_requests(employee_id, start_date);
create index if not exists idx_letters_emp on public.letters(employee_id);
create index if not exists idx_audit_at on public.audit_log(at desc);

-- =========================================================
-- Helper functions
-- =========================================================

-- A backup only gets their role's rights while their main person has switched the backup on.
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select case
    when p.is_backup and not coalesce((select d.delegate_active from public.profiles d where d.id = p.backup_of), false) then 'employee'
    else p.role end
  from public.profiles p where p.id = auth.uid()
$$;

create or replace function public.my_employee_id() returns uuid
language sql stable security definer set search_path = public as $$
  select employee_id from public.profiles where id = auth.uid()
$$;

create or replace function public.is_hr() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','hr'), false)
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','hr','reviewer','gm'), false)
$$;

create or replace function public.is_manager_of(emp uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.employees e
    where e.id = emp
      and public.my_employee_id() is not null
      and e.manager_id = public.my_employee_id()
  )
$$;

revoke execute on function public.my_role() from anon;
revoke execute on function public.my_employee_id() from anon;
revoke execute on function public.is_hr() from anon;
revoke execute on function public.is_staff() from anon;
revoke execute on function public.is_manager_of(uuid) from anon;

-- =========================================================
-- Triggers
-- =========================================================

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['employees','attendance','violations','leave_requests','letters'] loop
    execute format('drop trigger if exists trg_touch on public.%I', t);
    execute format('create trigger trg_touch before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- Roles prepared ahead of time: when an account with this email is created, it gets this role.
create table if not exists public.role_presets (
  email text primary key,
  role text not null check (role in ('admin','hr','reviewer','gm','manager','employee')),
  is_backup boolean not null default false,
  backup_of_email text
);
alter table public.role_presets add column if not exists is_backup boolean not null default false;
alter table public.role_presets add column if not exists backup_of_email text;
alter table public.role_presets enable row level security;
drop policy if exists rp_all on public.role_presets;
create policy rp_all on public.role_presets for all to authenticated using (public.my_role() = 'admin') with check (public.my_role() = 'admin');

insert into public.role_presets (email, role, is_backup, backup_of_email) values
  ('khadijah-k@marubeni.com', 'admin', false, null),
  ('colesio-shiela@marubeni.com', 'hr', true, 'khadijah-k@marubeni.com'),
  ('kita-noriko@marubeni.com', 'reviewer', false, null),
  ('mizunoya-h@marubeni.com', 'reviewer', true, 'kita-noriko@marubeni.com'),
  ('toyoda-a@marubeni.com', 'gm', false, null)
on conflict (email) do update set role = excluded.role, is_backup = excluded.is_backup, backup_of_email = excluded.backup_of_email;

-- New sign-in account: create profile, link to employee by email.
-- A preset role wins; otherwise the very first account becomes admin.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  emp uuid;
  first_user boolean;
begin
  select id into emp from public.employees where lower(email) = lower(new.email) limit 1;
  select not exists (select 1 from public.profiles) into first_user;
  insert into public.profiles (id, email, full_name, role, employee_id, is_backup)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((select role from public.role_presets where lower(email) = lower(new.email)),
             case when first_user then 'admin' else 'employee' end),
    emp,
    coalesce((select is_backup from public.role_presets where lower(email) = lower(new.email)), false)
  );
  -- link this account to its main person, and link any waiting backups to this account
  update public.profiles p set backup_of = m.id
  from public.role_presets rp join public.profiles m on lower(m.email) = lower(rp.backup_of_email)
  where p.id = new.id and lower(rp.email) = lower(new.email);
  update public.profiles p set backup_of = new.id
  from public.role_presets rp
  where lower(rp.email) = lower(p.email) and lower(rp.backup_of_email) = lower(new.email) and p.backup_of is null;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Only admin may change roles
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and coalesce(public.my_role(), '') <> 'admin' then
    if (new.role, new.is_backup, new.backup_of) is distinct from (old.role, old.is_backup, old.backup_of) then
      raise exception 'Only the Super Admin can change roles and backups';
    end if;
    if new.delegate_active is distinct from old.delegate_active and new.id <> auth.uid() then
      raise exception 'Only the Super Admin or the person can switch their backup';
    end if;
  end if;
  if new.id <> old.id then
    raise exception 'Not allowed';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_profile on public.profiles;
create trigger trg_guard_profile before update on public.profiles
  for each row execute function public.guard_profile();

-- Leave approval chain: HR -> reviewer -> (direct manager, optional) -> GM
-- Decisions go through leave_decide(); direct status edits are refused for everyone but HR.
create or replace function public.guard_leave() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if coalesce(current_setting('hr.bypass', true), '') = 'on' then return new; end if;
    if not public.is_hr() then
      new.status := 'pending_hr';
      new.history := '[]'::jsonb;
      new.submitted_via := 'app';
      if new.employee_id is distinct from public.my_employee_id() then
        raise exception 'You can only request leave for yourself';
      end if;
    end if;
    return new;
  end if;
  if coalesce(current_setting('hr.bypass', true), '') = 'on' or public.is_hr() then
    if new.status = 'rejected' and coalesce(btrim(new.rejection_reason), '') = '' then
      raise exception 'A rejection needs a reason';
    end if;
    return new;
  end if;
  if (new.employee_id, new.kind, new.start_date, new.end_date, new.days)
     is distinct from (old.employee_id, old.kind, old.start_date, old.end_date, old.days) then
    raise exception 'Only HR can edit request details';
  end if;
  if new.status is distinct from old.status then
    if old.employee_id = public.my_employee_id() and old.status like 'pending%' and new.status = 'cancelled' then
      return new;
    end if;
    raise exception 'Use the approve or reject action';
  end if;
  return new;
end $$;

-- working days between two dates using the weekend setting and the holidays table
create or replace function public.count_workdays(a date, b date) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from generate_series(a, b, interval '1 day') g
  where not (extract(dow from g)::int = any (coalesce(array(select jsonb_array_elements_text(value)::int from public.settings where key = 'weekend'), array[5,6])))
    and g::date not in (select day from public.holidays)
$$;

-- annual leave balance for the request's year: entitlement + carried - approved annual days
create or replace function public.leave_balance_of(emp uuid, yr int default null, exclude uuid default null) returns jsonb
language sql stable security definer set search_path = public as $$
  with e as (select * from public.employees where id = emp),
  y as (select coalesce(yr, extract(year from (now() at time zone 'Asia/Riyadh'))::int) as y)
  select jsonb_build_object(
    'entitlement', case when (select hire_date from e) is not null and (select hire_date from e) <= make_date((select y from y), 12, 31) - interval '5 years' then 30 else 21 end,
    'carry', coalesce((select annual_leave_carry from e), 0),
    'used', coalesce((select sum(days) from public.leave_requests l where l.employee_id = emp and l.kind = 'annual' and l.status = 'approved'
                      and extract(year from l.start_date) = (select y from y) and (exclude is null or l.id <> exclude)), 0),
    'pending', coalesce((select sum(days) from public.leave_requests l where l.employee_id = emp and l.kind = 'annual' and l.status like 'pending%'
                      and extract(year from l.start_date) = (select y from y) and (exclude is null or l.id <> exclude)), 0)
  )
$$;
revoke all on function public.leave_balance_of(uuid, int, uuid) from public, anon;
grant execute on function public.leave_balance_of(uuid, int, uuid) to authenticated;

-- one approval decision, checked against the caller's step
create or replace function public.leave_decide(req uuid, approve boolean, reason text default null) returns text
language plpgsql security definer set search_path = public as $$
declare
  r public.leave_requests;
  me text := coalesce(public.my_role(), '');
  who text;
  nxt text;
  mgr_step boolean := coalesce((select (value #>> '{}')::boolean from public.settings where key = 'leave_manager_step'), false);
  has_mgr boolean;
  bal numeric;
begin
  select * into r from public.leave_requests where id = req for update;
  if not found then raise exception 'Request not found'; end if;
  if r.status not like 'pending%' then raise exception 'This request is already decided'; end if;

  if not (me = 'admin'
      or (r.status = 'pending_hr' and me = 'hr')
      or (r.status = 'pending_reviewer' and me = 'reviewer')
      or (r.status = 'pending_manager' and public.is_manager_of(r.employee_id))
      or (r.status = 'pending_gm' and me = 'gm')) then
    raise exception 'This approval step is not yours';
  end if;

  select coalesce(full_name, email) into who from public.profiles where id = auth.uid();
  select manager_id is not null into has_mgr from public.employees where id = r.employee_id;

  if approve then
    nxt := case r.status
      when 'pending_hr' then 'pending_reviewer'
      when 'pending_reviewer' then case when mgr_step and has_mgr then 'pending_manager' else 'pending_gm' end
      when 'pending_manager' then 'pending_gm'
      else 'approved' end;
  else
    if coalesce(btrim(reason), '') = '' then raise exception 'A rejection needs a reason'; end if;
    nxt := 'rejected';
  end if;

  if nxt = 'approved' and r.kind = 'annual' then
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
    history = history || jsonb_build_array(jsonb_build_object('at', now(), 'by', who, 'role', me, 'from', r.status, 'to', nxt, 'note', nullif(btrim(coalesce(reason, '')), '')))
  where id = req;
  perform set_config('hr.bypass', 'off', true);
  return nxt;
end $$;
revoke all on function public.leave_decide(uuid, boolean, text) from public, anon;
grant execute on function public.leave_decide(uuid, boolean, text) to authenticated;

drop trigger if exists trg_guard_leave on public.leave_requests;
create trigger trg_guard_leave before insert or update on public.leave_requests
  for each row execute function public.guard_leave();

-- Violation review chain: HR -> reviewer -> GM -> HR applies
create or replace function public.guard_violation() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text := coalesce(public.my_role(), '');
begin
  if public.is_hr() then
    return new;
  end if;
  if (new.employee_id, new.code, new.date_from, new.date_to, new.fine_amount, new.wage_deduction)
     is distinct from (old.employee_id, old.code, old.date_from, old.date_to, old.fine_amount, old.wage_deduction) then
    raise exception 'Only HR can edit violation details';
  end if;
  if new.status is distinct from old.status then
    if r = 'reviewer' and old.status = 'review' and new.status in ('gm','investigation') then
      null;
    elsif r = 'gm' and old.status = 'gm' and new.status in ('approved','review') then
      null;
    else
      raise exception 'This approval step is not yours';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_violation on public.violations;
create trigger trg_guard_violation before update on public.violations
  for each row execute function public.guard_violation();

-- Letter review chain: HR draft -> reviewer -> GM -> issued
create or replace function public.guard_letter() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text := coalesce(public.my_role(), '');
begin
  if public.is_hr() then
    return new;
  end if;
  if (new.employee_id, new.body, new.subject, new.kind) is distinct from (old.employee_id, old.body, old.subject, old.kind)
     and not (r = 'reviewer' and old.status = 'review') then
    raise exception 'Only HR or the reviewer can edit letter text';
  end if;
  if new.status is distinct from old.status then
    if r = 'reviewer' and old.status = 'review' and new.status in ('gm','draft') then
      null;
    elsif r = 'gm' and old.status = 'gm' and new.status in ('issued','review') then
      null;
    else
      raise exception 'This approval step is not yours';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_letter on public.letters;
create trigger trg_guard_letter before update on public.letters
  for each row execute function public.guard_letter();

-- Audit trail
create or replace function public.write_audit() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  rid text;
  em text;
begin
  select email into em from public.profiles where id = auth.uid();
  if tg_op = 'DELETE' then
    rid := (to_jsonb(old)->>'id');
    insert into public.audit_log(table_name, record_id, action, actor_email, old_data)
    values (tg_table_name, rid, tg_op, em, to_jsonb(old));
    return old;
  else
    rid := coalesce(to_jsonb(new)->>'id', to_jsonb(new)->>'code', to_jsonb(new)->>'key', to_jsonb(new)->>'day');
    insert into public.audit_log(table_name, record_id, action, actor_email, old_data, new_data)
    values (tg_table_name, rid, tg_op, em, case when tg_op = 'UPDATE' then to_jsonb(old) end, to_jsonb(new));
    return new;
  end if;
end $$;

do $$
declare t text;
begin
  foreach t in array array['employees','profiles','violation_types','attendance','violations','leave_requests','letters','holidays','settings'] loop
    execute format('drop trigger if exists trg_audit on public.%I', t);
    execute format('create trigger trg_audit after insert or update or delete on public.%I for each row execute function public.write_audit()', t);
  end loop;
end $$;

-- =========================================================
-- Row level security
-- =========================================================

alter table public.employees enable row level security;
alter table public.profiles enable row level security;
alter table public.violation_types enable row level security;
alter table public.attendance enable row level security;
alter table public.violations enable row level security;
alter table public.leave_requests enable row level security;
alter table public.letters enable row level security;
alter table public.holidays enable row level security;
alter table public.settings enable row level security;
alter table public.audit_log enable row level security;

-- employees
drop policy if exists emp_select on public.employees;
create policy emp_select on public.employees for select to authenticated
  using (public.is_staff() or id = public.my_employee_id() or public.is_manager_of(id));
drop policy if exists emp_write on public.employees;
create policy emp_write on public.employees for all to authenticated
  using (public.is_hr()) with check (public.is_hr());

-- profiles
drop policy if exists prof_select on public.profiles;
create policy prof_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_staff());
drop policy if exists prof_update on public.profiles;
create policy prof_update on public.profiles for update to authenticated
  using (public.is_hr()) with check (public.is_hr());
drop policy if exists prof_delete on public.profiles;
create policy prof_delete on public.profiles for delete to authenticated
  using (public.my_role() = 'admin');

-- reference tables
drop policy if exists vt_select on public.violation_types;
create policy vt_select on public.violation_types for select to authenticated using (true);
drop policy if exists vt_write on public.violation_types;
create policy vt_write on public.violation_types for all to authenticated
  using (public.is_hr()) with check (public.is_hr());

drop policy if exists hol_select on public.holidays;
create policy hol_select on public.holidays for select to authenticated using (true);
drop policy if exists hol_write on public.holidays;
create policy hol_write on public.holidays for all to authenticated
  using (public.is_hr()) with check (public.is_hr());

drop policy if exists set_select on public.settings;
create policy set_select on public.settings for select to authenticated using (true);
drop policy if exists set_write on public.settings;
create policy set_write on public.settings for all to authenticated
  using (public.is_hr()) with check (public.is_hr());

-- attendance
drop policy if exists att_select on public.attendance;
create policy att_select on public.attendance for select to authenticated
  using (public.is_staff() or employee_id = public.my_employee_id() or public.is_manager_of(employee_id));
drop policy if exists att_write on public.attendance;
create policy att_write on public.attendance for all to authenticated
  using (public.is_hr()) with check (public.is_hr());

-- violations
drop policy if exists vio_select on public.violations;
create policy vio_select on public.violations for select to authenticated
  using (public.is_staff() or (employee_id = public.my_employee_id() and status in ('approved','applied')));
drop policy if exists vio_insert on public.violations;
create policy vio_insert on public.violations for insert to authenticated
  with check (public.is_hr());
drop policy if exists vio_update on public.violations;
create policy vio_update on public.violations for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
drop policy if exists vio_delete on public.violations;
create policy vio_delete on public.violations for delete to authenticated
  using (public.is_hr());

-- leave and business trips
drop policy if exists lv_select on public.leave_requests;
create policy lv_select on public.leave_requests for select to authenticated
  using (public.is_staff() or employee_id = public.my_employee_id() or public.is_manager_of(employee_id));
drop policy if exists lv_insert on public.leave_requests;
create policy lv_insert on public.leave_requests for insert to authenticated
  with check (public.is_hr() or employee_id = public.my_employee_id());
drop policy if exists lv_update on public.leave_requests;
create policy lv_update on public.leave_requests for update to authenticated
  using (public.is_staff() or employee_id = public.my_employee_id() or public.is_manager_of(employee_id))
  with check (public.is_staff() or employee_id = public.my_employee_id() or public.is_manager_of(employee_id));
drop policy if exists lv_delete on public.leave_requests;
create policy lv_delete on public.leave_requests for delete to authenticated
  using (public.is_hr());

-- letters
drop policy if exists lt_select on public.letters;
create policy lt_select on public.letters for select to authenticated
  using (public.is_staff() or (employee_id = public.my_employee_id() and status in ('issued','delivered','refused')));
drop policy if exists lt_insert on public.letters;
create policy lt_insert on public.letters for insert to authenticated
  with check (public.is_hr());
drop policy if exists lt_update on public.letters;
create policy lt_update on public.letters for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
drop policy if exists lt_delete on public.letters;
create policy lt_delete on public.letters for delete to authenticated
  using (public.is_hr());

-- audit
drop policy if exists au_select on public.audit_log;
create policy au_select on public.audit_log for select to authenticated
  using (public.is_hr());

-- =========================================================
-- Reference data
-- =========================================================

insert into public.settings (key, value) values
  ('work_start', '"08:00"'),
  ('work_end', '"16:15"'),
  ('weekend', '[5,6]'),
  ('deduction_start', '"2026-10-01"'),
  ('cycle_day', '15'),
  ('monthly_fine_cap_days', '5'),
  ('repeat_window_days', '180'),
  ('company_name', '"Marubeni Corporation"'),
  ('branch_name', '"Riyadh Branch"'),
  ('leave_count', '"workdays"'),
  ('leave_manager_step', 'false'),
  ('modules', '{"exec":true,"dash":false,"manager":true,"attendance":false,"violations":false,"letters":false,"documents":false,"automation":false,"portal":false,"regs":false,"assistant":false}')
on conflict (key) do nothing;

-- Steps format: {"k":"warning"} | {"k":"pct","v":5} (percent of daily wage) | {"k":"days","v":2} | {"k":"deny_raise"} | {"k":"terminate"}
-- Item 12 is confirmed. The others are marked unverified: confirm each against the approved schedule in Settings.
insert into public.violation_types (code, category, name_en, name_ar, name_ja, steps, deduct_absence, deduct_late_minutes, verified) values
  (1, 'lateness',
   'Late arrival under 15 minutes',
   'التأخر عن موعد الحضور أقل من 15 دقيقة',
   '15分未満の遅刻',
   '[{"k":"warning"},{"k":"pct","v":5},{"k":"pct","v":10},{"k":"pct","v":20}]', false, true, false),
  (7, 'lateness',
   'Late arrival over one hour',
   'التأخر عن موعد الحضور أكثر من ساعة',
   '1時間を超える遅刻',
   '[{"k":"warning"},{"k":"days","v":1},{"k":"days","v":2},{"k":"days","v":3}]', false, true, false),
  (11, 'absence',
   'Absence of one day without permission',
   'الغياب يوم واحد دون إذن أو عذر مقبول',
   '許可なき1日の欠勤',
   '[{"k":"days","v":1},{"k":"days","v":2},{"k":"days","v":3},{"k":"deny_raise"}]', true, false, false),
  (12, 'absence',
   'Continuous absence of 2 to 6 days',
   'الغياب المتصل من يومين إلى ستة أيام',
   '2日から6日の連続欠勤',
   '[{"k":"days","v":2},{"k":"days","v":3},{"k":"days","v":4},{"k":"deny_raise"}]', true, false, true),
  (13, 'absence',
   'Continuous absence of 7 to 10 days',
   'الغياب المتصل من سبعة إلى عشرة أيام',
   '7日から10日の連続欠勤',
   '[{"k":"days","v":4},{"k":"terminate"}]', true, false, false),
  (900, 'lateness',
   'Late reporting of remote work start',
   'التأخر في الإبلاغ عن بدء العمل عن بعد',
   'リモート勤務開始報告の遅れ',
   '[{"k":"warning"}]', false, false, false)
on conflict (code) do nothing;

insert into public.holidays (day, name) values
  ('2027-02-22', 'Founding Day / يوم التأسيس'),
  ('2027-09-23', 'National Day / اليوم الوطني')
on conflict (day) do nothing;

-- =========================================================
-- Employee documents (self service uploads)
-- =========================================================

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  category text not null default 'other' check (category in ('id','passport','certificate','medical','contract','bank','excuse','other')),
  title text not null,
  file_path text not null,
  file_size bigint,
  expires_on date,
  status text not null default 'submitted' check (status in ('submitted','accepted','rejected')),
  hr_note text,
  uploaded_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists idx_docs_emp on public.documents(employee_id);

alter table public.documents enable row level security;
drop policy if exists doc_select on public.documents;
create policy doc_select on public.documents for select to authenticated
  using (public.is_staff() or employee_id = public.my_employee_id());
drop policy if exists doc_insert on public.documents;
create policy doc_insert on public.documents for insert to authenticated
  with check (public.is_hr() or employee_id = public.my_employee_id());
drop policy if exists doc_update on public.documents;
create policy doc_update on public.documents for update to authenticated
  using (public.is_hr()) with check (public.is_hr());
drop policy if exists doc_delete on public.documents;
create policy doc_delete on public.documents for delete to authenticated
  using (public.is_hr() or (employee_id = public.my_employee_id() and status = 'submitted'));

drop trigger if exists trg_audit on public.documents;
create trigger trg_audit after insert or update or delete on public.documents
  for each row execute function public.write_audit();

-- Private storage bucket. Files live under <employee_id>/<file>
insert into storage.buckets (id, name, public, file_size_limit)
values ('hr-docs', 'hr-docs', false, 10485760)
on conflict (id) do nothing;

drop policy if exists "hr docs read" on storage.objects;
create policy "hr docs read" on storage.objects for select to authenticated
  using (bucket_id = 'hr-docs' and (public.is_staff() or (storage.foldername(name))[1] = public.my_employee_id()::text));
drop policy if exists "hr docs upload" on storage.objects;
create policy "hr docs upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'hr-docs' and (public.is_hr() or (storage.foldername(name))[1] = public.my_employee_id()::text));
drop policy if exists "hr docs delete" on storage.objects;
create policy "hr docs delete" on storage.objects for delete to authenticated
  using (bucket_id = 'hr-docs' and (public.is_hr() or (storage.foldername(name))[1] = public.my_employee_id()::text));

-- =========================================================
-- Assistant: frequently asked questions
-- =========================================================

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 100,
  keywords text,
  q_en text not null, a_en text not null,
  q_ar text not null, a_ar text not null,
  q_ja text, a_ja text,
  active boolean not null default true
);
alter table public.faqs enable row level security;
drop policy if exists faq_select on public.faqs;
create policy faq_select on public.faqs for select to authenticated using (active or public.is_hr());
drop policy if exists faq_write on public.faqs;
create policy faq_write on public.faqs for all to authenticated
  using (public.is_hr()) with check (public.is_hr());

insert into public.faqs (sort, keywords, q_en, a_en, q_ar, a_ar, q_ja, a_ja) values
(10, 'hours time start end دوام ساعات وقت 勤務時間',
 'What are the official working hours?',
 'Sunday to Thursday, 8:00 to 16:15. Attendance is recorded by the fingerprint device (Art. 36 of the Work Regulation).',
 'وش أوقات الدوام الرسمي؟',
 'من الأحد إلى الخميس، من 8:00 إلى 4:15. ويُثبت الحضور بجهاز البصمة حسب المادة 36 من لائحة تنظيم العمل.',
 '勤務時間は？',
 '日曜日から木曜日、8:00から16:15までです。出勤は指紋認証機で記録されます（就業規則第36条）。'),
(20, 'remote email wfh عن بعد بعد ايميل إيميل リモート',
 'How do I report a remote work day?',
 'Send an email at the start of the day before 8:00 and another at the end after 16:15. Reporting the start late is recorded as late reporting.',
 'كيف أبلّغ عن يوم العمل عن بعد؟',
 'ترسل إيميل عند بداية اليوم قبل 8:00، وإيميل ثاني عند النهاية بعد 4:15. التأخر في إيميل البداية يُسجّل تأخر في الإبلاغ عن بدء العمل.',
 'リモート勤務の報告方法は？',
 '始業時（8:00前）と終業時（16:15以降）にメールを送ってください。始業報告が遅れた場合は報告遅延として記録されます。'),
(30, 'leave vacation annual request إجازة اجازة طلب 休暇',
 'How do I request leave?',
 'Open Leave and Trips, press New request, fill the dates. It goes to HR, then your direct manager, then the General Manager.',
 'كيف أطلب إجازة؟',
 'ادخل على الإجازات والانتدابات واضغط طلب جديد وعبّ التواريخ. الطلب يمر على الموارد البشرية، ثم مديرك المباشر، ثم المدير العام.',
 '休暇の申請方法は？',
 '「休暇・出張」から「新規申請」を押し、日付を入力してください。人事、直属の上司、ゼネラルマネージャーの順に承認されます。'),
(40, 'balance days annual رصيد كم يوم 残日数',
 'How many annual leave days do I get?',
 '21 days a year, rising to 30 days after five years of continuous service (Labor Law Art. 109). Your estimated balance is on your portal.',
 'كم رصيد إجازتي السنوية؟',
 '21 يوم في السنة، وتصير 30 يوم بعد خمس سنوات خدمة متصلة (المادة 109 من نظام العمل). رصيدك التقديري موجود في بوابتك.',
 '年次休暇は何日ですか？',
 '年21日、勤続5年以降は30日です（労働法第109条）。推定残日数はポータルで確認できます。'),
(50, 'trip business travel انتداب سفر 出張',
 'How do I request a business trip?',
 'Use New request and choose Business trip. Add the destination and purpose. It follows the same approval chain as leave.',
 'كيف أطلب انتداب؟',
 'من طلب جديد اختر انتداب، واكتب الوجهة والغرض. يمشي على نفس مسار موافقة الإجازة.',
 '出張の申請方法は？',
 '「新規申請」で「出張」を選び、行き先と目的を入力してください。休暇と同じ承認フローです。'),
(60, 'appeal objection complaint تظلم اعتراض 異議',
 'Can I appeal a penalty?',
 'Yes. You can submit an appeal within 30 days of being notified, not counting official holidays (Art. 68).',
 'أقدر أتظلم على جزاء؟',
 'نعم، تقدر تقدم تظلم خلال 30 يوم من تاريخ إبلاغك، بدون احتساب العطل الرسمية (المادة 68).',
 '懲戒処分に異議を申し立てられますか？',
 'はい。通知日から30日以内（公休日を除く）に申し立てができます（第68条）。'),
(70, 'deduction fine penalty خصم غرامة جزاء 控除',
 'What is the maximum monthly deduction for penalties?',
 'Fines cannot exceed five days of wage in one month (Art. 43). Wages for absent days are deducted separately.',
 'كم أقصى خصم للجزاءات بالشهر؟',
 'الغرامات ما تتجاوز أجر خمسة أيام في الشهر (المادة 43). وأجر أيام الغياب يُخصم بشكل منفصل.',
 '罰金の月間上限は？',
 '罰金は1か月あたり5日分の賃金を超えません（第43条）。欠勤日の賃金は別途控除されます。'),
(80, 'upload document file رفع مستند ملف アップロード',
 'How do I upload a document?',
 'Go to My Portal, open Documents and press Upload. HR is notified and reviews it.',
 'كيف أرفع مستند؟',
 'ادخل بوابتي، ثم المستندات، واضغط رفع. توصل الموارد البشرية وتراجعه.',
 '書類のアップロード方法は？',
 '「マイポータル」の「書類」から「アップロード」を押してください。人事が確認します。'),
(90, 'fingerprint missing punch بصمة نسيت 打刻',
 'I forgot to punch in. What should I do?',
 'Email HR the same day with the time you arrived. HR can correct the record if it is supported.',
 'نسيت أبصم، وش أسوي؟',
 'أرسل إيميل للموارد البشرية بنفس اليوم بوقت وصولك، وتقدر تعدّل السجل إذا فيه ما يثبت.',
 '打刻を忘れた場合は？',
 '当日中に到着時刻を人事にメールしてください。確認できれば記録を修正します。')
on conflict do nothing;

-- =========================================================
-- Executive Summary: password access without a user account
-- =========================================================

create table if not exists public.exec_access (
  id int primary key default 1 check (id = 1),
  pass_hash text,
  updated_at timestamptz not null default now()
);
alter table public.exec_access enable row level security;
-- no policies: nobody reads this table directly

create table if not exists public.exec_attempts (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  ok boolean not null
);
alter table public.exec_attempts enable row level security;

create or replace function public.set_exec_password(new_password text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_hr() then raise exception 'Not allowed'; end if;
  if length(coalesce(new_password, '')) < 8 then raise exception 'Use at least 8 characters'; end if;
  insert into public.exec_access (id, pass_hash, updated_at)
  values (1, crypt(new_password, gen_salt('bf', 10)), now())
  on conflict (id) do update set pass_hash = excluded.pass_hash, updated_at = now();
end $$;

create or replace function public.exec_password_is_set() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.exec_access where pass_hash is not null)
$$;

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
  if fails >= 10 then return jsonb_build_object('error', 'locked'); end if;

  select pass_hash into h from public.exec_access where id = 1;
  if h is null or crypt(coalesce(pass, ''), h) <> h then
    insert into public.exec_attempts (ok) values (false);
    return jsonb_build_object('error', 'invalid');
  end if;
  insert into public.exec_attempts (ok) values (true);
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
    'violations_cycle', (select count(*) from public.violations where status <> 'cancelled' and date_from between cs and ce)
  ) into res;
  return res;
end $$;

revoke all on function public.exec_summary(text) from public;
grant execute on function public.exec_summary(text) to anon, authenticated;
revoke all on function public.set_exec_password(text) from public, anon;
grant execute on function public.set_exec_password(text) to authenticated;
grant execute on function public.exec_password_is_set() to authenticated;


-- =========================================================
-- Backups: a backup has no rights and gets no alerts until the main person
-- (or the Super Admin) switches the backup on. While on, the backup gets the
-- same alerts and can approve or reject that step. The main person keeps theirs.
-- =========================================================

create or replace function public.role_recipients(roles text[]) returns table (id uuid, email text)
language sql stable security definer set search_path = public as $$
  select p.id, p.email from public.profiles p
  where p.role = any (roles) and (
    not p.is_backup
    or coalesce((select d.delegate_active from public.profiles d where d.id = p.backup_of), false)
  )
$$;

create or replace function public.set_my_backup(active boolean) returns void
language sql security definer set search_path = public as $$
  update public.profiles set delegate_active = active where id = auth.uid()
$$;

-- =========================================================
-- Notifications (in app bell)
-- =========================================================

create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  recipient uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  data jsonb not null default '{}'::jsonb,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_notif_recipient on public.notifications(recipient, created_at desc);
alter table public.notifications enable row level security;
drop policy if exists nt_select on public.notifications;
create policy nt_select on public.notifications for select to authenticated using (recipient = auth.uid());
drop policy if exists nt_update on public.notifications;
create policy nt_update on public.notifications for update to authenticated using (recipient = auth.uid()) with check (recipient = auth.uid());
drop policy if exists nt_delete on public.notifications;
create policy nt_delete on public.notifications for delete to authenticated using (recipient = auth.uid());

create or replace function public.notify_leave() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  e public.employees;
  payload jsonb;
  k text;
begin
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then return new; end if;
  select * into e from public.employees where id = new.employee_id;
  payload := jsonb_build_object('request', new.id, 'name_en', e.full_name_en, 'name_ar', e.full_name_ar, 'kind', new.kind,
    'start', new.start_date, 'end', new.end_date, 'status', new.status, 'reason', new.rejection_reason, 'stage', new.rejected_stage);
  k := case when tg_op = 'INSERT' then 'leave_new' else 'leave_' || new.status end;

  -- HR always follows every request
  insert into public.notifications (recipient, kind, data, link)
  select x.id, k, payload, '#/leave' from public.role_recipients(array['admin','hr']) x;

  -- whoever acts next
  if new.status = 'pending_reviewer' then
    insert into public.notifications (recipient, kind, data, link)
    select x.id, 'leave_your_turn', payload, '#/manager' from public.role_recipients(array['reviewer']) x;
  elsif new.status = 'pending_manager' then
    insert into public.notifications (recipient, kind, data, link)
    select p.id, 'leave_your_turn', payload, '#/manager' from public.profiles p where p.employee_id = e.manager_id;
  elsif new.status = 'pending_gm' then
    insert into public.notifications (recipient, kind, data, link)
    select x.id, 'leave_your_turn', payload, '#/manager' from public.role_recipients(array['gm']) x;
  end if;

  -- the reviewer hears the final decision of the steps after hers
  if tg_op = 'UPDATE' and new.status in ('approved','rejected') and old.status in ('pending_manager','pending_gm') then
    insert into public.notifications (recipient, kind, data, link)
    select x.id, k, payload || jsonb_build_object('note', new.history -> -1 ->> 'note', 'by', new.history -> -1 ->> 'by'), '#/leave' from public.role_recipients(array['reviewer']) x;
  end if;

  -- the employee hears the final result
  if new.status in ('approved','rejected') then
    insert into public.notifications (recipient, kind, data, link)
    select p.id, 'leave_result', payload, '#/portal' from public.profiles p where p.employee_id = new.employee_id and p.role not in ('admin','hr');
  end if;
  return new;
end $$;

drop trigger if exists trg_notify_leave on public.leave_requests;
create trigger trg_notify_leave after insert or update on public.leave_requests
  for each row execute function public.notify_leave();

-- =========================================================
-- Public request link (no account) and tracking page
-- =========================================================

insert into storage.buckets (id, name, public, file_size_limit)
values ('leave-forms', 'leave-forms', false, 10485760)
on conflict (id) do nothing;

drop policy if exists "leave forms upload" on storage.objects;
create policy "leave forms upload" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'leave-forms' and (storage.foldername(name))[1] = 'incoming');
drop policy if exists "leave forms read" on storage.objects;
create policy "leave forms read" on storage.objects for select to authenticated
  using (bucket_id = 'leave-forms' and public.is_staff());

create table if not exists public.public_attempts (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  ok boolean not null
);
alter table public.public_attempts enable row level security;

-- employee names for the public form (names only, nothing else)
create or replace function public.public_employee_list() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name_en', full_name_en, 'name_ar', full_name_ar) order by full_name_en), '[]'::jsonb)
  from public.employees where status <> 'terminated'
$$;

drop function if exists public.submit_leave_public(text, text, text, date, date, text, text, text, text, text);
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
  if p_kind not in ('annual','sick','emergency','unpaid','business_trip','other') then return jsonb_build_object('error', 'bad_kind'); end if;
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

create or replace function public.leave_status_public(p_code text) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when l.id is null then jsonb_build_object('error', 'not_found') else jsonb_build_object(
    'name_en', split_part(e.full_name_en, ' ', 1), 'name_ar', split_part(coalesce(e.full_name_ar, e.full_name_en), ' ', 1),
    'kind', l.kind, 'start', l.start_date, 'end', l.end_date, 'days', l.days, 'destination', l.destination,
    'status', l.status, 'reason', l.rejection_reason, 'stage', l.rejected_stage,
    'manager_step', l.history @> '[{"to":"pending_manager"}]'::jsonb or l.status = 'pending_manager',
    'steps', (select coalesce(jsonb_agg(jsonb_build_object('at', h->>'at', 'from', h->>'from', 'to', h->>'to')), '[]'::jsonb) from jsonb_array_elements(l.history) h),
    'created_at', l.created_at,
    'balance', case when l.kind = 'annual' then public.leave_balance_of(l.employee_id, extract(year from l.start_date)::int, l.id) end,
    'balance_after', l.balance_after) end
  from (select 1) x
  left join public.leave_requests l on l.tracking_code = lower(btrim(p_code)) and length(btrim(p_code)) >= 10
  left join public.employees e on e.id = l.employee_id
$$;

revoke all on function public.submit_leave_public(uuid, text, date, date, text, text, text, text) from public;
grant execute on function public.submit_leave_public(uuid, text, date, date, text, text, text, text) to anon, authenticated;
revoke all on function public.public_employee_list() from public;
grant execute on function public.public_employee_list() to anon, authenticated;
revoke all on function public.leave_status_public(text) from public;
grant execute on function public.leave_status_public(text) to anon, authenticated;


-- =========================================================
-- Email notifications (queued here, sent by the send-emails function)
-- =========================================================

create table if not exists public.email_outbox (
  id bigint generated always as identity primary key,
  to_email text not null,
  subject text not null,
  body_html text not null,
  status text not null default 'queued' check (status in ('queued','sent','failed')),
  error text,
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
alter table public.email_outbox enable row level security;
drop policy if exists eo_select on public.email_outbox;
create policy eo_select on public.email_outbox for select to authenticated using (public.is_hr());

insert into public.settings (key, value) values ('app_url', 'null'), ('email_enabled', 'true') on conflict (key) do nothing;

create or replace function public.h(x text) returns text
language sql immutable as $$
  select replace(replace(replace(replace(coalesce(x, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;')
$$;

create or replace function public.mail_leave(to_addr text, kind text, r public.leave_requests, e public.employees) returns void
language plpgsql security definer set search_path = public as $$
declare
  app text := nullif((select value #>> '{}' from public.settings where key = 'app_url'), '');
  base text;
  trip boolean := r.kind = 'business_trip';
  kind_en text := case r.kind when 'annual' then 'Annual leave' when 'sick' then 'Sick leave' when 'emergency' then 'Emergency leave' when 'unpaid' then 'Unpaid leave' when 'business_trip' then 'Business trip' else 'Leave' end;
  kind_ar text := case r.kind when 'annual' then 'إجازة سنوية' when 'sick' then 'إجازة مرضية' when 'emergency' then 'إجازة اضطرارية' when 'unpaid' then 'إجازة بدون راتب' when 'business_trip' then 'انتداب' else 'إجازة' end;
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

  if kind = 'new' then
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
  if r.kind = 'annual' and r.status = 'approved' and r.balance_after is not null then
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
    || '<tr><td style="padding:12px 16px;color:#6B7280;border-bottom:1px solid #ECEEF2">Type<br><span style="font-size:12px">النوع</span></td><td style="padding:12px 16px;border-bottom:1px solid #ECEEF2">' || case when trip then '✈️ ' else '🌴 ' end || kind_en || '<br><span style="direction:rtl">' || kind_ar || '</span></td></tr>'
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

  insert into public.email_outbox (to_email, subject, body_html) values (btrim(to_addr), subj, html);
end $$;

create or replace function public.email_leave() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  e public.employees;
  x record;
begin
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then return new; end if;
  select * into e from public.employees where id = new.employee_id;

  -- HR (Khadijah) gets every movement
  for x in select r.email from public.role_recipients(array['admin','hr']) r where r.email is not null loop
    perform public.mail_leave(x.email, case when tg_op = 'INSERT' then 'new' else 'update' end, new, e);
  end loop;

  if new.status = 'pending_reviewer' then
    for x in select r.email from public.role_recipients(array['reviewer']) r where r.email is not null loop
      perform public.mail_leave(x.email, 'your_turn', new, e);
    end loop;
  elsif new.status = 'pending_manager' then
    for x in select p.email from public.profiles p where p.employee_id = e.manager_id and p.email is not null loop
      perform public.mail_leave(x.email, 'your_turn', new, e);
    end loop;
  elsif new.status = 'pending_gm' then
    for x in select r.email from public.role_recipients(array['gm']) r where r.email is not null loop
      perform public.mail_leave(x.email, 'your_turn', new, e);
    end loop;
  elsif new.status = 'approved' then
    perform public.mail_leave(e.email, 'result_approved', new, e);
  elsif new.status = 'rejected' then
    perform public.mail_leave(e.email, 'result_rejected', new, e);
  end if;

  -- the reviewer (Kita) hears the final decision of the steps after hers
  if tg_op = 'UPDATE' and new.status in ('approved', 'rejected') and old.status in ('pending_manager', 'pending_gm') then
    for x in select r.email from public.role_recipients(array['reviewer']) r where r.email is not null loop
      perform public.mail_leave(x.email, 'update', new, e);
    end loop;
  end if;
  return new;
end $$;

drop trigger if exists trg_email_leave on public.leave_requests;
create trigger trg_email_leave after insert or update on public.leave_requests
  for each row execute function public.email_leave();

-- =========================================================
-- Final grants: only the public pages' functions are open to visitors
-- =========================================================

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke all on all tables in schema public from anon;

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
revoke execute on function public.mail_leave(text, text, public.leave_requests, public.employees) from authenticated;

grant execute on function public.exec_summary(text) to anon;
grant execute on function public.submit_leave_public(uuid, text, date, date, text, text, text, text) to anon;
grant execute on function public.leave_status_public(text) to anon;
grant execute on function public.public_employee_list() to anon;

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

-- patch-v4: the employee's result email has no button (decision, balance and comment only). HR copy keeps 'Open the request'.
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
  if kind in ('result_approved', 'result_rejected') and not p_copy then
    link := null;
  elsif kind in ('result_approved', 'result_rejected') then
    link := case when base is null then null else base || '/index.html#/leave?req=' || r.id end;
    link_en := 'Open the request'; link_ar := 'فتح الطلب';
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


-- employees no longer track requests: close the public status lookup
revoke execute on function public.leave_status_public(text) from anon;


-- patch-v5: Marubeni Riyadh leave rules
--   30 days credited on every joining anniversary (from the first anniversary)
--   opening balance per employee as of a set date (imported from the leave tracker)
--   optional carry-over block that expires on a date (unused part is lost)
--   emergency leave deducts from the balance, extra leave types from the tracker

alter table public.employees add column if not exists leave_per_year numeric not null default 30;
alter table public.employees add column if not exists leave_opening numeric;
alter table public.employees add column if not exists leave_opening_date date;
alter table public.employees add column if not exists carry_expire_days numeric not null default 0;
alter table public.employees add column if not exists carry_expire_date date;

insert into public.leave_types (code, name_en, name_ar, name_ja, deducts_balance, sort) values
  ('maternity_paternity', 'Maternity / Paternity leave', 'إجازة أمومة / أبوة', '産休・育休', false, 40),
  ('time_in_lieu', 'Time off in lieu', 'إجازة بدل عمل', '代休', false, 45),
  ('work_from_home', 'Work from home', 'عمل من المنزل', '在宅勤務', false, 50),
  ('hajj', 'Hajj leave', 'إجازة حج', 'ハッジ休暇', false, 55),
  ('death', 'Bereavement leave', 'إجازة وفاة', '忌引休暇', false, 60),
  ('marriage', 'Marriage leave', 'إجازة زواج', '結婚休暇', false, 65)
on conflict (code) do nothing;
update public.leave_types set deducts_balance = true where code = 'emergency';

-- balance as of a date: opening + anniversary credits - expired carry-over - approved deducting leave
create or replace function public.leave_balance_at(emp uuid, as_of date, exclude uuid default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  e public.employees;
  od date; op numeric; credits numeric := 0; lost numeric := 0; used numeric; pend numeric; used_before_exp numeric;
  n int; d date;
begin
  select * into e from public.employees where id = emp;
  if e.id is null then return jsonb_build_object('entitlement', 0, 'carry', 0, 'used', 0, 'pending', 0, 'opening', 0, 'credited', 0, 'lost', 0); end if;
  od := coalesce(e.leave_opening_date, e.hire_date, as_of);
  op := coalesce(e.leave_opening, 0);
  if e.hire_date is not null then
    n := 1;
    loop
      d := (e.hire_date + make_interval(years => n))::date;
      exit when d > as_of or n > 80;
      if d > od then credits := credits + coalesce(e.leave_per_year, 30); end if;
      n := n + 1;
    end loop;
  end if;
  select coalesce(sum(l.days), 0) into used from public.leave_requests l
    where l.employee_id = emp and l.status = 'approved' and l.start_date >= od
      and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
  select coalesce(sum(l.days), 0) into pend from public.leave_requests l
    where l.employee_id = emp and l.status like 'pending%' and l.start_date >= od
      and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
  if coalesce(e.carry_expire_days, 0) > 0 and e.carry_expire_date is not null and as_of >= e.carry_expire_date then
    select coalesce(sum(l.days), 0) into used_before_exp from public.leave_requests l
      where l.employee_id = emp and l.status = 'approved' and l.start_date >= od and l.start_date < e.carry_expire_date
        and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
    lost := greatest(0, e.carry_expire_days - used_before_exp);
  end if;
  return jsonb_build_object(
    'entitlement', credits, 'carry', op - lost, 'used', used, 'pending', pend,
    'opening', op, 'opening_date', od, 'credited', credits, 'lost', lost,
    'per_year', coalesce(e.leave_per_year, 30));
end $$;
revoke all on function public.leave_balance_at(uuid, date, uuid) from public, anon;
grant execute on function public.leave_balance_at(uuid, date, uuid) to authenticated;

-- same name and shape as before, so approvals, emails and the decision page keep working
create or replace function public.leave_balance_of(emp uuid, yr int default null, exclude uuid default null) returns jsonb
language sql stable security definer set search_path = public as $$
  select public.leave_balance_at(emp,
    coalesce((select start_date from public.leave_requests where id = exclude), (now() at time zone 'Asia/Riyadh')::date),
    exclude)
$$;
revoke all on function public.leave_balance_of(uuid, int, uuid) from public, anon;
grant execute on function public.leave_balance_of(uuid, int, uuid) to authenticated;


-- patch-v6: carry-over rule and leave types
--   on each joining anniversary the unused balance carries over and must be used within 3 months,
--   whatever is left of it after those 3 months is lost (leave taken is counted against the carry-over first)
--   emergency leave is not used at the branch: hidden from every list

update public.leave_types set active = false, deducts_balance = false where code = 'emergency';

create or replace function public.leave_balance_at(emp uuid, as_of date, exclude uuid default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  e public.employees;
  od date; op numeric; per numeric; credits numeric := 0; lost numeric := 0; used_all numeric; pend numeric;
  n int; a date; dl date; amt numeric; u numeric; bal_before numeric;
  cur_amt numeric := 0; cur_dl date; cur_start date;
begin
  select * into e from public.employees where id = emp;
  if e.id is null then return jsonb_build_object('entitlement', 0, 'carry', 0, 'used', 0, 'pending', 0, 'opening', 0, 'credited', 0, 'lost', 0); end if;
  od := coalesce(e.leave_opening_date, e.hire_date, as_of);
  op := coalesce(e.leave_opening, 0);
  per := coalesce(e.leave_per_year, 30);

  -- carry-over block brought in with the opening balance
  if coalesce(e.carry_expire_days, 0) > 0 and e.carry_expire_date is not null then
    cur_amt := e.carry_expire_days; cur_dl := e.carry_expire_date; cur_start := od;
  end if;

  if e.hire_date is not null then
    n := 1;
    loop
      a := (e.hire_date + make_interval(years => n))::date;
      exit when n > 80;
      -- close the running carry-over block if its deadline comes before this anniversary
      if cur_amt > 0 and cur_dl <= least(a, as_of) and cur_dl > od then
        select coalesce(sum(l.days), 0) into u from public.leave_requests l
          where l.employee_id = emp and l.status = 'approved' and l.start_date >= cur_start and l.start_date < cur_dl
            and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
        lost := lost + greatest(0, cur_amt - u);
        cur_amt := 0;
      end if;
      exit when a > as_of;
      if a > od then
        select coalesce(sum(l.days), 0) into u from public.leave_requests l
          where l.employee_id = emp and l.status = 'approved' and l.start_date >= od and l.start_date < a
            and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
        bal_before := op + credits - lost - u;
        if bal_before > 0 then cur_amt := bal_before; cur_start := a; cur_dl := (a + interval '3 months')::date; end if;
        credits := credits + per;
      end if;
      n := n + 1;
    end loop;
  end if;
  if cur_amt > 0 and cur_dl <= as_of then
    select coalesce(sum(l.days), 0) into u from public.leave_requests l
      where l.employee_id = emp and l.status = 'approved' and l.start_date >= cur_start and l.start_date < cur_dl
        and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
    lost := lost + greatest(0, cur_amt - u);
    cur_amt := 0;
  end if;

  select coalesce(sum(l.days), 0) into used_all from public.leave_requests l
    where l.employee_id = emp and l.status = 'approved' and l.start_date >= od
      and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
  select coalesce(sum(l.days), 0) into pend from public.leave_requests l
    where l.employee_id = emp and l.status like 'pending%' and l.start_date >= od
      and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
  if cur_amt > 0 then
    select coalesce(sum(l.days), 0) into u from public.leave_requests l
      where l.employee_id = emp and l.status = 'approved' and l.start_date >= cur_start and l.start_date < cur_dl
        and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
    cur_amt := greatest(0, cur_amt - u);
  end if;

  return jsonb_build_object(
    'entitlement', credits, 'carry', op - lost, 'used', used_all, 'pending', pend,
    'opening', op, 'opening_date', od, 'credited', credits, 'lost', lost, 'per_year', per,
    'carry_left', cur_amt, 'carry_deadline', case when cur_amt > 0 then cur_dl end);
end $$;
revoke all on function public.leave_balance_at(uuid, date, uuid) from public, anon;
grant execute on function public.leave_balance_at(uuid, date, uuid) to authenticated;

-- patch-v7: nothing about salaries or money in the platform
--   the executive summary no longer returns payroll or per diem amounts
--   salary values are cleared from the employee records (the platform does not use them)

update public.employees set basic_salary = 0, housing_allowance = 0, other_allowance = 0
  where basic_salary <> 0 or housing_allowance <> 0 or other_allowance <> 0;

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
    'attendance', jsonb_build_object('expected', (select count(*) from pres), 'present', (select count(*) from pres where present)),
    'departments', coalesce((select jsonb_agg(x order by x->>'n' desc) from (
        select jsonb_build_object(
          'name', coalesce(a.department, ''),
          'n', count(*),
          'expected', (select count(*) from pres p where coalesce(p.department, '') = coalesce(a.department, '')),
          'present', (select count(*) from pres p where coalesce(p.department, '') = coalesce(a.department, '') and p.present),
          'violations', (select count(*) from public.violations v join public.employees e2 on e2.id = v.employee_id
                         where v.status <> 'cancelled' and v.date_from > td - 180 and coalesce(e2.department, '') = coalesce(a.department, ''))
        ) x from act a group by a.department) q), '[]'::jsonb),
    'away', coalesce((select jsonb_agg(jsonb_build_object(
        'name_en', e.full_name_en, 'name_ar', e.full_name_ar, 'title', e.job_title, 'department', e.department,
        'kind', l.kind, 'start', l.start_date, 'end', l.end_date, 'days', l.days,
        'destination', l.destination, 'scope', l.trip_scope, 'status', l.status) order by l.start_date)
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

-- patch-v8: carry-over requests and filling the leave form on the request page
--   unused annual leave is lost on the joining anniversary unless a carry-over request is approved;
--   approved days can be used for 3 months after the anniversary
--   the employee can upload the signed form or fill it on the page (typed name, optional drawn signature)

alter table public.leave_requests add column if not exists form_data jsonb;
insert into public.leave_types (code, name_en, name_ar, name_ja, deducts_balance, sort)
values ('carry_over', 'Carry-over request', 'طلب ترحيل إجازة', '休暇繰越申請', false, 15)
on conflict (code) do update set active = true, deducts_balance = false;

-- weekend days count only when the leave runs across them: Sun to Thu = 5 days, Sun to the next Sun = 8 days
-- leading and trailing weekend days and public holidays are not counted
create or replace function public.leave_count_days(a date, b date) returns numeric
language plpgsql stable security definer set search_path = public as $$
declare
  wk int[] := coalesce(array(select jsonb_array_elements_text(value)::int from public.settings where key = 'weekend'), array[5,6]);
  x date := a; y date := b;
begin
  while x <= y and ((extract(dow from x)::int = any (wk)) or x in (select day from public.holidays)) loop x := x + 1; end loop;
  while y >= x and ((extract(dow from y)::int = any (wk)) or y in (select day from public.holidays)) loop y := y - 1; end loop;
  if x > y then return 0; end if;
  return (select count(*) from generate_series(x, y, interval '1 day') g where g::date not in (select day from public.holidays));
end $$;

drop function if exists public.submit_leave_public(uuid, text, date, date, text, text, text, text);
create or replace function public.submit_leave_public(
  p_employee uuid, p_kind text, p_start date, p_end date, p_attachment text,
  p_destination text default null, p_trip_scope text default null, p_notes text default null,
  p_form jsonb default null, p_carry_days numeric default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  e public.employees;
  recent int;
  d numeric;
  v_code text;
  n int;
begin
  select count(*) into recent from public.public_attempts where at > now() - interval '10 minutes';
  if recent >= 30 then return jsonb_build_object('error', 'locked'); end if;
  insert into public.public_attempts (ok) values (true);

  select * into e from public.employees where id = p_employee and status <> 'terminated';
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if not exists (select 1 from public.leave_types where code = p_kind and active) then return jsonb_build_object('error', 'bad_kind'); end if;
  if p_kind = 'carry_over' then
    -- a carry-over request is tied to the employee's next leave year start (joining anniversary)
    if e.hire_date is null then return jsonb_build_object('error', 'generic'); end if;
    if coalesce(p_carry_days, 0) <= 0 or p_carry_days > 90 then return jsonb_build_object('error', 'bad_carry'); end if;
    n := 1;
    while (e.hire_date + make_interval(years => n))::date < ((now() at time zone 'Asia/Riyadh')::date - 31) and n < 80 loop n := n + 1; end loop;
    p_start := (e.hire_date + make_interval(years => n))::date;
    p_end := p_start;
  end if;
  if p_start is null or p_end is null or p_end < p_start or p_end - p_start > 120 then return jsonb_build_object('error', 'bad_dates'); end if;
  if coalesce(p_attachment, '') not like 'incoming/%' and (p_form is null or coalesce(btrim(p_form->>'signed_name'), '') = '') then return jsonb_build_object('error', 'need_file'); end if;
  if coalesce(p_attachment, '') not like 'incoming/%' then p_attachment := null; end if;

  if p_kind = 'carry_over' then
    d := p_carry_days;
  elsif p_kind = 'business_trip' or coalesce((select value #>> '{}' from public.settings where key = 'leave_count'), 'workdays') = 'calendar' then
    d := (p_end - p_start) + 1;
  else
    d := public.leave_count_days(p_start, p_end);
  end if;

  perform set_config('hr.bypass', 'on', true);
  insert into public.leave_requests (employee_id, kind, start_date, end_date, days, destination, trip_scope, notes,
    status, submitted_via, attachment_path, created_by, history, form_data)
  values (e.id, p_kind, p_start, p_end, d,
    case when p_kind = 'business_trip' then left(p_destination, 200) end,
    case when p_kind = 'business_trip' and p_trip_scope in ('domestic','international') then p_trip_scope end,
    left(p_notes, 2000), 'pending_hr', 'link', p_attachment, null,
    jsonb_build_array(jsonb_build_object('at', now(), 'by', e.full_name_en, 'role', 'employee', 'from', null, 'to', 'pending_hr')),
    case when p_form is null then null else jsonb_build_object('signed_name', left(p_form->>'signed_name', 120), 'in_out', left(p_form->>'in_out', 40), 'contact', left(p_form->>'contact', 40), 'signature', case when length(coalesce(p_form->>'signature', '')) < 300000 and p_form->>'signature' like 'data:image/png;base64,%' then p_form->>'signature' end, 'signed_at', now()) end)
  returning tracking_code into v_code;
  perform set_config('hr.bypass', 'off', true);
  return jsonb_build_object('code', v_code, 'days', d, 'name_en', e.full_name_en, 'name_ar', e.full_name_ar, 'has_email', e.email is not null);
end $$;

revoke all on function public.submit_leave_public(uuid, text, date, date, text, text, text, text, jsonb, numeric) from public;
grant execute on function public.submit_leave_public(uuid, text, date, date, text, text, text, text, jsonb, numeric) to anon, authenticated;

create or replace function public.leave_balance_at(emp uuid, as_of date, exclude uuid default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  e public.employees;
  od date; op numeric; per numeric; credits numeric := 0; lost numeric := 0; used_all numeric; pend numeric;
  n int; a date; dl date; amt numeric; u numeric; bal_before numeric;
  cur_amt numeric := 0; cur_dl date; cur_start date;
begin
  select * into e from public.employees where id = emp;
  if e.id is null then return jsonb_build_object('entitlement', 0, 'carry', 0, 'used', 0, 'pending', 0, 'opening', 0, 'credited', 0, 'lost', 0); end if;
  od := coalesce(e.leave_opening_date, e.hire_date, as_of);
  op := coalesce(e.leave_opening, 0);
  per := coalesce(e.leave_per_year, 30);

  -- carry-over block brought in with the opening balance
  if coalesce(e.carry_expire_days, 0) > 0 and e.carry_expire_date is not null then
    cur_amt := e.carry_expire_days; cur_dl := e.carry_expire_date; cur_start := od;
  end if;

  if e.hire_date is not null then
    n := 1;
    loop
      a := (e.hire_date + make_interval(years => n))::date;
      exit when n > 80;
      -- close the running carry-over block if its deadline comes before this anniversary
      if cur_amt > 0 and cur_dl <= least(a, as_of) and cur_dl > od then
        select coalesce(sum(l.days), 0) into u from public.leave_requests l
          where l.employee_id = emp and l.status = 'approved' and l.start_date >= cur_start and l.start_date < cur_dl
            and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
        lost := lost + greatest(0, cur_amt - u);
        cur_amt := 0;
      end if;
      exit when a > as_of;
      if a > od then
        select coalesce(sum(l.days), 0) into u from public.leave_requests l
          where l.employee_id = emp and l.status = 'approved' and l.start_date >= od and l.start_date < a
            and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
        bal_before := op + credits - lost - u;
        if bal_before > 0 then
          -- unused days are kept only with an approved carry-over request for this anniversary
          select coalesce(sum(l.days), 0) into amt from public.leave_requests l
            where l.employee_id = emp and l.kind = 'carry_over' and l.status = 'approved' and l.start_date = a and (exclude is null or l.id <> exclude);
          amt := least(bal_before, amt);
          lost := lost + (bal_before - amt);
          if amt > 0 then cur_amt := amt; cur_start := a; cur_dl := (a + interval '3 months')::date; end if;
        end if;
        credits := credits + per;
      end if;
      n := n + 1;
    end loop;
  end if;
  if cur_amt > 0 and cur_dl <= as_of then
    select coalesce(sum(l.days), 0) into u from public.leave_requests l
      where l.employee_id = emp and l.status = 'approved' and l.start_date >= cur_start and l.start_date < cur_dl
        and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
    lost := lost + greatest(0, cur_amt - u);
    cur_amt := 0;
  end if;

  select coalesce(sum(l.days), 0) into used_all from public.leave_requests l
    where l.employee_id = emp and l.status = 'approved' and l.start_date >= od
      and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
  select coalesce(sum(l.days), 0) into pend from public.leave_requests l
    where l.employee_id = emp and l.status like 'pending%' and l.start_date >= od
      and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
  if cur_amt > 0 then
    select coalesce(sum(l.days), 0) into u from public.leave_requests l
      where l.employee_id = emp and l.status = 'approved' and l.start_date >= cur_start and l.start_date < cur_dl
        and l.kind in (select code from public.leave_types where deducts_balance) and (exclude is null or l.id <> exclude);
    cur_amt := greatest(0, cur_amt - u);
  end if;

  return jsonb_build_object(
    'entitlement', credits, 'carry', op - lost, 'used', used_all, 'pending', pend,
    'opening', op, 'opening_date', od, 'credited', credits, 'lost', lost, 'per_year', per,
    'carry_left', cur_amt, 'carry_deadline', case when cur_amt > 0 then cur_dl end);
end $$;
revoke all on function public.leave_balance_at(uuid, date, uuid) from public, anon;
grant execute on function public.leave_balance_at(uuid, date, uuid) to authenticated;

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
    where l.status = 'approved' and l.kind <> 'carry_over'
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
    'attendance', jsonb_build_object('expected', (select count(*) from pres), 'present', (select count(*) from pres where present)),
    'departments', coalesce((select jsonb_agg(x order by x->>'n' desc) from (
        select jsonb_build_object(
          'name', coalesce(a.department, ''),
          'n', count(*),
          'expected', (select count(*) from pres p where coalesce(p.department, '') = coalesce(a.department, '')),
          'present', (select count(*) from pres p where coalesce(p.department, '') = coalesce(a.department, '') and p.present),
          'violations', (select count(*) from public.violations v join public.employees e2 on e2.id = v.employee_id
                         where v.status <> 'cancelled' and v.date_from > td - 180 and coalesce(e2.department, '') = coalesce(a.department, ''))
        ) x from act a group by a.department) q), '[]'::jsonb),
    'away', coalesce((select jsonb_agg(jsonb_build_object(
        'name_en', e.full_name_en, 'name_ar', e.full_name_ar, 'title', e.job_title, 'department', e.department,
        'kind', l.kind, 'start', l.start_date, 'end', l.end_date, 'days', l.days,
        'destination', l.destination, 'scope', l.trip_scope, 'status', l.status) order by l.start_date)
      from public.leave_requests l join public.employees e on e.id = l.employee_id
      where l.status in ('approved','pending_hr','pending_reviewer','pending_manager','pending_gm') and l.kind <> 'carry_over'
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
      'international', (select count(*) from public.leave_requests where kind = 'business_trip' and trip_scope = 'international' and status not in ('rejected','cancelled') and date_trunc('month', start_date) = date_trunc('month', td))),
    'leave_months', coalesce((select jsonb_agg(jsonb_build_object('m', to_char(m, 'YYYY-MM'),
        'leave', (select coalesce(sum(days), 0) from public.leave_requests where status = 'approved' and kind not in ('business_trip', 'carry_over') and date_trunc('month', start_date) = m),
        'trips', (select coalesce(sum(days), 0) from public.leave_requests where status = 'approved' and kind = 'business_trip' and date_trunc('month', start_date) = m),
        'violations', (select count(*) from public.violations where status <> 'cancelled' and date_trunc('month', date_from) = m)) order by m)
      from generate_series(date_trunc('month', td) - interval '5 months', date_trunc('month', td), interval '1 month') m), '[]'::jsonb),
    'leave_days_year', (select coalesce(sum(days), 0) from public.leave_requests where status = 'approved' and kind not in ('business_trip', 'carry_over') and extract(year from start_date) = extract(year from td)),
    'contracts', coalesce((select jsonb_agg(jsonb_build_object('name_en', full_name_en, 'name_ar', full_name_ar, 'title', job_title, 'end', contract_end) order by contract_end)
      from act where contract_end is not null and contract_end <= td + 90), '[]'::jsonb),
    'violations_cycle', (select count(*) from public.violations where status <> 'cancelled' and date_from between cs and ce),
    'present_today', (select count(*) from act a where not (extract(dow from td)::int = any (wk)) and td not in (select day from public.holidays)
        and not exists (select 1 from public.leave_requests l where l.employee_id = a.id and l.status = 'approved' and l.kind <> 'carry_over' and td between l.start_date and l.end_date)),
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

-- patch-v10: reminders at the review and General Manager steps also send HR a copy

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

    -- HR always gets it: as the one to act at the HR step, as a copy at the other steps
    for x in select q.email from public.role_recipients(array['admin','hr']) q where q.email is not null loop
      perform public.mail_leave(x.email, case when r.status = 'pending_hr' then 'your_turn' else 'update' end, r, e);
    end loop;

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

-- patch-v11: emails to the reviewers and the General Manager are in English and Japanese (others stay English and Arabic)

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
  jp boolean := false;
begin
  if to_addr is null or btrim(to_addr) = '' then return; end if;
  if coalesce((select (value #>> '{}')::boolean from public.settings where key = 'email_enabled'), true) = false then return; end if;
  base := case when app is null then null else regexp_replace(app, '/+$', '') end;
  -- the reviewers and the General Manager read English and Japanese
  jp := exists (select 1 from public.settings s, jsonb_array_elements(s.value) a
                where s.key in ('approvers_review', 'approvers_gm') and lower(btrim(a->>'email')) = lower(btrim(to_addr)));
  logo := case when base is null
    then '<span style="font-family:Arial Black,Arial,sans-serif;font-size:26px;font-weight:900;color:#C8102E;letter-spacing:-.5px">Marubeni</span>'
    else '<img src="' || base || '/marubeni-logo.png" alt="Marubeni" width="170" style="display:block;width:170px;height:auto;border:0">' end;

  -- who acts next, and the message
  if kind in ('result_approved', 'result_rejected') and not p_copy then
    link := null;
  elsif kind in ('result_approved', 'result_rejected') then
    link := case when base is null then null else base || '/index.html#/leave?req=' || r.id end;
    link_en := 'Open the request'; link_ar := 'فتح الطلب';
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

  if jp then
    kind_ar := coalesce((select coalesce(name_ja, name_en) from public.leave_types where code = r.kind), kind_en);
    if kind in ('decide', 'your_turn') then
      title_ar := 'ご判断をお願いします';
      sub_ar := '申請内容をご確認のうえ、承認または却下をお願いいたします。必要に応じてコメントをご記入ください。';
      badge_ar := '対応待ち';
    elsif r.status = 'approved' then
      title_ar := '申請は承認されました'; sub_ar := e.full_name_en || ' さんの申請はすべての承認が完了しました。'; badge_ar := '承認済み';
    elsif r.status = 'rejected' then
      title_ar := '申請は承認されませんでした'; sub_ar := e.full_name_en || ' さんの申請は承認されませんでした。'; badge_ar := '却下';
    else
      title_ar := '申請の進捗のお知らせ'; sub_ar := '申請が次の承認ステップに進みました。'; badge_ar := '進行中';
    end if;
    link_ar := case when p_link is not null then '内容を確認して判断する' else '申請を開く' end;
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

  if jp then
    html := regexp_replace(html, '([0-9]+(\.[0-9]+)?) days / يوم', '\1 days / \1日間', 'g');
    html := replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(html, 'الموارد البشرية</div>', '人事</div>'), 'المراجعة</div>', 'レビュー</div>'), 'المدير المباشر</div>', '上司</div>'), 'المدير العام</div>', 'GM</div>'), 'الرصيد المتبقي', '有給休暇の残日数'), 'days / يوم', 'days / 日'), 'قبل الطلب', '申請前'), '>ملاحظة<', '>コメント<'), '>السبب<', '>却下理由<'), 'مسار الموافقة', '承認ルート'), '>الموظف<', '>申請者<'), '>النوع<', '>休暇の種類<'), '>التاريخ<', '>期間<'), '>الوجهة<', '>出張先<'), 'رسالة تلقائية من نظام الموارد البشرية، نرجو عدم الرد عليها.', '本メールは HR OS から自動送信されています。ご返信はご遠慮ください。'), 'تطوير: خديجة كنانة', '開発：ハディージャ・キナーナ'), 'direction:rtl;text-align:right', 'direction:ltr;text-align:left'), 'direction:rtl', 'direction:ltr');
    html := replace(html, 'Tahoma,Arial,sans-serif', '"Yu Gothic UI","Yu Gothic",Meiryo,"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif');
    html := replace(html, 'font-family:Segoe UI,Arial,Helvet', 'font-family:Segoe UI,"Yu Gothic UI","Yu Gothic",Meiryo,"Hiragino Sans","Noto Sans JP",Arial,Helvet');
    html := replace(html, '<html><head>', '<html lang="ja"><head><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap" rel="stylesheet">');
  end if;
  if p_copy then subj := 'Copy / نسخة: ' || subj; end if;
  insert into public.email_outbox (to_email, subject, body_html) values (btrim(to_addr), subj, html);
end $$;


-- Japanese names of the leave types as used in Japanese companies
update public.leave_types set name_ja = case code
  when 'annual' then '年次有給休暇' when 'sick' then '病気休暇' when 'unpaid' then '無給休暇' when 'business_trip' then '出張'
  when 'maternity_paternity' then '産前産後休暇・育児休暇' when 'time_in_lieu' then '代休' when 'work_from_home' then '在宅勤務'
  when 'hajj' then 'ハッジ（巡礼）休暇' when 'death' then '忌引休暇' when 'marriage' then '結婚休暇' when 'carry_over' then '有給休暇繰越申請'
  when 'other' then 'その他' else name_ja end;
