# Hosted Supabase Setup (ENKA)

## 1) Project details

- Project ref: `fjatgbqzurihtgwajgrg`
- URL: `https://fjatgbqzurihtgwajgrg.supabase.co`

## 2) Run remaining SQL

In Supabase SQL Editor, run these files in order:

1. `supabase/migrations/20260208223000_auth_user_provisioning.sql`
2. `supabase/migrations/20260209002000_signup_role_metadata.sql`
3. `supabase/sql/seed_admin_and_memberships.sql` (after replacing placeholder emails)
4. `supabase/sql/smoke_test_queries.sql`

## 3) Why provisioning migration is required

Your base schema stores app roles in `public.app_users`, but Supabase auth signups only create rows in `auth.users`.
The provisioning trigger keeps both in sync and the role metadata migration applies the selected signup role (`COACH`, `ADMIN`, `GOVERNANCE`).

## 4) Security

- `anon` key can be used in frontend.
- `service_role` key is highly sensitive and must remain server-only.
- Never commit real secrets to git; keep them in `.env` files not tracked by version control.

## 5) Local CLI link (optional)

If `supabase link --project-ref fjatgbqzurihtgwajgrg` fails with privileges:
- Confirm you are logged into the correct Supabase account/org.
- Confirm your account has project access permissions.
