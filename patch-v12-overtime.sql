-- =========================================================
-- v12: Overtime (drivers)
-- Run once in Supabase SQL Editor. Safe to run again.
-- =========================================================

create table if not exists public.ot_entries (
  id          uuid primary key default gen_random_uuid(),
  driver      text not null,
  work_date   date not null,
  start_time  time not null,
  end_time    time not null,
  route       text not null,
  passengers  text[] not null default '{}',
  comment     text,
  batch_id    uuid,
  edit_token  uuid not null default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz
);
create index if not exists ot_entries_date_idx on public.ot_entries (work_date, driver);
create unique index if not exists ot_entries_token_idx on public.ot_entries (edit_token);

alter table public.ot_entries enable row level security;
revoke all on public.ot_entries from anon;
grant select, insert, update, delete on public.ot_entries to authenticated;

drop policy if exists ot_hr_all on public.ot_entries;
create policy ot_hr_all on public.ot_entries for all to authenticated
  using (public.is_hr()) with check (public.is_hr());

-- default settings (kept in the existing settings table under key 'overtime')
insert into public.settings (key, value) values ('overtime', '{
  "regStart": "07:40", "regEnd": "17:30",
  "rateLow": 1.5, "rateHigh": 2, "nightStart": "00:00", "nightEnd": "06:00",
  "weekend": [5, 6], "editDays": 7, "cycleStart": 16,
  "drivers": ["ADNAN", "MITHAQ", "RASHEED", "ANAMUL", "MAURICIO"],
  "routes": [
    {"en": "Office", "ar": "المكتب"}, {"en": "GM KAFD", "ar": "كافد"}, {"en": "Nakhla", "ar": "النخلة"},
    {"en": "Bank", "ar": "البنك"}, {"en": "Airport", "ar": "المطار"}, {"en": "Mauri", "ar": "موري الطباخ"},
    {"en": "Hotel", "ar": "الفندق"}, {"en": "Shopping", "ar": "تسوق"}
  ],
  "passengers": ["Toyoda-san", "Mizunoya-san", "Anamul-san", "A.Razzak-san", "Alsalem-san", "Lama-san", "Khadijah-san", "Yasser-san", "Jehad-san", "Kita-san"]
}'::jsonb)
on conflict (key) do nothing;

-- ---------------------------------------------------------
-- Public functions for the drivers page (no account).
-- Drivers can only add entries and see / edit / delete the
-- entries whose private edit code is saved on their phone.
-- ---------------------------------------------------------
create or replace function public.ot_public_config() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce((select value from settings where key = 'overtime'), '{}'::jsonb)
         - 'rateLow' - 'rateHigh' - 'nightStart' - 'nightEnd'
$$;

create or replace function public.ot_edit_days() returns int
language sql stable security definer set search_path = public as $$
  select coalesce((select (value->>'editDays')::int from settings where key = 'overtime'), 7)
$$;

create or replace function public.ot_submit(p_rows jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare r jsonb; n int := 0; b uuid := gen_random_uuid();
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) = 0 or jsonb_array_length(p_rows) > 20 then
    raise exception 'bad_rows';
  end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    if (r->>'work_date')::date > current_date + 1 or (r->>'work_date')::date < current_date - 60 then
      raise exception 'bad_date';
    end if;
    insert into ot_entries (driver, work_date, start_time, end_time, route, passengers, comment, batch_id, edit_token)
    values (
      left(r->>'driver', 60), (r->>'work_date')::date, (r->>'start_time')::time, (r->>'end_time')::time,
      left(r->>'route', 80),
      coalesce(array(select left(x, 60) from jsonb_array_elements_text(coalesce(r->'passengers', '[]'::jsonb)) x limit 20), '{}'),
      nullif(left(coalesce(r->>'comment', ''), 500), ''), b, (r->>'edit_token')::uuid);
    n := n + 1;
  end loop;
  return n;
end;
$$;

create or replace function public.ot_my_entries(tokens uuid[])
returns setof public.ot_entries
language sql stable security definer set search_path = public as $$
  select * from ot_entries
  where edit_token = any(tokens) and work_date >= current_date - 40
  order by work_date desc, start_time
$$;

create or replace function public.ot_update_entry(
  p_token uuid, p_work_date date, p_start time, p_end time,
  p_route text, p_passengers text[], p_comment text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_work_date < current_date - ot_edit_days() or p_work_date > current_date + 1 then
    raise exception 'locked';
  end if;
  update ot_entries
     set work_date = p_work_date, start_time = p_start, end_time = p_end,
         route = left(p_route, 80), passengers = coalesce(p_passengers, '{}'),
         comment = nullif(left(coalesce(p_comment, ''), 500), ''), updated_at = now()
   where edit_token = p_token and work_date >= current_date - ot_edit_days();
  if not found then raise exception 'locked'; end if;
end;
$$;

create or replace function public.ot_delete_entry(p_token uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from ot_entries where edit_token = p_token and work_date >= current_date - ot_edit_days();
  if not found then raise exception 'locked'; end if;
end;
$$;

-- a driver's own record (read only), for the history on the drivers page
create or replace function public.ot_driver_history(p_driver text, p_from date, p_to date)
returns table (id uuid, driver text, work_date date, start_time time, end_time time, route text,
               passengers text[], comment text, created_at timestamptz, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select e.id, e.driver, e.work_date, e.start_time, e.end_time, e.route, e.passengers, e.comment, e.created_at, e.updated_at
  from ot_entries e
  where e.driver = p_driver
    and e.work_date between greatest(p_from, current_date - 120) and least(p_to, greatest(p_from, current_date - 120) + 62)
  order by e.work_date, e.start_time, e.created_at
$$;

-- which of the new rows already exist exactly (same driver, day, times and destination)
create or replace function public.ot_check_dupes(p_rows jsonb) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(exists (
    select 1 from ot_entries e
    where e.driver = r->>'driver' and e.work_date = (r->>'work_date')::date
      and e.start_time = (r->>'start_time')::time and e.end_time = (r->>'end_time')::time
      and e.route = r->>'route'
      and (r->>'skip_token' is null or e.edit_token <> (r->>'skip_token')::uuid)
  ) order by n), '[]'::jsonb)
  from jsonb_array_elements(p_rows) with ordinality as x(r, n)
$$;

revoke all on function public.ot_public_config() from public;
revoke all on function public.ot_driver_history(text, date, date) from public;
revoke all on function public.ot_check_dupes(jsonb) from public;
grant execute on function public.ot_driver_history(text, date, date) to anon, authenticated;
grant execute on function public.ot_check_dupes(jsonb) to anon, authenticated;
revoke all on function public.ot_edit_days() from public, anon;
revoke all on function public.ot_submit(jsonb) from public;
revoke all on function public.ot_my_entries(uuid[]) from public;
revoke all on function public.ot_update_entry(uuid, date, time, time, text, text[], text) from public;
revoke all on function public.ot_delete_entry(uuid) from public;

grant execute on function public.ot_public_config() to anon, authenticated;
grant execute on function public.ot_edit_days() to authenticated;
grant execute on function public.ot_submit(jsonb) to anon, authenticated;
grant execute on function public.ot_my_entries(uuid[]) to anon, authenticated;
grant execute on function public.ot_update_entry(uuid, date, time, time, text, text[], text) to anon, authenticated;
grant execute on function public.ot_delete_entry(uuid) to anon, authenticated;
