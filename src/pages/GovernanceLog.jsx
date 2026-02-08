import { useEffect, useState } from 'react';
import DataTable from '../components/DataTable';
import ScopeNotice from '../components/ScopeNotice';
import { formatDate, formatDateTime } from '../lib/format';
import { logActivity, supabase } from '../lib/supabase';

export default function GovernanceLog({ selectedCluster, selectedSeason, profile }) {
  const [meetings, setMeetings] = useState([]);
  const [resolutions, setResolutions] = useState([]);
  const [meetingForm, setMeetingForm] = useState({ meeting_date: '', attendees: '', meeting_notes: '', resolutions: '' });
  const [resolutionForm, setResolutionForm] = useState({ decision_type: '', related_entity_type: '', related_entity_id: '', decision_text: '' });
  const [message, setMessage] = useState('');

  async function load() {
    if (!selectedCluster) {
      setMeetings([]);
      setResolutions([]);
      return;
    }

    let meetingsQuery = supabase.from('governance_meetings').select('*').eq('cluster_id', selectedCluster).order('meeting_date', { ascending: false });
    let resolutionsQuery = supabase
      .from('governance_resolutions')
      .select('*')
      .eq('cluster_id', selectedCluster)
      .order('decided_at', { ascending: false });

    if (selectedSeason) {
      meetingsQuery = meetingsQuery.eq('season_id', selectedSeason);
      resolutionsQuery = resolutionsQuery.eq('season_id', selectedSeason);
    }

    const [meetingsRes, resolutionsRes] = await Promise.all([meetingsQuery, resolutionsQuery]);

    setMeetings(meetingsRes.data || []);
    setResolutions(resolutionsRes.data || []);
  }

  useEffect(() => {
    load();
  }, [selectedCluster, selectedSeason]);

  async function saveMeeting(event) {
    event.preventDefault();
    if (!selectedCluster) return;

    const payload = {
      cluster_id: selectedCluster,
      season_id: selectedSeason || null,
      meeting_date: meetingForm.meeting_date,
      attendees: meetingForm.attendees
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean),
      meeting_notes: meetingForm.meeting_notes,
      resolutions: meetingForm.resolutions
    };

    const { data, error } = await supabase.from('governance_meetings').insert(payload).select('id').single();
    if (error) {
      setMessage(error.message);
      return;
    }

    await logActivity({
      clusterId: selectedCluster,
      seasonId: selectedSeason,
      entityType: 'governance_meeting',
      entityId: data.id,
      action: 'governance.meeting.logged'
    });

    setMeetingForm({ meeting_date: '', attendees: '', meeting_notes: '', resolutions: '' });
    setMessage('Meeting minutes added.');
    await load();
  }

  async function saveResolution(event) {
    event.preventDefault();
    if (!selectedCluster) return;

    const payload = {
      cluster_id: selectedCluster,
      season_id: selectedSeason || null,
      decision_type: resolutionForm.decision_type,
      related_entity_type: resolutionForm.related_entity_type || null,
      related_entity_id: resolutionForm.related_entity_id || null,
      decision_text: resolutionForm.decision_text,
      decided_by: profile.user_id,
      decided_at: new Date().toISOString()
    };

    const { data, error } = await supabase.from('governance_resolutions').insert(payload).select('id').single();
    if (error) {
      setMessage(error.message);
      return;
    }

    await logActivity({
      clusterId: selectedCluster,
      seasonId: selectedSeason,
      entityType: 'governance_resolution',
      entityId: data.id,
      action: 'governance.resolution.logged',
      payload: { decision_type: payload.decision_type }
    });

    setResolutionForm({ decision_type: '', related_entity_type: '', related_entity_id: '', decision_text: '' });
    setMessage('Resolution registered.');
    await load();
  }

  if (!selectedCluster) {
    return <ScopeNotice message="Select a cluster to open Governance Log." />;
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Governance Log</h1>
          <p>Meeting minutes and resolution register.</p>
        </div>
      </div>

      <div className="two-col">
        <form className="panel stack-md" onSubmit={saveMeeting}>
          <h3>Meeting minutes</h3>
          <label>
            Meeting date
            <input type="date" value={meetingForm.meeting_date} onChange={(e) => setMeetingForm((f) => ({ ...f, meeting_date: e.target.value }))} required />
          </label>
          <label>
            Attendees (comma-separated)
            <input value={meetingForm.attendees} onChange={(e) => setMeetingForm((f) => ({ ...f, attendees: e.target.value }))} />
          </label>
          <label>
            Notes
            <textarea rows={3} value={meetingForm.meeting_notes} onChange={(e) => setMeetingForm((f) => ({ ...f, meeting_notes: e.target.value }))} />
          </label>
          <label>
            Resolutions
            <textarea rows={3} value={meetingForm.resolutions} onChange={(e) => setMeetingForm((f) => ({ ...f, resolutions: e.target.value }))} />
          </label>
          <button className="btn btn-primary" type="submit">
            Save minutes
          </button>
        </form>

        <form className="panel stack-md" onSubmit={saveResolution}>
          <h3>Resolution register</h3>
          <label>
            Decision type
            <input value={resolutionForm.decision_type} onChange={(e) => setResolutionForm((f) => ({ ...f, decision_type: e.target.value }))} required />
          </label>

          <div className="split-2">
            <label>
              Related entity type
              <input value={resolutionForm.related_entity_type} onChange={(e) => setResolutionForm((f) => ({ ...f, related_entity_type: e.target.value }))} />
            </label>
            <label>
              Related entity id
              <input value={resolutionForm.related_entity_id} onChange={(e) => setResolutionForm((f) => ({ ...f, related_entity_id: e.target.value }))} />
            </label>
          </div>

          <label>
            Decision text
            <textarea rows={4} value={resolutionForm.decision_text} onChange={(e) => setResolutionForm((f) => ({ ...f, decision_text: e.target.value }))} required />
          </label>

          <button className="btn btn-primary" type="submit">
            Save resolution
          </button>
        </form>
      </div>

      {message ? <p className="form-message">{message}</p> : null}

      <div className="two-col">
        <div className="panel">
          <h3>Meeting log</h3>
          <DataTable
            rows={meetings}
            columns={[
              { key: 'meeting_date', header: 'Date', render: (row) => formatDate(row.meeting_date) },
              { key: 'attendees', header: 'Attendees', render: (row) => (row.attendees || []).join(', ') },
              { key: 'meeting_notes', header: 'Notes' },
              { key: 'resolutions', header: 'Resolutions' }
            ]}
          />
        </div>

        <div className="panel">
          <h3>Resolutions register</h3>
          <DataTable
            rows={resolutions}
            columns={[
              { key: 'decision_type', header: 'Decision type' },
              { key: 'related_entity_type', header: 'Entity type' },
              { key: 'decision_text', header: 'Decision text' },
              { key: 'decided_at', header: 'Decided at', render: (row) => formatDateTime(row.decided_at) }
            ]}
          />
        </div>
      </div>
    </section>
  );
}
