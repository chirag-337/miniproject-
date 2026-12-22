begin;
create table public.meditalk_reader_usage (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 used_on date not null,
 attempts integer not null check (attempts between 1 and 12)
);
alter table public.meditalk_reader_usage enable row level security;
revoke all on public.meditalk_reader_usage from public, anon, authenticated;
create function public.reserve_meditalk_read() returns boolean
language plpgsql security definer set search_path='' as $$
declare
 who uuid := auth.uid();
 today date := (now() at time zone 'Asia/Kolkata')::date;
begin
 if who is null then return false; end if;
 insert into public.meditalk_reader_usage as u(owner_id,used_on,attempts)
 values(who,today,1) on conflict(owner_id) do update
 set used_on=today, attempts=case when u.used_on=today then u.attempts+1 else 1 end
 where u.used_on<>today or u.attempts<12;
 return found;
end $$;
revoke all on function public.reserve_meditalk_read() from public, anon;
grant execute on function public.reserve_meditalk_read() to authenticated;
commit;
