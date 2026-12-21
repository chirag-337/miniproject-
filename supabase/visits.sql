begin;
create table public.meditalk_visits (
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 visit_date date not null,
 revision uuid not null default gen_random_uuid(),
 report jsonb not null,
 primary key(owner_id,visit_date),
 check(jsonb_typeof(report)='object' and report ? 'rows'
       and jsonb_typeof(report->'rows')='array'
       and jsonb_array_length(report->'rows') between 1 and 30
       and octet_length(report::text)<=65536)
);
alter table public.meditalk_visits enable row level security;
revoke all on public.meditalk_visits from anon, authenticated, public;
grant select, insert(visit_date,report), update(report,revision) on public.meditalk_visits to authenticated;
create policy visit_owner on public.meditalk_visits for all to authenticated
 using ((select auth.uid())=owner_id)
 with check ((select auth.uid())=owner_id);
commit;
