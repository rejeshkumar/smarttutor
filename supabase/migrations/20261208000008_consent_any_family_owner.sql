-- Any account that owns a family can give consent, not only plain "guardian" accounts.
-- An admin or curriculum approver who is also a parent was refused before. Children's own
-- logins have no family, so they still cannot.
create or replace function public.give_family_consent(
  p_notice_version text, p_signed_name text, p_declared_adult_parent boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_family uuid;
begin
  if not coalesce(p_declared_adult_parent, false) then
    raise exception 'the parent must declare they are an adult parent or guardian' using errcode = '22023';
  end if;
  if char_length(trim(coalesce(p_signed_name, ''))) not between 2 and 80
     or char_length(coalesce(p_notice_version, '')) not between 1 and 40 then
    raise exception 'name and notice version are required' using errcode = '22023';
  end if;

  select f.id into v_family from public.families f
  join public.profiles p on p.id = f.owner_user_id
  where f.owner_user_id = auth.uid() and p.role <> 'student';
  if v_family is null then
    raise exception 'only a parent account can give consent' using errcode = '42501';
  end if;

  update public.families
    set consent_status = 'granted', consent_version = p_notice_version, consent_at = now()
    where id = v_family;
  insert into public.consent_records (family_id, actor_id, action, notice_version, signed_name, declared_adult_parent)
  values (v_family, auth.uid(), 'granted', p_notice_version, trim(p_signed_name), true);
  insert into public.audit_events (actor_id, action, target_type, target_id, metadata)
  values (auth.uid(), 'consent.grant', 'family', v_family, jsonb_build_object('notice_version', p_notice_version));
end;
$$;
