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

create or replace function public.mail_leave(to_addr text, kind text, r public.leave_requests, e public.employees) returns void
language plpgsql security definer set search_path = public as $$
declare
  app text := nullif((select value #>> '{}' from public.settings where key = 'app_url'), '');
  base text;
  kind_en text := case r.kind when 'annual' then 'Annual leave' when 'sick' then 'Sick leave' when 'emergency' then 'Emergency leave' when 'unpaid' then 'Unpaid leave' when 'business_trip' then 'Business trip' else 'Leave' end;
  kind_ar text := case r.kind when 'annual' then 'إجازة سنوية' when 'sick' then 'إجازة مرضية' when 'emergency' then 'إجازة اضطرارية' when 'unpaid' then 'إجازة بدون راتب' when 'business_trip' then 'انتداب' else 'إجازة' end;
  stage_en text := case coalesce(r.rejected_stage, '') when 'pending_hr' then 'HR' when 'pending_reviewer' then 'Review' when 'pending_manager' then 'Direct manager' when 'pending_gm' then 'General Manager' else '' end;
  stage_ar text := case coalesce(r.rejected_stage, '') when 'pending_hr' then 'الموارد البشرية' when 'pending_reviewer' then 'المراجعة' when 'pending_manager' then 'المدير المباشر' when 'pending_gm' then 'المدير العام' else '' end;
  subj text;
  head_en text;
  head_ar text;
  link text;
  link_label text;
  bal text := '';
  details text;
begin
  if to_addr is null or btrim(to_addr) = '' then return; end if;
  if coalesce((select (value #>> '{}')::boolean from public.settings where key = 'email_enabled'), true) = false then return; end if;
  base := case when app is null then null else regexp_replace(app, '/+$', '') end;

  if kind in ('result_approved', 'result_rejected') then
    link := case when base is null then null else base || '/request.html?track=' || r.tracking_code end;
    link_label := 'Track your request / تابع طلبك';
  else
    link := case when base is null then null else base || '/index.html#/leave?req=' || r.id end;
    link_label := 'Open in HR OS / افتح الطلب';
  end if;

  if kind = 'new' then
    subj := 'New ' || kind_en || ' request: ' || e.full_name_en;
    head_en := 'A new ' || lower(kind_en) || ' request was submitted by ' || e.full_name_en || '. Please review it.';
    head_ar := 'طلب ' || kind_ar || ' جديد من ' || coalesce(e.full_name_ar, e.full_name_en) || '. يرجى مراجعته.';
  elsif kind = 'your_turn' then
    subj := 'Waiting for your approval: ' || kind_en || ', ' || e.full_name_en;
    head_en := 'This request has passed the previous step and is waiting for your decision.';
    head_ar := 'هذا الطلب اجتاز المرحلة السابقة وهو بانتظار قرارك.';
  elsif kind = 'result_approved' then
    subj := 'Approved: your ' || lower(kind_en) || ' request';
    head_en := 'Dear ' || e.full_name_en || ', your request has been approved.';
    head_ar := 'عزيزي ' || coalesce(e.full_name_ar, e.full_name_en) || '، تم اعتماد طلبك.';
    if r.kind = 'annual' and r.balance_after is not null then
      bal := '<p><b>Remaining balance / الرصيد المتبقي:</b> ' || r.balance_after || '</p>';
    end if;
  elsif kind = 'result_rejected' then
    subj := 'Not approved: your ' || lower(kind_en) || ' request';
    head_en := 'Dear ' || e.full_name_en || ', your request was not approved at the ' || stage_en || ' step.';
    head_ar := 'عزيزي ' || coalesce(e.full_name_ar, e.full_name_en) || '، لم يعتمد طلبك في مرحلة ' || stage_ar || '.';
  else
    subj := kind_en || ', ' || e.full_name_en || ': ' || case r.status
      when 'pending_reviewer' then 'approved by HR, now with the reviewer'
      when 'pending_manager' then 'now with the direct manager'
      when 'pending_gm' then 'now with the General Manager'
      when 'approved' then 'fully approved'
      when 'rejected' then 'not approved at ' || stage_en
      when 'cancelled' then 'cancelled'
      else replace(r.status, '_', ' ') end;
    head_en := 'Update on the request of ' || e.full_name_en || '.';
    head_ar := 'تحديث على طلب ' || coalesce(e.full_name_ar, e.full_name_en) || '.';
    if r.status = 'rejected' then
      head_en := head_en || ' Rejected at the ' || stage_en || ' step.';
      head_ar := head_ar || ' رفض في مرحلة ' || stage_ar || '.';
    end if;
  end if;

  details := '<table style="border-collapse:collapse;font-size:14px;margin:12px 0">'
    || '<tr><td style="padding:4px 14px 4px 0;color:#666">Employee / الموظف</td><td><b>' || e.full_name_en || coalesce(' / ' || e.full_name_ar, '') || '</b></td></tr>'
    || '<tr><td style="padding:4px 14px 4px 0;color:#666">Type / النوع</td><td>' || kind_en || ' / ' || kind_ar || '</td></tr>'
    || '<tr><td style="padding:4px 14px 4px 0;color:#666">Dates / التاريخ</td><td>' || to_char(r.start_date, 'DD Mon YYYY') || ' - ' || to_char(r.end_date, 'DD Mon YYYY') || ' (' || r.days || ')</td></tr>'
    || coalesce('<tr><td style="padding:4px 14px 4px 0;color:#666">Destination / الوجهة</td><td>' || r.destination || '</td></tr>', '')
    || '</table>';

  insert into public.email_outbox (to_email, subject, body_html) values (
    btrim(to_addr), subj,
    '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;color:#15171C">'
    || '<div style="border-bottom:3px solid #C8102E;padding-bottom:8px;margin-bottom:16px"><b style="color:#C8102E;font-size:18px">Marubeni</b> <span style="color:#777">HR OS . Riyadh Branch</span></div>'
    || '<p>' || head_en || '</p><p dir="rtl" style="text-align:right">' || head_ar || '</p>'
    || details || bal
    || case when r.rejection_reason is not null and r.status = 'rejected' then '<div style="background:#FCEBED;color:#9E0B23;border-radius:8px;padding:10px 14px;margin:10px 0"><b>Reason / السبب:</b> ' || r.rejection_reason || '</div>' else '' end
    || case when link is null then '' else '<p><a href="' || link || '" style="display:inline-block;background:#C8102E;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px">' || link_label || '</a></p>' end
    || '<p style="color:#999;font-size:12px;margin-top:24px">Marubeni Corporation . Riyadh Branch</p></div>');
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
