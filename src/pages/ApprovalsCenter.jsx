import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import ScopeNotice from '../components/ScopeNotice';
import { badgeClass, formatDateTime } from '../lib/format';
import { logActivity, supabase } from '../lib/supabase';

const DECISIONS = ['APPROVED', 'REQUEST_CHANGES', 'REJECTED'];

export default function ApprovalsCenter({ selectedCluster, selectedSeason, profile, searchText }) {
  const [approvals, setApprovals] = useState([]);
  const [form, setForm] = useState({ id: '', decision: 'APPROVED', comment: '' });
  const [message, setMessage] = useState('');

  async function load() {
    if (!selectedCluster) {
      setApprovals([]);
      return;
    }

    let query = supabase.from('approvals').select('*').eq('cluster_id', selectedCluster).order('requested_at', { ascending: false });
    if (selectedSeason) query = query.eq('season_id', selectedSeason);

    const { data } = await query;
    setApprovals(data || []);
  }

  useEffect(() => {
    load();
  }, [selectedCluster, selectedSeason]);

  const visibleApprovals = useMemo(() => {
    const search = searchText.trim().toLowerCase();
    return approvals.filter((approval) => {
      if (!search) return true;
      return (
        approval.approval_type.toLowerCase().includes(search) ||
        (approval.summary || '').toLowerCase().includes(search)
      );
    });
  }, [approvals, searchText]);

  async function decide(event) {
    event.preventDefault();
    if (!form.id || !form.comment.trim()) {
      setMessage('Decision comment is required.');
      return;
    }

    const payload = {
      decision: form.decision,
      comment: form.comment,
      decided_by: profile.user_id,
      decided_at: new Date().toISOString()
    };

    const { error } = await supabase.from('approvals').update(payload).eq('id', form.id);
    if (error) {
      setMessage(error.message);
      return;
    }

    await logActivity({
      clusterId: selectedCluster,
      seasonId: selectedSeason,
      entityType: 'approval',
      entityId: form.id,
      action: `approval.${form.decision.toLowerCase()}`,
      payload
    });

    setMessage('Approval decision saved.');
    setForm({ id: '', decision: 'APPROVED', comment: '' });
    await load();
  }

  if (!selectedCluster) {
    return <ScopeNotice message="Select a cluster to manage approvals." />;
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Approvals Center</h1>
          <p>Review and decide on roster locks, agreements, phase changes, and review sign-offs.</p>
        </div>
      </div>

      <div className="two-col">
        <div className="panel">
          <DataTable
            rows={visibleApprovals}
            columns={[
              {
                key: 'id',
                header: 'Type',
                render: (row) => (
                  <button className="link-btn" type="button" onClick={() => setForm((f) => ({ ...f, id: row.id }))}>
                    {row.approval_type}
                  </button>
                )
              },
              { key: 'summary', header: 'Summary' },
              { key: 'requested_by', header: 'Requested by' },
              { key: 'requested_at', header: 'Requested at', render: (row) => formatDateTime(row.requested_at) },
              { key: 'decision', header: 'Decision', render: (row) => <span className={badgeClass(row.decision)}>{row.decision}</span> }
            ]}
          />
        </div>

        <form className="panel stack-md" onSubmit={decide}>
          <h3>Decision</h3>
          <label>
            Approval record
            <select value={form.id} onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))} required>
              <option value="">Select approval</option>
              {approvals.map((approval) => (
                <option key={approval.id} value={approval.id}>
                  {approval.approval_type} | {approval.summary}
                </option>
              ))}
            </select>
          </label>

          <label>
            Decision
            <select value={form.decision} onChange={(e) => setForm((f) => ({ ...f, decision: e.target.value }))}>
              {DECISIONS.map((decision) => (
                <option key={decision} value={decision}>
                  {decision}
                </option>
              ))}
            </select>
          </label>

          <label>
            Comment (required)
            <textarea rows={4} value={form.comment} onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))} required />
          </label>

          <button className="btn btn-primary" type="submit">
            Save decision
          </button>
          {message ? <p className="form-message">{message}</p> : null}
        </form>
      </div>
    </section>
  );
}
