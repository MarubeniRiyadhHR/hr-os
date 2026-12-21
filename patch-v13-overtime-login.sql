-- =========================================================
-- v13: Overtime drivers login (name + password)
-- Run once in Supabase SQL Editor after patch-v12. Safe to run again.
-- =========================================================

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.ot_creds (
  driver        text primary key,
  pass_hash     text not null,
  must_change   boolean not null default true,
  fails         int not null default 0,
  locked_until  timestamptz,
  last_login    timestamptz,
  updated_at    timestamptz not null default now()
);
create table if not exists public.ot_sessions (
  token       uuid primary key default gen_random_uuid(),
  driver      text not null,
  created_at  timestamptz not null default now(),
  last_seen   timestamptz not null default now()
);
create index if not exists ot_sessions_driver_idx on public.ot_sessions (driver);

alter table public.ot_creds enable row level security;
alter table public.ot_sessions enable row level security;
revoke all on public.ot_creds from anon, authenticated;
revoke all on public.ot_sessions from anon, authenticated;

-- the old phone-code functions are replaced by login sessions
drop function if exists public.ot_submit(jsonb);
drop function if exists public.ot_my_entries(uuid[]);
drop function if exists public.ot_update_entry(uuid, date, time, time, text, text[], text);
drop function if exists public.ot_delete_entry(uuid);
drop function if exists public.ot_driver_history(text, date, date);
drop function if exists public.ot_check_dupes(jsonb);

-- driver of a valid session (180 days since last use, driver still in the list)
create or replace function public.ot_who(p_token uuid) returns text
language plpgsql security definer set search_path = public as $$
declare d text;
begin
  select s.driver into d from ot_sessions s
   where s.token = p_token and s.last_seen > now() - interval '180 days';
  if d is null then raise exception 'session'; end if;
  if not exists (select 1 from settings st, jsonb_array_elements_text(coalesce(st.value->'drivers', '[]'::jsonb)) x
                 where st.key = 'overtime' and x = d) then
    raise exception 'session';
  end if;
  update ot_sessions set last_seen = now() where token = p_token and last_seen < now() - interval '1 hour';
  return d;
end;
$$;

create or replace function public.ot_login(p_driver text, p_password text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare c ot_creds; tok uuid;
begin
  select * into c from ot_creds where driver = p_driver;
  if c.driver is null then return jsonb_build_object('error', 'no_pw'); end if;
  if c.locked_until is not null and c.locked_until > now() then return jsonb_build_object('error', 'locked'); end if;
  if c.pass_hash <> crypt(coalesce(p_password, ''), c.pass_hash) then
    update ot_creds set fails = case when fails + 1 >= 5 then 0 else fails + 1 end,
                        locked_until = case when fails + 1 >= 5 then now() + interval '15 minutes' else null end
     where driver = p_driver;
    return jsonb_build_object('error', case when c.fails + 1 >= 5 then 'locked' else 'bad' end);
  end if;
  update ot_creds set fails = 0, locked_until = null, last_login = now() where driver = p_driver;
  insert into ot_sessions (driver) values (p_driver) returning token into tok;
  return jsonb_build_object('token', tok, 'driver', p_driver, 'must_change', c.must_change);
end;
$$;

create or replace function public.ot_session(p_token uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare d text;
begin
  d := ot_who(p_token);
  return jsonb_build_object('driver', d, 'must_change', coalesce((select must_change from ot_creds where driver = d), true));
exception when others then
  return null;
end;
$$;

create or replace function public.ot_set_password(p_token uuid, p_new text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare d text := ot_who(p_token);
begin
  if p_new is null or length(p_new) < 4 or length(p_new) > 64 then raise exception 'short'; end if;
  update ot_creds set pass_hash = crypt(p_new, gen_salt('bf')), must_change = false, updated_at = now() where driver = d;
  delete from ot_sessions where driver = d and token <> p_token;
end;
$$;

create or replace function public.ot_logout(p_token uuid) returns void
language sql security definer set search_path = public as $$
  delete from ot_sessions where token = p_token
$$;

create or replace function public.ot_submit(p_token uuid, p_rows jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare d text := ot_who(p_token); r jsonb; n int := 0; b uuid := gen_random_uuid();
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) = 0 or jsonb_array_length(p_rows) > 20 then raise exception 'bad_rows'; end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    if (r->>'work_date')::date > current_date + 1 or (r->>'work_date')::date < current_date - 60 then raise exception 'bad_date'; end if;
    insert into ot_entries (driver, work_date, start_time, end_time, route, passengers, comment, batch_id)
    values (d, (r->>'work_date')::date, (r->>'start_time')::time, (r->>'end_time')::time, left(r->>'route', 80),
      coalesce(array(select left(x, 60) from jsonb_array_elements_text(coalesce(r->'passengers', '[]'::jsonb)) x limit 20), '{}'),
      nullif(left(coalesce(r->>'comment', ''), 500), ''), b);
    n := n + 1;
  end loop;
  return n;
end;
$$;

create or replace function public.ot_history(p_token uuid, p_from date, p_to date)
returns table (id uuid, work_date date, start_time time, end_time time, route text,
               passengers text[], comment text, created_at timestamptz, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare d text := ot_who(p_token);
begin
  return query
    select e.id, e.work_date, e.start_time, e.end_time, e.route, e.passengers, e.comment, e.created_at, e.updated_at
    from ot_entries e
    where e.driver = d and e.work_date between p_from and least(p_to, p_from + 62)
    order by e.work_date, e.start_time, e.created_at;
end;
$$;

create or replace function public.ot_check_dupes(p_token uuid, p_rows jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare d text := ot_who(p_token); res jsonb;
begin
  select coalesce(jsonb_agg(exists (
    select 1 from ot_entries e
    where e.driver = d and e.work_date = (r->>'work_date')::date
      and e.start_time = (r->>'start_time')::time and e.end_time = (r->>'end_time')::time
      and e.route = r->>'route'
      and (r->>'skip_id' is null or e.id <> (r->>'skip_id')::uuid)
  ) order by n), '[]'::jsonb) into res
  from jsonb_array_elements(p_rows) with ordinality as x(r, n);
  return res;
end;
$$;

create or replace function public.ot_update_entry(
  p_token uuid, p_id uuid, p_work_date date, p_start time, p_end time,
  p_route text, p_passengers text[], p_comment text)
returns void
language plpgsql security definer set search_path = public as $$
declare d text := ot_who(p_token);
begin
  if p_work_date < current_date - ot_edit_days() or p_work_date > current_date + 1 then raise exception 'locked'; end if;
  update ot_entries
     set work_date = p_work_date, start_time = p_start, end_time = p_end,
         route = left(p_route, 80), passengers = coalesce(p_passengers, '{}'),
         comment = nullif(left(coalesce(p_comment, ''), 500), ''), updated_at = now()
   where id = p_id and driver = d and work_date >= current_date - ot_edit_days();
  if not found then raise exception 'locked'; end if;
end;
$$;

create or replace function public.ot_delete_entry(p_token uuid, p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare d text := ot_who(p_token);
begin
  delete from ot_entries where id = p_id and driver = d and work_date >= current_date - ot_edit_days();
  if not found then raise exception 'locked'; end if;
end;
$$;

-- ---------------------------------------------------------
-- HR only: password status and reset
-- ---------------------------------------------------------
create or replace function public.ot_admin_status()
returns table (driver text, has_pw boolean, must_change boolean, last_login timestamptz, locked boolean, devices int)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_hr() then raise exception 'not allowed'; end if;
  return query
    select c.driver, true, c.must_change, c.last_login, coalesce(c.locked_until > now(), false),
           (select count(*)::int from ot_sessions s where s.driver = c.driver and s.last_seen > now() - interval '180 days')
    from ot_creds c;
end;
$$;

create or replace function public.ot_admin_reset(p_driver text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare tmp text := lpad((floor(random() * 1000000))::int::text, 6, '0');
begin
  if not public.is_hr() then raise exception 'not allowed'; end if;
  insert into ot_creds (driver, pass_hash, must_change, fails, locked_until, updated_at)
  values (p_driver, crypt(tmp, gen_salt('bf')), true, 0, null, now())
  on conflict (driver) do update set pass_hash = excluded.pass_hash, must_change = true, fails = 0, locked_until = null, updated_at = now();
  delete from ot_sessions where driver = p_driver;
  return tmp;
end;
$$;

create or replace function public.ot_admin_signout(p_driver text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_hr() then raise exception 'not allowed'; end if;
  delete from ot_sessions where driver = p_driver;
end;
$$;

revoke all on function public.ot_who(uuid) from public, anon, authenticated;
revoke all on function public.ot_login(text, text) from public;
revoke all on function public.ot_session(uuid) from public;
revoke all on function public.ot_set_password(uuid, text) from public;
revoke all on function public.ot_logout(uuid) from public;
revoke all on function public.ot_submit(uuid, jsonb) from public;
revoke all on function public.ot_history(uuid, date, date) from public;
revoke all on function public.ot_check_dupes(uuid, jsonb) from public;
revoke all on function public.ot_update_entry(uuid, uuid, date, time, time, text, text[], text) from public;
revoke all on function public.ot_delete_entry(uuid, uuid) from public;
revoke all on function public.ot_admin_status() from public, anon;
revoke all on function public.ot_admin_reset(text) from public, anon;
revoke all on function public.ot_admin_signout(text) from public, anon;

grant execute on function public.ot_login(text, text) to anon, authenticated;
grant execute on function public.ot_session(uuid) to anon, authenticated;
grant execute on function public.ot_set_password(uuid, text) to anon, authenticated;
grant execute on function public.ot_logout(uuid) to anon, authenticated;
grant execute on function public.ot_submit(uuid, jsonb) to anon, authenticated;
grant execute on function public.ot_history(uuid, date, date) to anon, authenticated;
grant execute on function public.ot_check_dupes(uuid, jsonb) to anon, authenticated;
grant execute on function public.ot_update_entry(uuid, uuid, date, time, time, text, text[], text) to anon, authenticated;
grant execute on function public.ot_delete_entry(uuid, uuid) to anon, authenticated;
grant execute on function public.ot_admin_status() to authenticated;
grant execute on function public.ot_admin_reset(text) to authenticated;
grant execute on function public.ot_admin_signout(text) to authenticated;
