-- ENKA MVP (Coach + Governance + Admin)
-- Generated from product wireframes. This migration is designed for Supabase/Postgres.

begin;

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- ENUMS
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role_enum') then
    create type public.app_role_enum as enum ('ADMIN', 'COACH', 'GOVERNANCE');
  end if;

  if not exists (select 1 from pg_type where typname = 'user_status_enum') then
    create type public.user_status_enum as enum ('ACTIVE', 'INACTIVE');
  end if;

  if not exists (select 1 from pg_type where typname = 'record_status_enum') then
    create type public.record_status_enum as enum ('ACTIVE', 'INACTIVE', 'ARCHIVED');
  end if;

  if not exists (select 1 from pg_type where typname = 'season_status_enum') then
    create type public.season_status_enum as enum ('ACTIVE', 'CLOSED', 'ARCHIVED');
  end if;

  if not exists (select 1 from pg_type where typname = 'phase_enum') then
    create type public.phase_enum as enum (
      'DIAGNOSTIC',
      'DESIGN',
      'CHECK_CHOOSE',
      'EXECUTE_EMPOWER',
      'FORTIFY',
      'FADE'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'template_type_enum') then
    create type public.template_type_enum as enum ('SURVEY', 'AGREEMENT', 'SOP', 'READINESS', 'KPI');
  end if;

  if not exists (select 1 from pg_type where typname = 'template_status_enum') then
    create type public.template_status_enum as enum ('DRAFT', 'PUBLISHED');
  end if;

  if not exists (select 1 from pg_type where typname = 'contact_type_enum') then
    create type public.contact_type_enum as enum (
      'FARMER_GROUP_LEAD',
      'BUYER',
      'INPUT_SUPPLIER',
      'SERVICE_PROVIDER',
      'OTHER'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'channel_enum') then
    create type public.channel_enum as enum ('WHATSAPP', 'SMS', 'EMAIL', 'MANUAL');
  end if;

  if not exists (select 1 from pg_type where typname = 'message_send_mode_enum') then
    create type public.message_send_mode_enum as enum ('INTEGRATED_SENT', 'MANUAL_LOGGED');
  end if;

  if not exists (select 1 from pg_type where typname = 'response_status_enum') then
    create type public.response_status_enum as enum ('USEFUL', 'NEEDS_FOLLOW_UP', 'CONFIRMED');
  end if;

  if not exists (select 1 from pg_type where typname = 'survey_response_status_enum') then
    create type public.survey_response_status_enum as enum ('PENDING', 'RESPONDED', 'DECLINED');
  end if;

  if not exists (select 1 from pg_type where typname = 'influence_enum') then
    create type public.influence_enum as enum ('H', 'M', 'L');
  end if;

  if not exists (select 1 from pg_type where typname = 'task_status_enum') then
    create type public.task_status_enum as enum ('TODO', 'DOING', 'DONE', 'BLOCKED');
  end if;

  if not exists (select 1 from pg_type where typname = 'owner_kind_enum') then
    create type public.owner_kind_enum as enum ('PLATFORM_USER', 'CONTACT');
  end if;

  if not exists (select 1 from pg_type where typname = 'agreement_confirmation_status_enum') then
    create type public.agreement_confirmation_status_enum as enum ('DRAFT', 'SENT', 'CONFIRMED');
  end if;

  if not exists (select 1 from pg_type where typname = 'confirmation_channel_enum') then
    create type public.confirmation_channel_enum as enum ('WHATSAPP', 'EMAIL', 'MEETING', 'OTHER');
  end if;

  if not exists (select 1 from pg_type where typname = 'readiness_dimension_enum') then
    create type public.readiness_dimension_enum as enum (
      'BUYER_READINESS',
      'GROUP_READINESS',
      'SERVICE_READINESS'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'roster_role_enum') then
    create type public.roster_role_enum as enum ('BUYER', 'GROUP', 'INPUT', 'SERVICE');
  end if;

  if not exists (select 1 from pg_type where typname = 'visit_status_enum') then
    create type public.visit_status_enum as enum ('PLANNED', 'COMPLETED');
  end if;

  if not exists (select 1 from pg_type where typname = 'inspection_type_enum') then
    create type public.inspection_type_enum as enum ('FIELD', 'POSTHARVEST', 'AGGREGATION');
  end if;

  if not exists (select 1 from pg_type where typname = 'inspection_status_enum') then
    create type public.inspection_status_enum as enum ('PLANNED', 'COMPLETED');
  end if;

  if not exists (select 1 from pg_type where typname = 'pickup_status_enum') then
    create type public.pickup_status_enum as enum ('SCHEDULED', 'DELAYED', 'COMPLETED', 'CANCELLED');
  end if;

  if not exists (select 1 from pg_type where typname = 'dispute_type_enum') then
    create type public.dispute_type_enum as enum ('QUALITY', 'PAYMENT', 'PRICE', 'LOGISTICS', 'OTHER');
  end if;

  if not exists (select 1 from pg_type where typname = 'dispute_status_enum') then
    create type public.dispute_status_enum as enum ('OPEN', 'IN_REVIEW', 'RESOLVED');
  end if;

  if not exists (select 1 from pg_type where typname = 'approval_type_enum') then
    create type public.approval_type_enum as enum ('AGREEMENT', 'ROSTER_LOCK', 'PHASE_CHANGE', 'REVIEW_SIGN_OFF');
  end if;

  if not exists (select 1 from pg_type where typname = 'approval_decision_enum') then
    create type public.approval_decision_enum as enum ('PENDING', 'APPROVED', 'REQUEST_CHANGES', 'REJECTED');
  end if;

  if not exists (select 1 from pg_type where typname = 'checklist_status_enum') then
    create type public.checklist_status_enum as enum ('PENDING', 'DONE');
  end if;

  if not exists (select 1 from pg_type where typname = 'maturity_overall_status_enum') then
    create type public.maturity_overall_status_enum as enum ('GRADUATED', 'LIGHT_SUPPORT', 'NEEDS_SUPPORT');
  end if;
end
$$;

-- -----------------------------------------------------------------------------
-- CORE IDENTITY / ORG STRUCTURE
-- -----------------------------------------------------------------------------
create table if not exists public.app_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  global_role public.app_role_enum not null,
  status public.user_status_enum not null default 'ACTIVE',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

create table if not exists public.clusters (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  commodity text not null,
  region text not null,
  districts text[] not null default '{}',
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id)
);

create unique index if not exists clusters_name_region_commodity_uniq
  on public.clusters (name, region, commodity)
  where status <> 'ARCHIVED';

create table if not exists public.seasons (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  name text not null,
  start_date date not null,
  end_date date not null,
  phase public.phase_enum not null default 'DIAGNOSTIC',
  status public.season_status_enum not null default 'ACTIVE',
  locked_roster boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint seasons_dates_chk check (end_date >= start_date),
  unique (cluster_id, name)
);

create unique index if not exists seasons_id_cluster_id_uniq on public.seasons (id, cluster_id);
create index if not exists seasons_cluster_idx on public.seasons (cluster_id);
create index if not exists seasons_status_idx on public.seasons (status);

create table if not exists public.cluster_memberships (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  user_id uuid not null references public.app_users (user_id) on delete cascade,
  role public.app_role_enum not null,
  status public.user_status_enum not null default 'ACTIVE',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  unique (cluster_id, user_id)
);

create index if not exists cluster_memberships_cluster_idx on public.cluster_memberships (cluster_id);
create index if not exists cluster_memberships_user_idx on public.cluster_memberships (user_id);

-- -----------------------------------------------------------------------------
-- CONFIG / TEMPLATES
-- -----------------------------------------------------------------------------
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  template_type public.template_type_enum not null,
  name text not null,
  version integer not null default 1,
  status public.template_status_enum not null default 'DRAFT',
  config jsonb not null default '{}'::jsonb,
  is_default boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  unique (template_type, name, version)
);

create index if not exists templates_type_status_idx on public.templates (template_type, status);

-- -----------------------------------------------------------------------------
-- CONTACTS / COMMS
-- -----------------------------------------------------------------------------
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid,
  name text not null,
  contact_type public.contact_type_enum not null,
  phone text,
  email text,
  location_region text,
  location_district text,
  location_ward text,
  location_village text,
  preferred_channel public.channel_enum,
  tags text[] not null default '{}',
  last_contacted_at timestamptz,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint contacts_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists contacts_cluster_idx on public.contacts (cluster_id);
create index if not exists contacts_season_idx on public.contacts (season_id);
create index if not exists contacts_type_idx on public.contacts (contact_type);
create index if not exists contacts_tags_gin on public.contacts using gin (tags);

create table if not exists public.comms_messages (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid,
  contact_id uuid references public.contacts (id) on delete set null,
  contact_segment jsonb,
  channel public.channel_enum not null,
  template_id uuid references public.templates (id) on delete set null,
  message_body text not null,
  related_entity_type text,
  related_entity_id uuid,
  send_mode public.message_send_mode_enum not null default 'MANUAL_LOGGED',
  sent_at timestamptz,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint comms_messages_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists comms_messages_cluster_idx on public.comms_messages (cluster_id);
create index if not exists comms_messages_season_idx on public.comms_messages (season_id);
create index if not exists comms_messages_contact_idx on public.comms_messages (contact_id);
create index if not exists comms_messages_related_idx on public.comms_messages (related_entity_type, related_entity_id);

create table if not exists public.comms_responses (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid,
  message_id uuid not null references public.comms_messages (id) on delete cascade,
  response_text text,
  response_status public.response_status_enum not null default 'NEEDS_FOLLOW_UP',
  evidence_file_path text,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint comms_responses_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists comms_responses_cluster_idx on public.comms_responses (cluster_id);
create index if not exists comms_responses_message_idx on public.comms_responses (message_id);

-- -----------------------------------------------------------------------------
-- DIAGNOSTIC
-- -----------------------------------------------------------------------------
create table if not exists public.diagnostic_runs (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  deadline_date date,
  reminder_frequency text,
  target_segments jsonb not null default '[]'::jsonb,
  selected_templates jsonb not null default '[]'::jsonb,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint diagnostic_runs_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists diagnostic_runs_cluster_idx on public.diagnostic_runs (cluster_id);
create index if not exists diagnostic_runs_season_idx on public.diagnostic_runs (season_id);

create table if not exists public.survey_dispatches (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  diagnostic_run_id uuid not null references public.diagnostic_runs (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  survey_template_id uuid references public.templates (id) on delete set null,
  sent boolean not null default false,
  last_reminder_at timestamptz,
  response_status public.survey_response_status_enum not null default 'PENDING',
  evidence_file_path text,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint survey_dispatches_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists survey_dispatches_cluster_idx on public.survey_dispatches (cluster_id);
create index if not exists survey_dispatches_season_idx on public.survey_dispatches (season_id);
create index if not exists survey_dispatches_contact_idx on public.survey_dispatches (contact_id);

create table if not exists public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  dispatch_id uuid not null references public.survey_dispatches (id) on delete cascade,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  response_json jsonb not null default '{}'::jsonb,
  score numeric(8,2),
  submitted_at timestamptz not null default now(),
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint survey_responses_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists survey_responses_cluster_idx on public.survey_responses (cluster_id);
create index if not exists survey_responses_dispatch_idx on public.survey_responses (dispatch_id);

create table if not exists public.stakeholder_map_entries (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  contact_id uuid references public.contacts (id) on delete set null,
  stakeholder_name text not null,
  category_type text,
  influence public.influence_enum not null,
  relationship_notes text,
  risks_opportunities_notes text,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint stakeholder_map_entries_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists stakeholder_map_entries_cluster_idx on public.stakeholder_map_entries (cluster_id);
create index if not exists stakeholder_map_entries_season_idx on public.stakeholder_map_entries (season_id);

create table if not exists public.baseline_summaries (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  auto_metrics jsonb not null default '{}'::jsonb,
  coach_narrative_notes text,
  baseline_pdf_path text,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  unique (cluster_id, season_id),
  constraint baseline_summaries_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists baseline_summaries_cluster_idx on public.baseline_summaries (cluster_id);

-- -----------------------------------------------------------------------------
-- DESIGN
-- -----------------------------------------------------------------------------
create table if not exists public.action_plan_tasks (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  title text not null,
  category text,
  owner_kind public.owner_kind_enum not null,
  owner_user_id uuid references public.app_users (user_id) on delete set null,
  owner_contact_id uuid references public.contacts (id) on delete set null,
  due_date date,
  status public.task_status_enum not null default 'TODO',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint action_plan_tasks_owner_chk check (
    (owner_kind = 'PLATFORM_USER' and owner_user_id is not null and owner_contact_id is null)
    or
    (owner_kind = 'CONTACT' and owner_contact_id is not null and owner_user_id is null)
  ),
  constraint action_plan_tasks_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists action_plan_tasks_cluster_idx on public.action_plan_tasks (cluster_id);
create index if not exists action_plan_tasks_season_idx on public.action_plan_tasks (season_id);
create index if not exists action_plan_tasks_status_idx on public.action_plan_tasks (status);

create table if not exists public.agreements (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  template_id uuid references public.templates (id) on delete set null,
  title text not null,
  party_a_contact_id uuid not null references public.contacts (id) on delete restrict,
  party_b_contact_id uuid not null references public.contacts (id) on delete restrict,
  terms text,
  pdf_attachment_path text,
  confirmation_status public.agreement_confirmation_status_enum not null default 'DRAFT',
  confirmed_via public.confirmation_channel_enum,
  evidence_attachment_path text,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint agreements_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists agreements_cluster_idx on public.agreements (cluster_id);
create index if not exists agreements_season_idx on public.agreements (season_id);

create table if not exists public.service_catalog_entries (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid,
  provider_contact_id uuid not null references public.contacts (id) on delete cascade,
  service_type text not null,
  coverage text,
  pricing_notes text,
  availability_notes text,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint service_catalog_entries_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists service_catalog_entries_cluster_idx on public.service_catalog_entries (cluster_id);
create index if not exists service_catalog_entries_provider_idx on public.service_catalog_entries (provider_contact_id);

-- -----------------------------------------------------------------------------
-- CHECK / CHOOSE
-- -----------------------------------------------------------------------------
create table if not exists public.readiness_scorecards (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  dimension public.readiness_dimension_enum not null,
  score smallint not null check (score between 1 and 5),
  rated_by uuid not null references public.app_users (user_id),
  rated_at timestamptz not null default now(),
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint readiness_scorecards_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists readiness_scorecards_cluster_idx on public.readiness_scorecards (cluster_id);
create index if not exists readiness_scorecards_season_idx on public.readiness_scorecards (season_id);
create index if not exists readiness_scorecards_contact_idx on public.readiness_scorecards (contact_id);

create table if not exists public.partner_roster_entries (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  roster_role public.roster_role_enum not null,
  is_active boolean not null default true,
  lock_status boolean not null default false,
  locked_by uuid references public.app_users (user_id),
  locked_at timestamptz,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint partner_roster_entries_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade,
  unique (season_id, contact_id)
);

create index if not exists partner_roster_entries_cluster_idx on public.partner_roster_entries (cluster_id);
create index if not exists partner_roster_entries_season_idx on public.partner_roster_entries (season_id);

create table if not exists public.light_registry_entries (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  group_contact_id uuid not null references public.contacts (id) on delete cascade,
  estimated_members integer,
  villages_wards text,
  expected_volume_estimate text,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint light_registry_entries_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists light_registry_entries_cluster_idx on public.light_registry_entries (cluster_id);
create index if not exists light_registry_entries_season_idx on public.light_registry_entries (season_id);

-- -----------------------------------------------------------------------------
-- EXECUTE / EMPOWER
-- -----------------------------------------------------------------------------
create table if not exists public.coaching_visits (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  visit_date date not null,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  topic text,
  status public.visit_status_enum not null default 'PLANNED',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint coaching_visits_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists coaching_visits_cluster_idx on public.coaching_visits (cluster_id);
create index if not exists coaching_visits_season_idx on public.coaching_visits (season_id);
create index if not exists coaching_visits_date_idx on public.coaching_visits (visit_date);

create table if not exists public.inspections (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  inspection_date date not null,
  contact_id uuid not null references public.contacts (id) on delete cascade,
  inspection_type public.inspection_type_enum not null,
  checklist_json jsonb not null default '[]'::jsonb,
  issues_flagged boolean not null default false,
  status public.inspection_status_enum not null default 'PLANNED',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint inspections_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists inspections_cluster_idx on public.inspections (cluster_id);
create index if not exists inspections_season_idx on public.inspections (season_id);

create table if not exists public.pickups (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  pickup_at timestamptz not null,
  buyer_contact_id uuid not null references public.contacts (id) on delete cascade,
  group_contact_id uuid not null references public.contacts (id) on delete cascade,
  collection_point text,
  expected_volume text,
  status public.pickup_status_enum not null default 'SCHEDULED',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint pickups_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists pickups_cluster_idx on public.pickups (cluster_id);
create index if not exists pickups_season_idx on public.pickups (season_id);
create index if not exists pickups_pickup_at_idx on public.pickups (pickup_at);

create table if not exists public.disputes (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  dispute_type public.dispute_type_enum not null,
  party_a_contact_id uuid not null references public.contacts (id) on delete cascade,
  party_b_contact_id uuid not null references public.contacts (id) on delete cascade,
  summary text not null,
  assigned_governance_user_id uuid references public.app_users (user_id),
  decision_text text,
  corrective_actions text,
  deadline_date date,
  resolved_at timestamptz,
  status public.dispute_status_enum not null default 'OPEN',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint disputes_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists disputes_cluster_idx on public.disputes (cluster_id);
create index if not exists disputes_season_idx on public.disputes (season_id);
create index if not exists disputes_status_idx on public.disputes (status);

-- -----------------------------------------------------------------------------
-- FORTIFY / FADE
-- -----------------------------------------------------------------------------
create table if not exists public.season_reviews (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  what_worked text,
  what_didnt text,
  root_causes text,
  recommendations text,
  partner_changes_suggested text,
  signoff_requested_at timestamptz,
  signoff_status public.approval_decision_enum not null default 'PENDING',
  signoff_comment text,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  unique (cluster_id, season_id),
  constraint season_reviews_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists season_reviews_cluster_idx on public.season_reviews (cluster_id);

create table if not exists public.handover_checklist_items (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  item_key text not null,
  status public.checklist_status_enum not null default 'PENDING',
  verified_by uuid references public.app_users (user_id),
  verified_at timestamptz,
  notes text,
  record_status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint handover_checklist_items_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade,
  unique (season_id, item_key)
);

create index if not exists handover_checklist_items_cluster_idx on public.handover_checklist_items (cluster_id);
create index if not exists handover_checklist_items_season_idx on public.handover_checklist_items (season_id);

create table if not exists public.maturity_scores (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid not null,
  governance_functioning smallint not null check (governance_functioning between 1 and 5),
  partner_stability smallint not null check (partner_stability between 1 and 5),
  process_adherence smallint not null check (process_adherence between 1 and 5),
  data_completeness smallint not null check (data_completeness between 1 and 5),
  overall_status public.maturity_overall_status_enum not null,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  unique (cluster_id, season_id),
  constraint maturity_scores_season_fk
    foreign key (season_id, cluster_id)
    references public.seasons (id, cluster_id)
    on delete cascade
);

create index if not exists maturity_scores_cluster_idx on public.maturity_scores (cluster_id);

-- -----------------------------------------------------------------------------
-- GOVERNANCE / APPROVALS
-- -----------------------------------------------------------------------------
create table if not exists public.approvals (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid,
  approval_type public.approval_type_enum not null,
  related_entity_type text,
  related_entity_id uuid,
  requested_by uuid not null references public.app_users (user_id),
  requested_at timestamptz not null default now(),
  summary text,
  decision public.approval_decision_enum not null default 'PENDING',
  comment text,
  decided_by uuid references public.app_users (user_id),
  decided_at timestamptz,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint approvals_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists approvals_cluster_idx on public.approvals (cluster_id);
create index if not exists approvals_season_idx on public.approvals (season_id);
create index if not exists approvals_decision_idx on public.approvals (decision);

create table if not exists public.governance_meetings (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid,
  meeting_date date not null,
  attendees text[] not null default '{}',
  meeting_notes text,
  resolutions text,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint governance_meetings_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists governance_meetings_cluster_idx on public.governance_meetings (cluster_id);
create index if not exists governance_meetings_meeting_date_idx on public.governance_meetings (meeting_date);

create table if not exists public.governance_resolutions (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid,
  decision_type text not null,
  related_entity_type text,
  related_entity_id uuid,
  decision_text text not null,
  decided_by uuid references public.app_users (user_id),
  decided_at timestamptz not null default now(),
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint governance_resolutions_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists governance_resolutions_cluster_idx on public.governance_resolutions (cluster_id);

-- -----------------------------------------------------------------------------
-- CROSS-CUTTING: NOTES / ATTACHMENTS / ACTIVITY / NOTIFICATIONS
-- -----------------------------------------------------------------------------
create table if not exists public.record_notes (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid,
  entity_type text not null,
  entity_id uuid not null,
  note text not null,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint record_notes_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists record_notes_cluster_idx on public.record_notes (cluster_id);
create index if not exists record_notes_entity_idx on public.record_notes (entity_type, entity_id);

create table if not exists public.record_attachments (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid,
  entity_type text not null,
  entity_id uuid not null,
  storage_bucket text not null default 'enka-files',
  storage_path text not null,
  file_name text,
  mime_type text,
  file_size_bytes bigint,
  status public.record_status_enum not null default 'ACTIVE',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint record_attachments_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists record_attachments_cluster_idx on public.record_attachments (cluster_id);
create index if not exists record_attachments_entity_idx on public.record_attachments (entity_type, entity_id);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid not null references public.clusters (id) on delete cascade,
  season_id uuid,
  entity_type text,
  entity_id uuid,
  action text not null,
  payload jsonb not null default '{}'::jsonb,
  acted_by uuid references public.app_users (user_id),
  acted_at timestamptz not null default now(),
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint activity_logs_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists activity_logs_cluster_idx on public.activity_logs (cluster_id);
create index if not exists activity_logs_entity_idx on public.activity_logs (entity_type, entity_id);
create index if not exists activity_logs_acted_at_idx on public.activity_logs (acted_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references public.app_users (user_id) on delete cascade,
  cluster_id uuid references public.clusters (id) on delete set null,
  season_id uuid,
  title text not null,
  body text,
  is_read boolean not null default false,
  link_path text,
  notes text,
  status public.record_status_enum not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  created_by uuid references public.app_users (user_id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.app_users (user_id),
  constraint notifications_season_fk
    foreign key (season_id)
    references public.seasons (id)
    on delete set null
);

create index if not exists notifications_recipient_idx on public.notifications (recipient_user_id, is_read);

-- -----------------------------------------------------------------------------
-- AUDIT/TRIGGER HELPERS
-- -----------------------------------------------------------------------------
create or replace function public.set_audit_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.created_at is null then
      new.created_at := now();
    end if;
    if new.created_by is null and auth.uid() is not null then
      new.created_by := auth.uid();
    end if;
  end if;

  new.updated_at := now();
  if auth.uid() is not null then
    new.updated_by := auth.uid();
  end if;

  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array[
    'app_users','clusters','seasons','cluster_memberships','templates',
    'contacts','comms_messages','comms_responses','diagnostic_runs','survey_dispatches',
    'survey_responses','stakeholder_map_entries','baseline_summaries','action_plan_tasks',
    'agreements','service_catalog_entries','readiness_scorecards','partner_roster_entries',
    'light_registry_entries','coaching_visits','inspections','pickups','disputes',
    'season_reviews','handover_checklist_items','maturity_scores','approvals',
    'governance_meetings','governance_resolutions','record_notes','record_attachments',
    'activity_logs','notifications'
  ] loop
    execute format('drop trigger if exists trg_set_audit_fields on public.%I;', t);
    execute format(
      'create trigger trg_set_audit_fields before insert or update on public.%I for each row execute function public.set_audit_fields();',
      t
    );
  end loop;
end
$$;

-- -----------------------------------------------------------------------------
-- AUTHZ HELPERS (RLS)
-- -----------------------------------------------------------------------------
create or replace function public.current_app_role()
returns public.app_role_enum
language sql
stable
security definer
set search_path = public
as $$
  select u.global_role
  from public.app_users u
  where u.user_id = auth.uid()
  limit 1;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_app_role() = 'ADMIN', false);
$$;

create or replace function public.has_cluster_role(p_cluster_id uuid, p_roles public.app_role_enum[] default null)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.cluster_memberships cm
    where cm.cluster_id = p_cluster_id
      and cm.user_id = auth.uid()
      and cm.status = 'ACTIVE'
      and (p_roles is null or cm.role = any (p_roles))
  );
$$;

create or replace function public.can_access_cluster(p_cluster_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() or public.has_cluster_role(p_cluster_id, null);
$$;

create or replace function public.is_governance_on_cluster(p_cluster_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin()
      or public.has_cluster_role(p_cluster_id, array['GOVERNANCE']::public.app_role_enum[]);
$$;

create or replace function public.can_access_user(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.is_admin()
    or p_user_id = auth.uid()
    or exists (
      select 1
      from public.cluster_memberships me
      join public.cluster_memberships them
        on them.cluster_id = me.cluster_id
      where me.user_id = auth.uid()
        and me.status = 'ACTIVE'
        and them.user_id = p_user_id
        and them.status = 'ACTIVE'
    );
$$;

-- -----------------------------------------------------------------------------
-- RLS ENABLEMENT
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array[
    'app_users','clusters','seasons','cluster_memberships','templates',
    'contacts','comms_messages','comms_responses','diagnostic_runs','survey_dispatches',
    'survey_responses','stakeholder_map_entries','baseline_summaries','action_plan_tasks',
    'agreements','service_catalog_entries','readiness_scorecards','partner_roster_entries',
    'light_registry_entries','coaching_visits','inspections','pickups','disputes',
    'season_reviews','handover_checklist_items','maturity_scores','approvals',
    'governance_meetings','governance_resolutions','record_notes','record_attachments',
    'activity_logs','notifications'
  ] loop
    execute format('alter table public.%I enable row level security;', t);
  end loop;
end
$$;

-- app_users policies
drop policy if exists app_users_select on public.app_users;
create policy app_users_select
  on public.app_users
  for select
  using (public.can_access_user(user_id));

drop policy if exists app_users_update_self on public.app_users;
create policy app_users_update_self
  on public.app_users
  for update
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists app_users_insert_admin on public.app_users;
create policy app_users_insert_admin
  on public.app_users
  for insert
  with check (public.is_admin());

drop policy if exists app_users_delete_admin on public.app_users;
create policy app_users_delete_admin
  on public.app_users
  for delete
  using (public.is_admin());

-- clusters and seasons/memberships are admin-managed, visible to cluster members
drop policy if exists clusters_select on public.clusters;
create policy clusters_select
  on public.clusters
  for select
  using (public.can_access_cluster(id));

drop policy if exists clusters_admin_all on public.clusters;
create policy clusters_admin_all
  on public.clusters
  for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists seasons_select on public.seasons;
create policy seasons_select
  on public.seasons
  for select
  using (public.can_access_cluster(cluster_id));

drop policy if exists seasons_admin_all on public.seasons;
create policy seasons_admin_all
  on public.seasons
  for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists cluster_memberships_select on public.cluster_memberships;
create policy cluster_memberships_select
  on public.cluster_memberships
  for select
  using (public.can_access_cluster(cluster_id));

drop policy if exists cluster_memberships_admin_all on public.cluster_memberships;
create policy cluster_memberships_admin_all
  on public.cluster_memberships
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- templates: published visible to cluster users, admin can manage all
drop policy if exists templates_select on public.templates;
create policy templates_select
  on public.templates
  for select
  using (
    public.is_admin()
    or status = 'PUBLISHED'
  );

drop policy if exists templates_admin_all on public.templates;
create policy templates_admin_all
  on public.templates
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- Generic cluster-scoped policies (coach/governance/admin collaboration)
do $$
declare
  t text;
begin
  foreach t in array[
    'contacts','comms_messages','comms_responses','diagnostic_runs','survey_dispatches',
    'survey_responses','stakeholder_map_entries','baseline_summaries','action_plan_tasks',
    'agreements','service_catalog_entries','readiness_scorecards','partner_roster_entries',
    'light_registry_entries','coaching_visits','inspections','pickups','disputes',
    'season_reviews','handover_checklist_items','maturity_scores','governance_meetings',
    'governance_resolutions','record_notes','record_attachments','activity_logs'
  ] loop
    execute format('drop policy if exists %I on public.%I;', 'cluster_select', t);
    execute format('drop policy if exists %I on public.%I;', 'cluster_insert', t);
    execute format('drop policy if exists %I on public.%I;', 'cluster_update', t);
    execute format('drop policy if exists %I on public.%I;', 'cluster_delete', t);

    execute format('create policy %I on public.%I for select using (public.can_access_cluster(cluster_id));', 'cluster_select', t);
    execute format('create policy %I on public.%I for insert with check (public.can_access_cluster(cluster_id));', 'cluster_insert', t);
    execute format('create policy %I on public.%I for update using (public.can_access_cluster(cluster_id)) with check (public.can_access_cluster(cluster_id));', 'cluster_update', t);
    execute format('create policy %I on public.%I for delete using (public.can_access_cluster(cluster_id));', 'cluster_delete', t);
  end loop;
end
$$;

-- Approvals: anyone in cluster can request; only governance/admin can decide/update/delete
drop policy if exists approvals_select on public.approvals;
create policy approvals_select
  on public.approvals
  for select
  using (public.can_access_cluster(cluster_id));

drop policy if exists approvals_insert on public.approvals;
create policy approvals_insert
  on public.approvals
  for insert
  with check (public.can_access_cluster(cluster_id));

drop policy if exists approvals_update_governance on public.approvals;
create policy approvals_update_governance
  on public.approvals
  for update
  using (public.is_governance_on_cluster(cluster_id))
  with check (public.is_governance_on_cluster(cluster_id));

drop policy if exists approvals_delete_governance on public.approvals;
create policy approvals_delete_governance
  on public.approvals
  for delete
  using (public.is_governance_on_cluster(cluster_id));

-- Notifications: users only see their own notifications (admin sees all)
drop policy if exists notifications_select on public.notifications;
create policy notifications_select
  on public.notifications
  for select
  using (recipient_user_id = auth.uid() or public.is_admin());

drop policy if exists notifications_insert on public.notifications;
create policy notifications_insert
  on public.notifications
  for insert
  with check (public.can_access_cluster(cluster_id) or recipient_user_id = auth.uid() or public.is_admin());

drop policy if exists notifications_update on public.notifications;
create policy notifications_update
  on public.notifications
  for update
  using (recipient_user_id = auth.uid() or public.is_admin())
  with check (recipient_user_id = auth.uid() or public.is_admin());

drop policy if exists notifications_delete on public.notifications;
create policy notifications_delete
  on public.notifications
  for delete
  using (recipient_user_id = auth.uid() or public.is_admin());

-- -----------------------------------------------------------------------------
-- ANALYTICS VIEWS (Dashboard widgets)
-- -----------------------------------------------------------------------------
create or replace view public.v_cluster_completeness
with (security_invoker = true)
as
select
  c.id as cluster_id,
  s.id as season_id,
  coalesce(bs.baseline_done, false) as baseline_done,
  coalesce(ap.plan_done, false) as plan_done,
  coalesce(pr.roster_done, false) as roster_done,
  coalesce(sr.review_done, false) as review_done,
  round(
    100.0 * (
      (case when coalesce(bs.baseline_done, false) then 1 else 0 end)
      + (case when coalesce(ap.plan_done, false) then 1 else 0 end)
      + (case when coalesce(pr.roster_done, false) then 1 else 0 end)
      + (case when coalesce(sr.review_done, false) then 1 else 0 end)
    ) / 4.0,
    1
  ) as completeness_pct
from public.clusters c
join public.seasons s on s.cluster_id = c.id and s.status = 'ACTIVE'
left join lateral (
  select true as baseline_done
  from public.baseline_summaries x
  where x.cluster_id = c.id and x.season_id = s.id
  limit 1
) bs on true
left join lateral (
  select true as plan_done
  from public.action_plan_tasks x
  where x.cluster_id = c.id and x.season_id = s.id
  limit 1
) ap on true
left join lateral (
  select true as roster_done
  from public.partner_roster_entries x
  where x.cluster_id = c.id and x.season_id = s.id
  limit 1
) pr on true
left join lateral (
  select true as review_done
  from public.season_reviews x
  where x.cluster_id = c.id and x.season_id = s.id
  limit 1
) sr on true;

create or replace view public.v_season_kpis
with (security_invoker = true)
as
select
  s.id as season_id,
  s.cluster_id,
  (
    select count(*)
    from public.action_plan_tasks t
    where t.season_id = s.id
      and t.status = 'DONE'
  ) as tasks_completed,
  (
    select count(*)
    from public.coaching_visits cv
    where cv.season_id = s.id
      and cv.status = 'COMPLETED'
  ) as coaching_visits_completed,
  (
    select count(*)
    from public.inspections i
    where i.season_id = s.id
      and i.status = 'COMPLETED'
  ) as inspections_completed,
  (
    select count(*)
    from public.pickups p
    where p.season_id = s.id
      and p.status = 'DELAYED'
  ) as pickups_delayed,
  (
    select count(*)
    from public.disputes d
    where d.season_id = s.id
  ) as disputes_opened,
  (
    select count(*)
    from public.disputes d
    where d.season_id = s.id
      and d.status = 'RESOLVED'
  ) as disputes_resolved,
  (
    select round(avg(extract(epoch from (d.resolved_at - d.created_at)) / 86400.0), 2)
    from public.disputes d
    where d.season_id = s.id
      and d.status = 'RESOLVED'
      and d.resolved_at is not null
  ) as avg_dispute_resolution_days,
  (
    select round(
      100.0 * coalesce(
        (count(*) filter (where sd.response_status = 'RESPONDED'))::numeric
        / nullif(count(*), 0),
        0
      ),
      2
    )
    from public.survey_dispatches sd
    where sd.season_id = s.id
  ) as survey_response_rate_pct,
  (
    select round(
      100.0 * coalesce(
        (count(*) filter (where cr.response_status = 'CONFIRMED'))::numeric
        / nullif(count(*), 0),
        0
      ),
      2
    )
    from public.comms_responses cr
    where cr.season_id = s.id
  ) as confirmation_response_rate_pct
from public.seasons s;

create or replace view public.v_admin_cluster_snapshot
with (security_invoker = true)
as
select
  c.id as cluster_id,
  c.name as cluster_name,
  c.commodity,
  c.region,
  s.name as active_season,
  s.phase,
  max(al.acted_at) as last_activity_at,
  count(distinct a.id) filter (where a.decision = 'PENDING') as approvals_pending,
  count(distinct d.id) filter (where d.status in ('OPEN', 'IN_REVIEW')) as open_disputes,
  coalesce(cc.completeness_pct, 0) as completeness_pct,
  case
    when max(al.acted_at) is null then true
    when max(al.acted_at) < now() - interval '7 days' then true
    else false
  end as no_activity_last_7_days
from public.clusters c
left join public.seasons s
  on s.cluster_id = c.id
 and s.status = 'ACTIVE'
left join public.activity_logs al
  on al.cluster_id = c.id
 and (s.id is null or al.season_id = s.id)
left join public.approvals a
  on a.cluster_id = c.id
 and (s.id is null or a.season_id = s.id)
left join public.disputes d
  on d.cluster_id = c.id
 and (s.id is null or d.season_id = s.id)
left join public.v_cluster_completeness cc
  on cc.cluster_id = c.id
 and cc.season_id = s.id
group by c.id, c.name, c.commodity, c.region, s.name, s.phase, cc.completeness_pct;

-- -----------------------------------------------------------------------------
-- PRIVILEGES
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array[
    'app_users','clusters','seasons','cluster_memberships','templates',
    'contacts','comms_messages','comms_responses','diagnostic_runs','survey_dispatches',
    'survey_responses','stakeholder_map_entries','baseline_summaries','action_plan_tasks',
    'agreements','service_catalog_entries','readiness_scorecards','partner_roster_entries',
    'light_registry_entries','coaching_visits','inspections','pickups','disputes',
    'season_reviews','handover_checklist_items','maturity_scores','approvals',
    'governance_meetings','governance_resolutions','record_notes','record_attachments',
    'activity_logs','notifications'
  ] loop
    execute format('grant select, insert, update, delete on table public.%I to authenticated;', t);
  end loop;
end
$$;

grant select on public.v_cluster_completeness to authenticated;
grant select on public.v_season_kpis to authenticated;
grant select on public.v_admin_cluster_snapshot to authenticated;

commit;
