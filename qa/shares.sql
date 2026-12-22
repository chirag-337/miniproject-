-- Run on a disposable test database only. No email addresses or real records.
begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); k uuid;
begin
insert into auth.users(id) values(a),(b),(c);
insert into public.meditalk_shares(sender,recipient,body,expires) values(a,b,'expired',now()-interval '1 hour');
set local role authenticated;
perform set_config('request.jwt.claim.sub',a::text,true);
insert into public.meditalk_shares(recipient,body) values(b,'demo') returning id into k;
perform set_config('request.jwt.claim.sub',c::text,true);
if exists(select from public.meditalk_shares where id=k) then raise exception 'outsider'; end if;
perform set_config('request.jwt.claim.sub',b::text,true);
delete from public.meditalk_shares where id=k;
if found or (select count(*) from public.meditalk_shares where sender=a)<>1 then raise exception 'recipient'; end if;
perform set_config('request.jwt.claim.sub',a::text,true);
delete from public.meditalk_shares where id=k;
if not found then raise exception 'revoke'; end if;
perform set_config('request.jwt.claim.sub',b::text,true);
if exists(select from public.meditalk_shares where sender=a) then raise exception 'expiration'; end if;
end $$;
rollback;
