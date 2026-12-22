begin;
do $$
declare who uuid:=gen_random_uuid();
begin
 insert into auth.users(id) values(who);
 set local role authenticated;
 perform set_config('request.jwt.claims',json_build_object('sub',who,'role','authenticated')::text,true);
 for i in 1..12 loop
  if not public.reserve_meditalk_read() then raise exception 'Unexpected rejection'; end if;
 end loop;
 if public.reserve_meditalk_read() then raise exception 'Too many attempts'; end if;
 reset role;
end $$;
select has_function_privilege('anon','public.reserve_meditalk_read()','execute') as guest_execute, has_table_privilege('authenticated','public.meditalk_reader_usage','update') as edit_count;
rollback;
