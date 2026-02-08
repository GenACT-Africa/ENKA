-- ENKA smoke checks (run in SQL editor)

-- 1) Verify auth -> app_users linkage
select
  count(*) as auth_user_count
from auth.users;

select
  count(*) as app_user_count
from public.app_users;

-- 2) Verify role distribution
select global_role, count(*)
from public.app_users
group by global_role
order by global_role;

-- 3) Verify clusters + seasons
select id, name, commodity, region, status
from public.clusters
order by created_at desc;

select id, cluster_id, name, phase, status, locked_roster
from public.seasons
order by created_at desc;

-- 4) Dashboard views
select *
from public.v_admin_cluster_snapshot
order by cluster_name;

select *
from public.v_cluster_completeness
order by cluster_id;

select *
from public.v_season_kpis
order by season_id;
