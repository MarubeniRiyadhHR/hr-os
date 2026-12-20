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
