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
