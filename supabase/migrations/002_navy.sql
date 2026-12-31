alter table public.forma_profiles add column sex text check (sex in ('F','M'));
grant insert(sex),update(sex) on public.forma_profiles to authenticated;

-- Original rows remain valid. The optional tenth element is neck circumference.
create or replace function public.forma_validate() returns trigger language plpgsql set search_path='' as $$
declare r jsonb; last_day date; i integer; g record;
begin
 if tg_op='UPDATE' then new.revision:=old.revision+1; end if;
 new.updated_at:=clock_timestamp();
 for r in select value from jsonb_array_elements(new.logs) loop
  if jsonb_typeof(r)<>'array' or jsonb_array_length(r) not in (4,9,10,11)
    or (r->>0) is null or (r->>0) !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
    or (r->>0)::date<=last_day or jsonb_typeof(r->1)<>'number'
  then raise exception 'Invalid record or non-unique date'; end if;
  last_day:=(r->>0)::date;
  if jsonb_array_length(r)=11 and ((r->10) is distinct from 'true'::jsonb or jsonb_typeof(r->9)<>'number')
  then raise exception 'Invalid inferred neck marker'; end if;
  for i in 1..least(9,jsonb_array_length(r)-1) loop
   if jsonb_typeof(r->i)<>'null' and (jsonb_typeof(r->i)<>'number'
      or (r->>i)::numeric <=0 or (r->>i)::numeric > (case i when 1 then 1000 when 2 then 99.9 else 600 end))
   then raise exception 'Invalid measurement'; end if;
  end loop;
 end loop;
 for g in select * from jsonb_each(new.goals) loop
  if g.key !~ '^(0|[1-6]|1[0-5])$' or jsonb_typeof(g.value)<>'number' or g.value::numeric not between 0.001 and 1000
  then raise exception 'Invalid goal'; end if;
 end loop;
 return new;
end $$;
