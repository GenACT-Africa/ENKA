-- ENKA bootstrap helper
-- Usage:
-- 1) Update the email below to your real admin account.
-- 2) Run in Supabase SQL editor.

begin;

-- Promote one existing auth user to ADMIN in app_users.
update public.app_users
set
  global_role = 'ADMIN',
  status = 'ACTIVE',
  updated_at = now()
where email = 'replace-with-your-admin-email@example.com';

-- Optional: create a default cluster + season for quick testing.
-- Uncomment and customize.
--
-- with new_cluster as (
--   insert into public.clusters (name, commodity, region, districts, notes)
--   values ('Demo Cluster', 'Maize', 'Arusha', array['Arumeru'], 'Initial demo cluster')
--   returning id
-- ),
-- new_season as (
--   insert into public.seasons (cluster_id, name, start_date, end_date, phase, status)
--   select id, 'Season 2026', '2026-01-01', '2026-12-31', 'DIAGNOSTIC', 'ACTIVE'
--   from new_cluster
--   returning id, cluster_id
-- )
-- insert into public.cluster_memberships (cluster_id, user_id, role, status)
-- select
--   s.cluster_id,
--   u.user_id,
--   case
--     when u.global_role = 'GOVERNANCE' then 'GOVERNANCE'::public.app_role_enum
--     when u.global_role = 'COACH' then 'COACH'::public.app_role_enum
--     else 'ADMIN'::public.app_role_enum
--   end,
--   'ACTIVE'
-- from public.app_users u
-- join new_season s on true
-- where u.email in (
--   'replace-with-your-admin-email@example.com',
--   'replace-with-coach-email@example.com',
--   'replace-with-governance-email@example.com'
-- )
-- on conflict (cluster_id, user_id) do update
-- set role = excluded.role, status = excluded.status, updated_at = now();

commit;
