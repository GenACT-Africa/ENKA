# ENKA MVP Product Spec (Admin + Coach + Governance)

## Problem

Multi-stakeholder cluster operations are fragmented across calls, messages, and spreadsheets. ENKA centralizes planning, execution, governance approvals, disputes, and outcomes per cluster-season.

## Target Users

- Admin: configures clusters, seasons, users, templates, and system health.
- Coach: drives execution and daily control tower operations per cluster-season.
- Governance: handles approvals, dispute decisions, and oversight.

## Jobs-To-Be-Done

- Admin can launch/manage cluster seasons with correct memberships.
- Coach can coordinate partners, send comms, run diagnostics, execute plans, and track progress.
- Governance can approve key decisions and resolve disputes with auditable history.

## MVP Scope

- Roles and memberships: `ADMIN`, `COACH`, `GOVERNANCE`
- Multi-cluster + active season workflow
- Phase progression: DIAGNOSTIC -> DESIGN -> CHECK_CHOOSE -> EXECUTE_EMPOWER -> FORTIFY -> FADE
- Modules: Contacts, Comms Hub, Diagnostic, Design, Check/Choose, Execute, Fortify, Fade
- Governance: approvals center + dispute resolution + meeting/resolution logs
- Auditability: notes, attachments, activity timeline, updated by/at

## Out of Scope (for now)

- Automated WhatsApp/SMS/Email transport integrations (manual logged send is in scope)
- Advanced forecasting/ML scoring
- Full document generation workflow engine
- Public/mobile portals for off-platform contacts

## Data & Security Principles

- Cluster isolation via RLS (`public.can_access_cluster`)
- Governance-only decision updates for approvals (`public.is_governance_on_cluster`)
- Admin-only management for org structure (clusters/seasons/memberships/templates)
- Every domain table includes audit timestamps and actors

## Assumptions

- Assumption: single-tenant platform in MVP.
- Assumption: one active role per user per cluster (`cluster_memberships` unique by cluster/user).
- Assumption: one active season per cluster is operationally preferred, but schema allows multiple records.
