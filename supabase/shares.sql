create table public.meditalk_shares (
 id uuid primary key default gen_random_uuid(),
 sender uuid not null default auth.uid() references auth.users(id) on delete cascade,
 recipient uuid not null references auth.users(id) on delete cascade,
 body text not null check (octet_length(body) between 1 and 48000),
 expires timestamptz not null default (now()+interval '7 days'),
 check(sender<>recipient)
);
create index meditalk_sent on public.meditalk_shares(sender,expires);
create index meditalk_received on public.meditalk_shares(recipient,expires);
alter table public.meditalk_shares enable row level security;
revoke all on public.meditalk_shares from public,anon,authenticated;
grant select,insert(recipient,body),delete on public.meditalk_shares to authenticated;
create policy create_own on public.meditalk_shares for insert to authenticated
 with check(sender=(select auth.uid()));
create policy read_shared on public.meditalk_shares for select to authenticated
 using(sender=(select auth.uid()) or (recipient=(select auth.uid()) and expires>now()));
create policy revoke_own on public.meditalk_shares for delete to authenticated
 using(sender=(select auth.uid()));
