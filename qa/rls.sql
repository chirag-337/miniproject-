-- Synthetic non-login fixtures. Run as one transaction in a test project.
begin;
do $check$
declare
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); v uuid; hits integer;
begin
 insert into auth.users(id) values(a),(b);
 set local role authenticated;
 perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
 insert into public.meditalk_visits(visit_date,report)
 values('2026-02-10','{"rows":[["Hb","11","g/dL","12","16"]]}') returning revision into v;
 update public.meditalk_visits set revision=gen_random_uuid(), report='{"rows":[["Hb","13","g/dL","12","16"]]}'
 where visit_date='2026-02-10' and revision=v;
 get diagnostics hits=row_count;
 if hits<>1 then raise exception 'owner update failed'; end if;
 if exists(select from public.meditalk_visits where revision=v) then raise exception 'stale version'; end if;
 perform set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated')::text,true);
 if exists(select from public.meditalk_visits where owner_id=a) then raise exception 'cross-account read'; end if;
 update public.meditalk_visits set revision=gen_random_uuid() where owner_id=a;
 get diagnostics hits=row_count;
 if hits<>0 then raise exception 'cross-account update'; end if;
 insert into public.meditalk_visits(visit_date,report)
 values('2026-02-10','{"rows":[["Hb","10","g/dL","12","16"]]}');
 if (select count(*) from public.meditalk_visits where visit_date='2026-02-10')<>1 then raise exception 'isolation failed'; end if;
 reset role;
end $check$;
select 'owner insert and update, isolation and revision checks passed' as checks;
rollback;
