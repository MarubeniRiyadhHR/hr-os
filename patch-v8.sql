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
