-- Each profile is a separately permissioned aggregate. Keep local log order.
create table public.forma_profiles (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
 name text not null check (length(trim(name)) between 1 and 60),
 height numeric not null check (height between 30 and 280),
 logs jsonb not null default '[]' check (jsonb_typeof(logs)='array'),
 goals jsonb not null default '{}' check (jsonb_typeof(goals)='object'),
 revision bigint not null default 1,
 updated_at timestamptz not null default now()
);
create index on public.forma_profiles(owner_id);
create table public.forma_access (
 profile_id uuid not null references public.forma_profiles(id) on delete cascade,
 member_id uuid not null references auth.users(id) on delete cascade,
 can_edit boolean not null default false,
 primary key (profile_id,member_id)
);
create index on public.forma_access(member_id);
alter table public.forma_profiles enable row level security;
alter table public.forma_access enable row level security;
revoke all on public.forma_profiles,public.forma_access from public,anon,authenticated;
grant select,delete on public.forma_profiles to authenticated;
grant insert(id,name,height,logs,goals),update(name,height,logs,goals) on public.forma_profiles to authenticated;
-- Only trusted server-side administration can provision or revoke approved sharing.
grant select on public.forma_access to authenticated;
create policy own_permissions on public.forma_access for select to authenticated
 using (member_id=(select auth.uid()));
create policy read_profiles on public.forma_profiles for select to authenticated
 using (owner_id=(select auth.uid()) or id in (select profile_id from public.forma_access where member_id=(select auth.uid())));
create policy new_profile on public.forma_profiles for insert to authenticated
 with check (owner_id=(select auth.uid()));
create policy edit_profile on public.forma_profiles for update to authenticated
 using (owner_id=(select auth.uid()) or id in (select profile_id from public.forma_access where member_id=(select auth.uid()) and can_edit));
create policy delete_profile on public.forma_profiles for delete to authenticated
 using (owner_id=(select auth.uid()));

create function public.forma_validate() returns trigger language plpgsql set search_path='' as $$
declare r jsonb; last_day date; i integer; g record;
begin
 if tg_op='UPDATE' then new.revision:=old.revision+1; end if;
 new.updated_at:=clock_timestamp();
 for r in select value from jsonb_array_elements(new.logs) loop
  if jsonb_typeof(r)<>'array' or jsonb_array_length(r) not in (4,9)
    or (r->>0) is null or (r->>0) !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
    or (r->>0)::date<=last_day or jsonb_typeof(r->1)<>'number'
  then raise exception 'Invalid record or non-unique date'; end if;
  last_day:=(r->>0)::date;
  for i in 1..jsonb_array_length(r)-1 loop
   if jsonb_typeof(r->i)<>'null' and (jsonb_typeof(r->i)<>'number'
      or (r->>i)::numeric <=0 or (r->>i)::numeric > (case i when 1 then 1000 when 2 then 99.9 else 600 end))
   then raise exception 'Invalid measurement'; end if;
  end loop;
 end loop;
 for g in select * from jsonb_each(new.goals) loop
  if g.key !~ '^[0-6]$' or jsonb_typeof(g.value)<>'number' or g.value::numeric not between 0.1 and 1000
  then raise exception 'Invalid goal'; end if;
 end loop;
 return new;
end $$;
revoke all on function public.forma_validate() from public,anon,authenticated;
create trigger validate_forma before insert or update on public.forma_profiles
 for each row execute function public.forma_validate();
