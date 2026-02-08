# ENKA MVP Foundation

This repository contains the backend and frontend foundation for the ENKA MVP (Admin, Coach, Governance):
- Supabase/Postgres schema
- Row Level Security (RLS)
- Dashboard KPI/completeness views
- React role-based control tower UI
- Product and UX docs mapped to your wireframes

## Current Scope

Implemented in SQL (`supabase/migrations/20260208214000_enka_mvp.sql`):
- Multi-cluster + season lifecycle
- Users + cluster memberships (ADMIN/COACH/GOVERNANCE)
- Templates, contacts, comms logs
- Diagnostic, Design, Check/Choose, Execute, Fortify, Fade modules
- Governance approvals, disputes, meetings, resolutions
- Notes, attachments, activity timeline, notifications
- RLS policies for role/cluster isolation
- Admin and KPI views
- Auth-to-app user provisioning trigger in `supabase/migrations/20260208223000_auth_user_provisioning.sql`
- Signup role propagation from auth metadata in `supabase/migrations/20260209002000_signup_role_metadata.sql`

Implemented in UI (`src/`):
- Auth screen (email/password)
- Role-based routes for Admin, Coach, Governance
- Global top bar (cluster switcher, season switcher, search, notifications)
- Right-side activity timeline
- Core screens: Dashboard, Cluster/Season management, Users/Memberships, Templates, Contacts, Comms Hub, Approvals, Disputes, Governance Log

## Repo Structure

- `supabase/migrations/20260208214000_enka_mvp.sql`: complete MVP schema + RLS
- `supabase/migrations/20260208223000_auth_user_provisioning.sql`: auth.users -> app_users sync trigger
- `supabase/migrations/20260209002000_signup_role_metadata.sql`: assigns selected signup role to `app_users.global_role`
- `supabase/sql/seed_admin_and_memberships.sql`: bootstrap script for first admin and sample memberships
- `supabase/sql/smoke_test_queries.sql`: hosted SQL smoke checks
- `src/App.jsx`: role-based app routing and data scope wiring
- `src/components/AppLayout.jsx`: shared shell (top bar + side nav + activity panel)
- `docs/mvp-spec.md`: product definition and MVP boundaries
- `docs/ux-flows.md`: user journeys, screen states, edge cases
- `docs/screen-data-map.md`: screen-to-table field mapping
- `docs/hosted-setup.md`: hosted Supabase setup for project `fjatgbqzurihtgwajgrg`

## Prerequisites

- Supabase CLI
- Docker (for local Supabase)

## Environment Variables

Use these in your local shell/CI:

```bash
SUPABASE_PROJECT_REF=your_project_ref
SUPABASE_DB_PASSWORD=your_db_password
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# frontend (Vite)
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## Local Run

```bash
# backend local stack (optional)
supabase start
supabase db reset

# frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Deploy

```bash
supabase link --project-ref "$SUPABASE_PROJECT_REF"
supabase db push
```

For frontend deployment, run:

```bash
npm install
npm run build
```

## Verify (MVP Smoke Test)

1. Run `supabase/migrations/20260208223000_auth_user_provisioning.sql`.
2. Run `supabase/migrations/20260209002000_signup_role_metadata.sql` so selected signup role is written to `public.app_users`.
3. Promote your first admin using `supabase/sql/seed_admin_and_memberships.sql`.
4. Create 3 auth users (`ADMIN`, `COACH`, `GOVERNANCE`) and set global roles in `public.app_users` when needed.
5. As admin, create cluster + season + memberships.
6. As coach, create contacts, action plan tasks, disputes, and an approval request.
7. As governance, approve/reject in `approvals` and resolve a dispute.
8. Confirm each role can only see rows in their assigned cluster.
9. Run `supabase/sql/smoke_test_queries.sql` or query views directly:
   - `select * from public.v_admin_cluster_snapshot;`
   - `select * from public.v_cluster_completeness;`
   - `select * from public.v_season_kpis;`

## Notes

- Assumption: MVP stores operational data only (no special regulated health/financial/minor data model).
- Attachments are modeled in `public.record_attachments` and should point to Supabase Storage paths.
- Keep `SUPABASE_SERVICE_ROLE_KEY` server-side only and rotate if it is ever exposed publicly.
