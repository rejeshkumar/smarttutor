-- Make it yours: an avatar and a colour theme per learner, opened up by XP level (see
-- lib/look/catalogue.ts for the list). Sounds and vibration are a setting of the device, kept in
-- the browser, so a phone can be muted in class without changing the learner's other devices.
--
-- * student_motivation gains avatar and theme. Null: the learner's initial and the Ocean theme.
-- * set_student_look() saves a pick, refusing one above the learner's level.
-- Numbered 0026 because other open pull requests may take 0022 to 0025.

alter table public.student_motivation
  add column avatar text check (avatar is null or avatar ~ '^[a-z_]{1,20}$'),
  add column theme text check (theme is null or theme ~ '^[a-z_]{1,20}$');

-- The level an avatar or theme opens at. Null: not a known one.
create or replace function public.look_unlock_level(p_kind text, p_key text)
returns int language sql immutable set search_path = '' as $$
  select case p_kind
    when 'avatar' then case p_key
      when 'fox' then 1 when 'panda' then 1 when 'cat' then 1 when 'puppy' then 1
      when 'penguin' then 2 when 'koala' then 2
      when 'owl' then 3 when 'dolphin' then 3
      when 'tiger' then 4 when 'octopus' then 4
      when 'lion' then 5 when 'robot' then 5
      when 'unicorn' then 6
      when 'rocket' then 7
      when 'dragon' then 8
      when 'crown' then 10
    end
    when 'theme' then case p_key
      when 'ocean' then 1 when 'mint' then 2 when 'sunset' then 3 when 'berry' then 4
      when 'galaxy' then 5 when 'forest' then 6 when 'gold' then 8
    end
  end;
$$;

-- Saves the learner's avatar and theme (null avatar: back to their initial). Returns
-- {"ok": true} or {"ok": false, "error": ...}. The learner, or a parent learning as them.
create or replace function public.set_student_look(p_student_id uuid, p_avatar text, p_theme text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_xp int;
  v_level int;
  v_need int;
begin
  if not public.can_write_progress(p_student_id) then
    return jsonb_build_object('ok', false, 'error', 'not_allowed');
  end if;
  select coalesce(sum(e.xp), 0) into v_xp from public.student_xp_events(p_student_id) e;
  v_level := public.level_for_xp(v_xp);

  if p_avatar is not null then
    v_need := public.look_unlock_level('avatar', p_avatar);
    if v_need is null then return jsonb_build_object('ok', false, 'error', 'unknown_avatar'); end if;
    if v_need > v_level then return jsonb_build_object('ok', false, 'error', 'locked', 'level', v_need); end if;
  end if;
  v_need := public.look_unlock_level('theme', coalesce(p_theme, 'ocean'));
  if v_need is null then return jsonb_build_object('ok', false, 'error', 'unknown_theme'); end if;
  if v_need > v_level then return jsonb_build_object('ok', false, 'error', 'locked', 'level', v_need); end if;

  insert into public.student_motivation as m (student_id, avatar, theme)
  values (p_student_id, p_avatar, coalesce(p_theme, 'ocean'))
  on conflict (student_id) do update
    set avatar = excluded.avatar, theme = excluded.theme, updated_at = now();
  return jsonb_build_object('ok', true, 'level', v_level);
end;
$$;
revoke execute on function public.set_student_look(uuid, text, text) from public, anon;
grant execute on function public.set_student_look(uuid, text, text) to authenticated;
