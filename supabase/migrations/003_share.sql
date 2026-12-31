-- One active, revocable capability per owner. New profiles never join automatically.
create table public.forma_links (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 first_profile uuid not null references public.forma_profiles(id) on delete cascade,
 second_profile uuid not null references public.forma_profiles(id) on delete cascade,
 token text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text,'-',''),
 expires_at timestamptz not null default (now()+interval '30 days'),
 check(first_profile<>second_profile),
 check(expires_at>now() and expires_at<=now()+interval '90 days')
);
alter table public.forma_links enable row level security;
revoke all on public.forma_links from public,anon,authenticated;
grant select,delete on public.forma_links to authenticated;
grant insert(first_profile,second_profile,expires_at) on public.forma_links to authenticated;
create policy read_own_link on public.forma_links for select to authenticated using(owner_id=(select auth.uid()));
create policy revoke_own_link on public.forma_links for delete to authenticated using(owner_id=(select auth.uid()));
create policy create_own_link on public.forma_links for insert to authenticated with check(
 owner_id=(select auth.uid()) and
 first_profile in (select id from public.forma_profiles where owner_id=(select auth.uid())) and
 second_profile in (select id from public.forma_profiles where owner_id=(select auth.uid()))
);
create schema forma_private;
revoke all on schema forma_private from public;
grant usage on schema forma_private to anon,authenticated;
create function forma_private.view_pair(link_token text) returns jsonb
 language sql stable security definer set search_path='' as $$
 select jsonb_build_object('expires',l.expires_at,'profiles',
  jsonb_agg(jsonb_build_object('name',p.name,'height',p.height,'sex',p.sex,'logs',p.logs,'goals',p.goals)
  order by (p.id=l.first_profile) desc))
 from public.forma_links l join public.forma_profiles p
 on p.owner_id=l.owner_id and p.id in (l.first_profile,l.second_profile)
 where length(link_token)=64 and l.token=link_token and l.expires_at>now()
 group by l.owner_id,l.expires_at having count(*)=2
$$;
create function public.forma_view(link_token text) returns jsonb
 language sql stable security invoker set search_path='' as $$
 select forma_private.view_pair(link_token)
$$;
revoke all on function forma_private.view_pair(text),public.forma_view(text) from public;
grant execute on function forma_private.view_pair(text),public.forma_view(text) to anon,authenticated;
