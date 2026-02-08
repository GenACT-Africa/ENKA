import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import ScopeNotice from '../components/ScopeNotice';
import { badgeClass, formatDate, formatDateTime } from '../lib/format';
import { logActivity, supabase } from '../lib/supabase';

const statuses = ['OPEN', 'IN_REVIEW', 'RESOLVED'];

export default function DisputeResolution({ selectedCluster, selectedSeason, profile }) {
  const [disputes, setDisputes] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState({
    id: '',
    decision_text: '',
    corrective_actions: '',
    deadline_date: '',
    status: 'IN_REVIEW'
  });
  const [message, setMessage] = useState('');

  async function load() {
    if (!selectedCluster) {
      setDisputes([]);
      setContacts([]);
      return;
    }

    let disputeQuery = supabase.from('disputes').select('*').eq('cluster_id', selectedCluster).order('created_at', { ascending: false });
    if (selectedSeason) disputeQuery = disputeQuery.eq('season_id', selectedSeason);

    const [disputesRes, contactsRes] = await Promise.all([
      disputeQuery,
      supabase.from('contacts').select('id, name').eq('cluster_id', selectedCluster)
    ]);
    setDisputes(disputesRes.data || []);
    setContacts(contactsRes.data || []);
  }

  useEffect(() => {
    load();
  }, [selectedCluster, selectedSeason]);

  const contactById = useMemo(() => Object.fromEntries(contacts.map((c) => [c.id, c.name])), [contacts]);

  async function saveDecision(event) {
    event.preventDefault();
    if (!form.id) return;

    const payload = {
      assigned_governance_user_id: profile.user_id,
      decision_text: form.decision_text,
      corrective_actions: form.corrective_actions,
      deadline_date: form.deadline_date || null,
      status: form.status,
      resolved_at: form.status === 'RESOLVED' ? new Date().toISOString() : null
    };

    const { error } = await supabase.from('disputes').update(payload).eq('id', form.id);
    if (error) {
      setMessage(error.message);
      return;
    }

    await logActivity({
      clusterId: selectedCluster,
      seasonId: selectedSeason,
      entityType: 'dispute',
      entityId: form.id,
      action: `dispute.${form.status.toLowerCase()}`,
      payload
    });

    setMessage('Dispute decision updated.');
    await load();
  }

  async function sendDecisionMessage() {
    if (!form.id || !selectedCluster) return;
    const dispute = disputes.find((item) => item.id === form.id);
    if (!dispute) return;

    const body = [
      `Dispute decision: ${form.decision_text || dispute.decision_text || '-'}`,
      `Corrective actions: ${form.corrective_actions || dispute.corrective_actions || '-'}`,
      `Status: ${form.status}`,
      `Deadline: ${form.deadline_date || dispute.deadline_date || '-'}`
    ].join('\n');

    const { data, error } = await supabase
      .from('comms_messages')
      .insert({
        cluster_id: selectedCluster,
        season_id: selectedSeason || null,
        contact_id: dispute.party_a_contact_id,
        channel: 'WHATSAPP',
        message_body: body,
        related_entity_type: 'dispute',
        related_entity_id: dispute.id,
        send_mode: 'MANUAL_LOGGED',
        sent_at: new Date().toISOString()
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
      entityType: 'comms_message',
      entityId: data.id,
      action: 'dispute.decision_message.logged',
      payload: { dispute_id: dispute.id }
    });

    setMessage('Decision message logged.');
  }

  if (!selectedCluster) {
    return <ScopeNotice message="Select a cluster to resolve disputes." />;
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Dispute Resolution</h1>
          <p>Review evidence, record decisions, and log decision communications.</p>
        </div>
      </div>

      <div className="two-col">
        <div className="panel">
          <DataTable
            rows={disputes}
            columns={[
              {
                key: 'dispute_type',
                header: 'Type',
                render: (row) => (
                  <button className="link-btn" type="button" onClick={() => setForm((f) => ({ ...f, id: row.id, status: row.status, decision_text: row.decision_text || '', corrective_actions: row.corrective_actions || '', deadline_date: row.deadline_date || '' }))}>
                    {row.dispute_type}
                  </button>
                )
              },
              { key: 'party_a_contact_id', header: 'Party A', render: (row) => contactById[row.party_a_contact_id] || row.party_a_contact_id },
              { key: 'party_b_contact_id', header: 'Party B', render: (row) => contactById[row.party_b_contact_id] || row.party_b_contact_id },
              { key: 'summary', header: 'Summary' },
              { key: 'status', header: 'Status', render: (row) => <span className={badgeClass(row.status)}>{row.status}</span> },
              { key: 'created_at', header: 'Opened', render: (row) => formatDateTime(row.created_at) }
            ]}
          />
        </div>

        <form className="panel stack-md" onSubmit={saveDecision}>
          <h3>Decision form</h3>
          <label>
            Dispute
            <select value={form.id} onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))} required>
              <option value="">Select dispute</option>
              {disputes.map((dispute) => (
                <option key={dispute.id} value={dispute.id}>
                  {dispute.dispute_type} | {dispute.summary}
                </option>
              ))}
            </select>
          </label>

          <label>
            Decision text
            <textarea rows={3} value={form.decision_text} onChange={(e) => setForm((f) => ({ ...f, decision_text: e.target.value }))} />
          </label>

          <label>
            Corrective actions
            <textarea rows={3} value={form.corrective_actions} onChange={(e) => setForm((f) => ({ ...f, corrective_actions: e.target.value }))} />
          </label>

          <div className="split-2">
            <label>
              Deadline
              <input type="date" value={form.deadline_date} onChange={(e) => setForm((f) => ({ ...f, deadline_date: e.target.value }))} />
            </label>

            <label>
              Status
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="actions-row">
            <button className="btn btn-primary" type="submit">
              Save status
            </button>
            <button className="btn btn-ghost" type="button" onClick={sendDecisionMessage}>
              Send decision message
            </button>
          </div>

          {message ? <p className="form-message">{message}</p> : null}
        </form>
      </div>

      <div className="panel stack-sm">
        <h3>Resolution details</h3>
        <p>Selected deadline: {formatDate(form.deadline_date)}</p>
      </div>
    </section>
  );
}
