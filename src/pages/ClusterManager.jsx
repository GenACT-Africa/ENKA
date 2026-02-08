import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import { formatDate } from '../lib/format';
import { logActivity, supabase } from '../lib/supabase';

const emptyForm = {
  id: null,
  name: '',
  commodity: '',
  region: '',
  districts: '',
  notes: ''
};

export default function ClusterManager({ refreshClusters, searchText }) {
  const [clusters, setClusters] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function load() {
    const [{ data: clusterData }, { data: membershipData }] = await Promise.all([
      supabase.from('clusters').select('*').neq('status', 'ARCHIVED').order('created_at', { ascending: false }),
      supabase.from('cluster_memberships').select('cluster_id, role').eq('status', 'ACTIVE')
    ]);
    setClusters(clusterData || []);
    setMemberships(membershipData || []);
  }

  useEffect(() => {
    load();
  }, []);

  const membershipByCluster = useMemo(() => {
    return memberships.reduce((acc, row) => {
      if (!acc[row.cluster_id]) {
        acc[row.cluster_id] = { coach: 0, governance: 0, admin: 0 };
      }
      const role = row.role;
      if (role === 'COACH') acc[row.cluster_id].coach += 1;
      if (role === 'GOVERNANCE') acc[row.cluster_id].governance += 1;
      if (role === 'ADMIN') acc[row.cluster_id].admin += 1;
      return acc;
    }, {});
  }, [memberships]);

  const rows = useMemo(() => {
    const search = searchText.trim().toLowerCase();
    return clusters.filter((cluster) => {
      if (!search) return true;
      return (
        cluster.name.toLowerCase().includes(search) ||
        cluster.region.toLowerCase().includes(search) ||
        cluster.commodity.toLowerCase().includes(search)
      );
    });
  }, [clusters, searchText]);

  function startEdit(row) {
    setForm({
      id: row.id,
      name: row.name || '',
      commodity: row.commodity || '',
      region: row.region || '',
      districts: (row.districts || []).join(', '),
      notes: row.notes || ''
    });
    setMessage('Editing cluster.');
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    const payload = {
      name: form.name.trim(),
      commodity: form.commodity.trim(),
      region: form.region.trim(),
      districts: form.districts
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      notes: form.notes.trim()
    };

    let response;
    if (form.id) {
      response = await supabase.from('clusters').update(payload).eq('id', form.id).select('id').single();
    } else {
      response = await supabase.from('clusters').insert(payload).select('id').single();
    }

    if (response.error) {
      setMessage(response.error.message);
      setSaving(false);
      return;
    }

    await logActivity({
      clusterId: response.data.id,
      action: form.id ? 'cluster.updated' : 'cluster.created',
      entityType: 'cluster',
      entityId: response.data.id,
      payload
    });

    setMessage(form.id ? 'Cluster updated.' : 'Cluster created.');
    setForm(emptyForm);
    setSaving(false);
    await load();
    if (refreshClusters) refreshClusters();
  }

  async function archiveCluster(clusterId) {
    const { error } = await supabase.from('clusters').update({ status: 'ARCHIVED' }).eq('id', clusterId);
    if (error) {
      setMessage(error.message);
      return;
    }
    await logActivity({ clusterId, action: 'cluster.archived', entityType: 'cluster', entityId: clusterId });
    setMessage('Cluster archived.');
    await load();
    if (refreshClusters) refreshClusters();
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Cluster Manager</h1>
          <p>Create and maintain clusters.</p>
        </div>
      </div>

      <div className="two-col">
        <form className="panel stack-md" onSubmit={submit}>
          <h3>{form.id ? 'Edit cluster' : 'Create cluster'}</h3>

          <label>
            Cluster name
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          </label>

          <label>
            Commodity
            <input value={form.commodity} onChange={(e) => setForm((f) => ({ ...f, commodity: e.target.value }))} required />
          </label>

          <label>
            Region
            <input value={form.region} onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))} required />
          </label>

          <label>
            Districts (comma-separated)
            <input value={form.districts} onChange={(e) => setForm((f) => ({ ...f, districts: e.target.value }))} />
          </label>

          <label>
            Notes
            <textarea rows={3} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          </label>

          <div className="actions-row">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setForm(emptyForm)}>
              Clear
            </button>
          </div>
          {message ? <p className="form-message">{message}</p> : null}
        </form>

        <div className="panel">
          <DataTable
            rows={rows}
            columns={[
              {
                key: 'name',
                header: 'Name',
                render: (row) => (
                  <button className="link-btn" type="button" onClick={() => startEdit(row)}>
                    {row.name}
                  </button>
                )
              },
              { key: 'commodity', header: 'Commodity' },
              { key: 'region', header: 'Region' },
              {
                key: 'districts',
                header: 'Districts',
                render: (row) => (row.districts || []).join(', ')
              },
              {
                key: 'coaches',
                header: 'Coaches',
                render: (row) => membershipByCluster[row.id]?.coach || 0
              },
              {
                key: 'governance',
                header: 'Governance',
                render: (row) => membershipByCluster[row.id]?.governance || 0
              },
              {
                key: 'created_at',
                header: 'Created',
                render: (row) => formatDate(row.created_at)
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (row) => (
                  <button className="btn btn-danger" type="button" onClick={() => archiveCluster(row.id)}>
                    Archive
                  </button>
                )
              }
            ]}
          />
        </div>
      </div>
    </section>
  );
}
