import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import ScopeNotice from '../components/ScopeNotice';
import { badgeClass, formatDate, formatDateTime } from '../lib/format';
import { logActivity, supabase } from '../lib/supabase';

const PHASE_FLOW = ['DIAGNOSTIC', 'DESIGN', 'CHECK_CHOOSE', 'EXECUTE_EMPOWER', 'FORTIFY', 'FADE'];

export default function SeasonHome({ selectedCluster, selectedSeason, profile }) {
  const [season, setSeason] = useState(null);
  const [rosterCount, setRosterCount] = useState(0);
  const [recentApprovals, setRecentApprovals] = useState([]);
  const [openDisputes, setOpenDisputes] = useState([]);
  const [message, setMessage] = useState('');

  async function load() {
    if (!selectedCluster || !selectedSeason) {
      setSeason(null);
      setRosterCount(0);
      setRecentApprovals([]);
      setOpenDisputes([]);
      return;
    }

    const [seasonRes, rosterRes, approvalsRes, disputesRes] = await Promise.all([
      supabase.from('seasons').select('*').eq('id', selectedSeason).maybeSingle(),
      supabase.from('partner_roster_entries').select('id', { count: 'exact', head: true }).eq('cluster_id', selectedCluster).eq('season_id', selectedSeason),
      supabase.from('approvals').select('*').eq('cluster_id', selectedCluster).eq('season_id', selectedSeason).order('requested_at', { ascending: false }).limit(6),
      supabase.from('disputes').select('*').eq('cluster_id', selectedCluster).eq('season_id', selectedSeason).in('status', ['OPEN', 'IN_REVIEW']).order('created_at', { ascending: false }).limit(6)
    ]);

    setSeason(seasonRes.data || null);
    setRosterCount(rosterRes.count || 0);
    setRecentApprovals(approvalsRes.data || []);
    setOpenDisputes(disputesRes.data || []);
  }

  useEffect(() => {
    load();
  }, [selectedCluster, selectedSeason]);

  const nextPhase = useMemo(() => {
    if (!season?.phase) return null;
    const index = PHASE_FLOW.indexOf(season.phase);
    if (index < 0 || index >= PHASE_FLOW.length - 1) return null;
    return PHASE_FLOW[index + 1];
  }, [season]);

  async function requestPhaseChange() {
    if (!nextPhase || !selectedCluster || !selectedSeason) return;

    const summary = `Request phase move from ${season.phase} to ${nextPhase}`;
    const { data, error } = await supabase
      .from('approvals')
      .insert({
        cluster_id: selectedCluster,
        season_id: selectedSeason,
        approval_type: 'PHASE_CHANGE',
        related_entity_type: 'season',
        related_entity_id: selectedSeason,
        requested_by: profile.user_id,
        summary,
        decision: 'PENDING'
      })
      .select('id')
      .single();

    if (error) {
      setMessage(error.message);
      return;
    }

    await logActivity({
      clusterId: selectedCluster,
      seasonId: selectedSeason,
      entityType: 'approval',
      entityId: data.id,
      action: 'phase_change.requested',
      payload: { from: season.phase, to: nextPhase }
    });

    setMessage('Phase change request submitted to Governance.');
    await load();
  }

  if (!selectedCluster || !selectedSeason) {
    return <ScopeNotice message="Select a cluster and season to open Season Home." />;
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Season Home</h1>
          <p>Overview, phase progression, roster summary, and latest decisions.</p>
        </div>
      </div>

      <div className="cards-grid">
        <article className="stat-card">
          <p>Current phase</p>
          <h3>{season?.phase || '-'}</h3>
          <span>{season?.status || '-'}</span>
        </article>
        <article className="stat-card">
          <p>Season dates</p>
          <h3>
            {formatDate(season?.start_date)} - {formatDate(season?.end_date)}
          </h3>
          <span>{season?.name || '-'}</span>
        </article>
        <article className="stat-card">
          <p>Partner roster</p>
          <h3>{rosterCount}</h3>
          <span>Active roster entries</span>
        </article>
      </div>

      <div className="panel split-row">
        <div>
          <h3>Phase progression</h3>
          <p>Next phase: {nextPhase || 'No further phase'}</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={requestPhaseChange} disabled={!nextPhase}>
          Move to next phase
        </button>
      </div>

      {message ? <p className="form-message">{message}</p> : null}

      <div className="two-col">
        <div className="panel">
          <h3>Latest decisions</h3>
          <DataTable
            rows={recentApprovals}
            emptyText="No approval records yet."
            columns={[
              { key: 'approval_type', header: 'Type' },
              { key: 'summary', header: 'Summary' },
              { key: 'decision', header: 'Decision', render: (row) => <span className={badgeClass(row.decision)}>{row.decision}</span> },
              { key: 'requested_at', header: 'Requested', render: (row) => formatDateTime(row.requested_at) }
            ]}
          />
        </div>

        <div className="panel">
          <h3>Open disputes</h3>
          <DataTable
            rows={openDisputes}
            emptyText="No open disputes."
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
