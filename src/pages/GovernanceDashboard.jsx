import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import ScopeNotice from '../components/ScopeNotice';
import { badgeClass, formatDateTime } from '../lib/format';
import { supabase } from '../lib/supabase';

export default function GovernanceDashboard({ selectedCluster, selectedSeason }) {
  const [approvals, setApprovals] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [kpi, setKpi] = useState(null);

  useEffect(() => {
    async function load() {
      if (!selectedCluster) {
        setApprovals([]);
        setDisputes([]);
        setKpi(null);
        return;
      }

      let approvalsQuery = supabase.from('approvals').select('*').eq('cluster_id', selectedCluster).eq('decision', 'PENDING').order('requested_at', { ascending: false });
      let disputesQuery = supabase.from('disputes').select('*').eq('cluster_id', selectedCluster).in('status', ['OPEN', 'IN_REVIEW']).order('created_at', { ascending: false });
      if (selectedSeason) {
        approvalsQuery = approvalsQuery.eq('season_id', selectedSeason);
        disputesQuery = disputesQuery.eq('season_id', selectedSeason);
      }

      const [approvalsRes, disputesRes, kpiRes] = await Promise.all([
        approvalsQuery,
        disputesQuery,
        selectedSeason ? supabase.from('v_season_kpis').select('*').eq('season_id', selectedSeason).maybeSingle() : Promise.resolve({ data: null })
      ]);

      setApprovals(approvalsRes.data || []);
      setDisputes(disputesRes.data || []);
      setKpi(kpiRes.data || null);
    }

    load();
  }, [selectedCluster, selectedSeason]);

  if (!selectedCluster) {
    return <ScopeNotice message="Select a cluster to open Governance Dashboard." />;
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Governance Dashboard</h1>
          <p>Approvals, dispute decision queue, and weekly KPI snapshot.</p>
        </div>
      </div>

      <div className="cards-grid">
        <StatCard label="Approvals pending" value={approvals.length} />
        <StatCard label="Disputes awaiting" value={disputes.length} />
        <StatCard label="Resolved disputes" value={kpi?.disputes_resolved || 0} />
        <StatCard label="Avg resolution days" value={kpi?.avg_dispute_resolution_days || '-'} />
      </div>

      <div className="two-col">
        <div className="panel">
          <h3>Pending approvals</h3>
          <DataTable
            rows={approvals.slice(0, 8)}
            columns={[
              { key: 'approval_type', header: 'Type' },
              { key: 'summary', header: 'Summary' },
              { key: 'decision', header: 'Decision', render: (row) => <span className={badgeClass(row.decision)}>{row.decision}</span> },
              { key: 'requested_at', header: 'Requested', render: (row) => formatDateTime(row.requested_at) }
            ]}
          />
        </div>

        <div className="panel">
          <h3>Disputes awaiting decision</h3>
          <DataTable
            rows={disputes.slice(0, 8)}
            columns={[
              { key: 'dispute_type', header: 'Type' },
              { key: 'summary', header: 'Summary' },
              { key: 'status', header: 'Status', render: (row) => <span className={badgeClass(row.status)}>{row.status}</span> },
              { key: 'created_at', header: 'Opened', render: (row) => formatDateTime(row.created_at) }
            ]}
          />
        </div>
      </div>
    </section>
  );
}
