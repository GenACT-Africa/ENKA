# ENKA MVP UX Flows

## Global UX Patterns

- Top bar: cluster switcher, season switcher, search, notifications.
- Right panel: activity/audit timeline.
- Record support: status, notes, attachments, updated by/at.

## Admin Journey

1. Open admin dashboard (`v_admin_cluster_snapshot`) and identify inactivity/pending approvals.
2. Manage clusters (`clusters`) and seasons (`seasons`).
3. Manage users (`app_users`) and assignments (`cluster_memberships`).
4. Publish templates (`templates`) for coach workflows.

States:
- Empty: no clusters/seasons configured.
- Warning: no activity in 7 days, pending approvals/disputes.
- Healthy: completeness and activity thresholds met.

## Coach Journey

1. Open control tower for selected cluster-season.
2. Build partner directory (`contacts`) and log communications (`comms_messages`, `comms_responses`).
3. Run diagnostics (`diagnostic_runs`, `survey_dispatches`, `survey_responses`, `baseline_summaries`).
4. Build design artifacts (`action_plan_tasks`, `agreements`, `service_catalog_entries`).
5. Check/choose readiness + roster (`readiness_scorecards`, `partner_roster_entries`, `light_registry_entries`).
6. Execute operations (`coaching_visits`, `inspections`, `pickups`, `disputes`).
7. Complete fortify/fade (`season_reviews`, `handover_checklist_items`, `maturity_scores`).

States:
- Overdue tasks
- Missing approvals
- Pickup delays
- Open disputes

## Governance Journey

1. Open governance dashboard for pending approvals and disputes.
2. Review and decide approvals (`approvals`) with required comment.
3. Resolve disputes (`disputes`) with corrective actions and deadlines.
4. Log meetings/resolutions (`governance_meetings`, `governance_resolutions`).

States:
- Pending queue
- Requires changes
- Resolved and notified

## Edge Cases

- Contact without email (SMS/WhatsApp-only).
- Dispute opened without deadline.
- Roster lock requested before readiness scores exist.
- Cluster member deactivated mid-season.
- Season closed while pending approvals still exist.
