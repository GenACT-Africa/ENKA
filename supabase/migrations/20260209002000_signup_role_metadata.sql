-- ENKA: derive app_users.global_role from signup metadata
-- This keeps UI role selection and stored role in sync.

begin;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  derived_full_name text;
  derived_email text;
  requested_role text;
  derived_role public.app_role_enum;
begin
  derived_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, ''), '@', 1),
    'User'
  );

  derived_email := coalesce(new.email, new.id::text || '@local.invalid');
  requested_role := upper(coalesce(new.raw_user_meta_data ->> 'global_role', ''));

  if requested_role in ('ADMIN', 'COACH', 'GOVERNANCE') then
    derived_role := requested_role::public.app_role_enum;
  else
    derived_role := 'COACH';
  end if;

  insert into public.app_users (
    user_id,
    full_name,
    email,
    phone,
    global_role,
    status,
    created_at,
    updated_at
  )
  values (
    new.id,
    derived_full_name,
    derived_email,
    new.phone,
    derived_role,
    'ACTIVE',
    now(),
    now()
  )
  on conflict (user_id)
  do update set
    full_name = excluded.full_name,
    email = excluded.email,
    phone = excluded.phone,
    global_role = excluded.global_role,
    updated_at = now();

  return new;
end;
$$;

commit;
