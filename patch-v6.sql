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
