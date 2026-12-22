-- Parent PIN: a 4-digit lock on Parent view, for families where the child learns on the parent's
-- phone and login.
--
-- * Setting, changing or removing the PIN needs the account password, so a child can't set one
--   first and shut the parent out. A forgotten PIN is replaced the same way.
-- * Right PIN: the server hands out a random token (kept in an httpOnly cookie by the app) that
--   keeps Parent view open for 10 minutes after it was last used. Only its hash is stored.
-- * 5 wrong tries, of the PIN or the password, lock both for 15 minutes.
-- * The tables have no policies: everything goes through the functions below.
create table public.parent_pins (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  -- Null: no PIN set (the row only counts wrong password tries).
  pin_hash text,
  tries int not null default 0 check (tries >= 0),
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

create table public.parent_unlocks (
  token_hash text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null
);
create index parent_unlocks_user_idx on public.parent_unlocks(user_id);

alter table public.parent_pins enable row level security;
alter table public.parent_unlocks enable row level security;
revoke all on public.parent_pins, public.parent_unlocks from anon, authenticated;

-- The caller's row, created if missing and locked for the rest of the transaction, so tries
-- sent at the same time are counted one after another.
create or replace function public.parent_pin_row()
returns public.parent_pins language plpgsql security definer set search_path = '' as $$
declare
  v public.parent_pins;
begin
  if not exists (select 1 from public.families f where f.owner_user_id = auth.uid()) then
    raise exception 'only a parent account has a PIN' using errcode = '42501';
  end if;
  insert into public.parent_pins (user_id) values (auth.uid()) on conflict do nothing;
  select * into v from public.parent_pins where user_id = auth.uid() for update;
  if v.locked_until is not null and v.locked_until <= now() then
    update public.parent_pins set tries = 0, locked_until = null where user_id = auth.uid() returning * into v;
  end if;
  return v;
end;
$$;

create or replace function public.parent_pin_miss(p_status text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v public.parent_pins;
begin
  update public.parent_pins
     set tries = tries + 1,
         locked_until = case when tries + 1 >= 5 then now() + interval '15 minutes' end
   where user_id = auth.uid() returning * into v;
  return jsonb_build_object('status', case when v.locked_until is null then p_status else 'locked' end,
                            'left', greatest(5 - v.tries, 0));
end;
$$;

create or replace function public.parent_pin_open()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_token text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  update public.parent_pins set tries = 0, locked_until = null where user_id = auth.uid();
  delete from public.parent_unlocks where expires_at <= now();
  insert into public.parent_unlocks (token_hash, user_id, expires_at)
  values (encode(extensions.digest(v_token, 'sha256'), 'hex'), auth.uid(), now() + interval '10 minutes');
  return jsonb_build_object('status', 'ok', 'token', v_token);
end;
$$;

-- Is there a PIN, and does this token open Parent view? Using it keeps it open.
create or replace function public.parent_gate(p_token text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_has boolean := exists (select 1 from public.parent_pins where user_id = auth.uid() and pin_hash is not null);
  v_open boolean := not v_has;
begin
  if v_has and p_token is not null then
    update public.parent_unlocks set expires_at = now() + interval '10 minutes'
     where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
       and user_id = auth.uid() and expires_at > now();
    v_open := found;
  end if;
  return jsonb_build_object('has_pin', v_has, 'open', v_open);
end;
$$;

create or replace function public.unlock_parent(p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v public.parent_pins := public.parent_pin_row();
begin
  if v.locked_until is not null then return jsonb_build_object('status', 'locked', 'left', 0); end if;
  if v.pin_hash is null then return jsonb_build_object('status', 'no_pin'); end if;
  if v.pin_hash <> extensions.crypt(coalesce(p_pin, ''), v.pin_hash) then
    return public.parent_pin_miss('wrong_pin');
  end if;
  return public.parent_pin_open();
end;
$$;

-- Sets, changes or (with a null PIN) removes the PIN, after checking the account password.
create or replace function public.set_parent_pin(p_pin text, p_password text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v public.parent_pins := public.parent_pin_row();
begin
  if v.locked_until is not null then return jsonb_build_object('status', 'locked', 'left', 0); end if;
  if p_pin is not null and p_pin !~ '^[0-9]{4}$' then return jsonb_build_object('status', 'bad_pin'); end if;
  if not exists (
    select 1 from auth.users u
     where u.id = auth.uid() and coalesce(u.encrypted_password, '') <> ''
       and u.encrypted_password = extensions.crypt(coalesce(p_password, ''), u.encrypted_password)
  ) then
    return public.parent_pin_miss('wrong_password');
  end if;
  update public.parent_pins
     set pin_hash = case when p_pin is null then null else extensions.crypt(p_pin, extensions.gen_salt('bf')) end,
         updated_at = now()
   where user_id = auth.uid();
  delete from public.parent_unlocks where user_id = auth.uid();
  if p_pin is null then
    update public.parent_pins set tries = 0 where user_id = auth.uid();
    return jsonb_build_object('status', 'ok');
  end if;
  return public.parent_pin_open();
end;
$$;

create or replace function public.lock_parent(p_token text)
returns void language sql security definer set search_path = '' as $$
  delete from public.parent_unlocks
   where user_id = auth.uid() and token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
$$;

revoke execute on function public.parent_pin_row(), public.parent_pin_miss(text), public.parent_pin_open()
  from public, anon, authenticated;
revoke execute on function public.parent_gate(text), public.unlock_parent(text),
  public.set_parent_pin(text, text), public.lock_parent(text) from public, anon;
grant execute on function public.parent_gate(text), public.unlock_parent(text),
  public.set_parent_pin(text, text), public.lock_parent(text) to authenticated;
