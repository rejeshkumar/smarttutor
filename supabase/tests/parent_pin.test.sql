-- Parent PIN. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

insert into auth.users (id, email, raw_user_meta_data, aud, role, encrypted_password) values
  ('c1111111-1111-4111-8111-111111111111', 'pin-a@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated', extensions.crypt('Right-pass1', extensions.gen_salt('bf', 4))),
  ('c2222222-2222-4222-8222-222222222222', 'pin-b@test.local', '{"display_name":"Parent B"}', 'authenticated', 'authenticated', extensions.crypt('Other-pass1', extensions.gen_salt('bf', 4))),
  ('c3333333-3333-4333-8333-333333333333', 'pin-kid@test.local', '{"display_name":"Kid"}', 'authenticated', 'authenticated', extensions.crypt('Kid-pass1', extensions.gen_salt('bf', 4)));
delete from public.families where owner_user_id = 'c3333333-3333-4333-8333-333333333333';

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

select pg_temp.act_as('c1111111-1111-4111-8111-111111111111');
create temp table tok (t text) on commit drop;
grant all on tok to authenticated;
select is(public.parent_gate(null), '{"has_pin": false, "open": true}'::jsonb, 'no PIN: Parent view is open');
select is(public.unlock_parent('1234') ->> 'status', 'no_pin', 'nothing to unlock');
select is(public.set_parent_pin('1234', 'nope') ->> 'status', 'wrong_password', 'a PIN needs the account password');
select is(public.set_parent_pin('12a4', 'Right-pass1') ->> 'status', 'bad_pin', 'a PIN is 4 digits');
insert into tok select public.set_parent_pin('1234', 'Right-pass1') ->> 'token';
select ok((select length(t) = 48 from tok), 'setting the PIN hands out a token');
select is(public.parent_gate(null), '{"has_pin": true, "open": false}'::jsonb, 'with a PIN and no token it is shut');
select is(public.parent_gate((select t from tok)) ->> 'open', 'true', 'the token opens it');
select is(public.parent_gate('made-up') ->> 'open', 'false', 'another token does not');
select throws_ok($$ select * from public.parent_pins $$, '42501', null, 'the PIN hash cannot be read');
select throws_ok($$ select public.parent_pin_open() $$, '42501', null, 'the unlock step cannot be called directly');

select pg_temp.act_as('c2222222-2222-4222-8222-222222222222');
select public.set_parent_pin('9999', 'Other-pass1');
select is(public.parent_gate((select t from tok)) ->> 'open', 'false', 'a token works for its own account only');

select pg_temp.act_as('c1111111-1111-4111-8111-111111111111');
select public.lock_parent((select t from tok));
select is(public.parent_gate((select t from tok)) ->> 'open', 'false', 'locking ends the token');
select is(public.unlock_parent('1234') ->> 'status', 'ok', 'the right PIN unlocks');
select is(public.unlock_parent('0000'), '{"status": "wrong_pin", "left": 4}'::jsonb, 'a wrong PIN counts');
select public.unlock_parent('0000'), public.unlock_parent('0000'), public.unlock_parent('0000');
select is(public.unlock_parent('0000') ->> 'status', 'locked', 'the fifth wrong try locks');
select is(public.unlock_parent('1234') ->> 'status', 'locked', 'even the right PIN waits');
select is(public.set_parent_pin(null, 'Right-pass1') ->> 'status', 'locked', 'and so does the password');
reset role;
update public.parent_pins set locked_until = now() - interval '1 second' where user_id = 'c1111111-1111-4111-8111-111111111111';
select pg_temp.act_as('c1111111-1111-4111-8111-111111111111');
select is(public.set_parent_pin(null, 'Right-pass1') ->> 'status', 'ok', 'after the wait the password removes the PIN');
select is(public.parent_gate(null) ->> 'open', 'true', 'and Parent view is open again');

select pg_temp.act_as('c3333333-3333-4333-8333-333333333333');
select throws_ok($$ select public.set_parent_pin('1234', 'Kid-pass1') $$, '42501', null, 'an account without a family has no PIN');
reset role;
select * from finish();
rollback;
