import { useEffect, useState } from 'react';
import DataTable from '../components/DataTable';
import ScopeNotice from '../components/ScopeNotice';
import { badgeClass, formatDate } from '../lib/format';
import { logActivity, supabase } from '../lib/supabase';

const PHASES = ['DIAGNOSTIC', 'DESIGN', 'CHECK_CHOOSE', 'EXECUTE_EMPOWER', 'FORTIFY', 'FADE'];
const STATUSES = ['ACTIVE', 'CLOSED', 'ARCHIVED'];

const emptySeason = {
  id: null,
  name: '',
  start_date: '',
  end_date: '',
  phase: 'DIAGNOSTIC',
  status: 'ACTIVE'
};

export default function SeasonManager({ selectedCluster, refreshSeasons }) {
  const [seasons, setSeasons] = useState([]);
  const [form, setForm] = useState(emptySeason);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    if (!selectedCluster) {
      setSeasons([]);
      return;
    }
    const { data } = await supabase.from('seasons').select('*').eq('cluster_id', selectedCluster).order('start_date', { ascending: false });
    setSeasons(data || []);
  }

  useEffect(() => {
    load();
  }, [selectedCluster]);

  function editSeason(row) {
    setForm({
      id: row.id,
      name: row.name,
      start_date: row.start_date,
      end_date: row.end_date,
      phase: row.phase,
      status: row.status
    });
  }

  async function saveSeason(event) {
    event.preventDefault();
    if (!selectedCluster) return;
    setSaving(true);
    setMessage('');

    const payload = {
      cluster_id: selectedCluster,
      name: form.name,
      start_date: form.start_date,
      end_date: form.end_date,
      phase: form.phase,
      status: form.status
    };

    let response;
    if (form.id) {
      response = await supabase.from('seasons').update(payload).eq('id', form.id).select('id').single();
    } else {
      response = await supabase.from('seasons').insert(payload).select('id').single();
    }

    if (response.error) {
      setMessage(response.error.message);
      setSaving(false);
      return;
    }

    await logActivity({
      clusterId: selectedCluster,
      seasonId: response.data.id,
      entityType: 'season',
      entityId: response.data.id,
      action: form.id ? 'season.updated' : 'season.created',
      payload
    });

    setMessage(form.id ? 'Season updated.' : 'Season created.');
    setForm(emptySeason);
    setSaving(false);
    await load();
    if (refreshSeasons) refreshSeasons(selectedCluster);
  }

  async function setStatus(seasonId, status) {
    if (!selectedCluster) return;
    const { error } = await supabase.from('seasons').update({ status }).eq('id', seasonId);
    if (error) {
      setMessage(error.message);
      return;
    }
    await logActivity({
      clusterId: selectedCluster,
      seasonId,
      entityType: 'season',
      entityId: seasonId,
      action: `season.status.${status.toLowerCase()}`
    });
    setMessage(`Season status set to ${status}.`);
    await load();
    if (refreshSeasons) refreshSeasons(selectedCluster);
  }

  if (!selectedCluster) {
    return <ScopeNotice message="Select a cluster to manage seasons." />;
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Season Manager</h1>
          <p>Create or edit seasons for the selected cluster.</p>
        </div>
      </div>

      <div className="two-col">
        <form className="panel stack-md" onSubmit={saveSeason}>
          <h3>{form.id ? 'Edit season' : 'Create season'}</h3>

          <label>
            Season name
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          </label>

          <div className="split-2">
            <label>
              Start date
              <input type="date" value={form.start_date} onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))} required />
            </label>
            <label>
              End date
              <input type="date" value={form.end_date} onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))} required />
            </label>
          </div>

          <div className="split-2">
            <label>
              Phase
              <select value={form.phase} onChange={(e) => setForm((f) => ({ ...f, phase: e.target.value }))}>
                {PHASES.map((phase) => (
                  <option key={phase} value={phase}>
                    {phase}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="actions-row">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => setForm(emptySeason)}>
              Clear
            </button>
          </div>
          {message ? <p className="form-message">{message}</p> : null}
        </form>

        <div className="panel">
          <DataTable
            rows={seasons}
            emptyText="No seasons yet for this cluster."
            columns={[
              {
                key: 'name',
                header: 'Season',
                render: (row) => (
                  <button className="link-btn" type="button" onClick={() => editSeason(row)}>
                    {row.name}
                  </button>
                )
              },
              { key: 'start_date', header: 'Start', render: (row) => formatDate(row.start_date) },
              { key: 'end_date', header: 'End', render: (row) => formatDate(row.end_date) },
              { key: 'phase', header: 'Phase', render: (row) => <span className={badgeClass(row.phase)}>{row.phase}</span> },
              { key: 'status', header: 'Status', render: (row) => <span className={badgeClass(row.status)}>{row.status}</span> },
              {
                key: 'locked_roster',
                header: 'Locked roster?',
                render: (row) => (row.locked_roster ? 'Yes' : 'No')
              },
              { key: 'created_by', header: 'Created by' },
              {
                key: 'actions',
                header: 'Actions',
                render: (row) => (
                  <div className="inline-actions">
                    <button className="btn btn-ghost" type="button" onClick={() => setStatus(row.id, 'ACTIVE')}>
                      Activate
                    </button>
                    <button className="btn btn-ghost" type="button" onClick={() => setStatus(row.id, 'CLOSED')}>
                      Close
                    </button>
                    <button className="btn btn-danger" type="button" onClick={() => setStatus(row.id, 'ARCHIVED')}>
                      Archive
                    </button>
                  </div>
                )
              }
            ]}
          />
        </div>
      </div>
    </section>
  );
}
