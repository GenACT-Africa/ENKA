-- ENKA: auto-provision app_users records from auth.users
-- Run this after the base MVP migration.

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
begin
  derived_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, ''), '@', 1),
    'User'
  );

  derived_email := coalesce(new.email, new.id::text || '@local.invalid');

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
    'COACH',
    'ACTIVE',
    now(),
    now()
  )
  on conflict (user_id)
  do update set
    full_name = excluded.full_name,
    email = excluded.email,
    phone = excluded.phone,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists trg_on_auth_user_created on auth.users;
create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_auth_user();

commit;
