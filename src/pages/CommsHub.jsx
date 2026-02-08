import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import ScopeNotice from '../components/ScopeNotice';
import { badgeClass, formatDateTime } from '../lib/format';
import { logActivity, supabase } from '../lib/supabase';

const CHANNELS = ['WHATSAPP', 'SMS', 'EMAIL'];
const RESPONSE_STATUS = ['USEFUL', 'NEEDS_FOLLOW_UP', 'CONFIRMED'];

export default function CommsHub({ selectedCluster, selectedSeason, searchText }) {
  const [templates, setTemplates] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [responses, setResponses] = useState([]);
  const [sendForm, setSendForm] = useState({
    contact_id: '',
    channel: 'WHATSAPP',
    template_id: '',
    segment_json: '',
    message_body: '',
    related_entity_type: '',
    related_entity_id: ''
  });
  const [responseForm, setResponseForm] = useState({ message_id: '', response_text: '', response_status: 'NEEDS_FOLLOW_UP' });
  const [message, setMessage] = useState('');

  async function load() {
    if (!selectedCluster) {
      setTemplates([]);
      setContacts([]);
      setMessages([]);
      setResponses([]);
      return;
    }

    let messagesQuery = supabase
      .from('comms_messages')
      .select('*')
      .eq('cluster_id', selectedCluster)
      .order('created_at', { ascending: false })
      .limit(30);

    let responsesQuery = supabase
      .from('comms_responses')
      .select('*')
      .eq('cluster_id', selectedCluster)
      .order('created_at', { ascending: false })
      .limit(30);

    if (selectedSeason) {
      messagesQuery = messagesQuery.eq('season_id', selectedSeason);
      responsesQuery = responsesQuery.eq('season_id', selectedSeason);
    }

    const [templatesRes, contactsRes, messagesRes, responsesRes] = await Promise.all([
      supabase.from('templates').select('id, template_type, name, status, config').eq('status', 'PUBLISHED').order('template_type'),
      supabase.from('contacts').select('id, name').eq('cluster_id', selectedCluster).neq('status', 'ARCHIVED').order('name'),
      messagesQuery,
      responsesQuery
    ]);

    setTemplates(templatesRes.data || []);
    setContacts(contactsRes.data || []);
    setMessages(messagesRes.data || []);
    setResponses(responsesRes.data || []);
  }

  useEffect(() => {
    load();
  }, [selectedCluster, selectedSeason]);

  function applyTemplate(templateId) {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;

    const config = template.config || {};
    const defaultBody = config.whatsapp_message || config.sms_message || config.email_message || config.default_clauses || '';
    setSendForm((current) => ({ ...current, template_id: templateId, message_body: defaultBody || current.message_body }));
  }

  async function sendMessage(event) {
    event.preventDefault();
    if (!selectedCluster) return;

    let segment = null;
    if (sendForm.segment_json.trim()) {
      try {
        segment = JSON.parse(sendForm.segment_json);
      } catch {
        setMessage('Segment JSON must be valid when provided.');
        return;
      }
    }

    const payload = {
      cluster_id: selectedCluster,
      season_id: selectedSeason || null,
      contact_id: sendForm.contact_id || null,
      contact_segment: segment,
      channel: sendForm.channel,
      template_id: sendForm.template_id || null,
      message_body: sendForm.message_body,
      related_entity_type: sendForm.related_entity_type || null,
      related_entity_id: sendForm.related_entity_id || null,
      send_mode: 'MANUAL_LOGGED',
      sent_at: new Date().toISOString()
    };

    const { data, error } = await supabase.from('comms_messages').insert(payload).select('id').single();
    if (error) {
      setMessage(error.message);
      return;
    }

    await logActivity({
      clusterId: selectedCluster,
      seasonId: selectedSeason,
      entityType: 'comms_message',
      entityId: data.id,
      action: 'comms.message.logged',
      payload: { channel: payload.channel }
    });

    setSendForm({
      contact_id: '',
      channel: 'WHATSAPP',
      template_id: '',
      segment_json: '',
      message_body: '',
      related_entity_type: '',
      related_entity_id: ''
    });
    setMessage('Message logged.');
    await load();
  }

  async function saveResponse(event) {
    event.preventDefault();
    if (!selectedCluster || !responseForm.message_id) return;

    const payload = {
      cluster_id: selectedCluster,
      season_id: selectedSeason || null,
      message_id: responseForm.message_id,
      response_text: responseForm.response_text,
      response_status: responseForm.response_status
    };

    const { data, error } = await supabase.from('comms_responses').insert(payload).select('id').single();
    if (error) {
      setMessage(error.message);
      return;
    }

    await logActivity({
      clusterId: selectedCluster,
      seasonId: selectedSeason,
      entityType: 'comms_response',
      entityId: data.id,
      action: 'comms.response.logged',
      payload: { status: payload.response_status }
    });

    setResponseForm({ message_id: '', response_text: '', response_status: 'NEEDS_FOLLOW_UP' });
    setMessage('Response logged.');
    await load();
  }

  const visibleMessages = useMemo(() => {
    const search = searchText.trim().toLowerCase();
    return messages.filter((msg) => !search || msg.message_body.toLowerCase().includes(search));
  }, [messages, searchText]);

  if (!selectedCluster) {
    return <ScopeNotice message="Select a cluster to open Comms Hub." />;
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Comms Hub</h1>
          <p>Templates library, message logging, and response tracking.</p>
        </div>
      </div>

      <div className="two-col">
        <form className="panel stack-md" onSubmit={sendMessage}>
          <h3>Send / Log message</h3>

          <label>
            Contact
            <select value={sendForm.contact_id} onChange={(e) => setSendForm((f) => ({ ...f, contact_id: e.target.value }))}>
              <option value="">Select one contact (optional)</option>
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Segment JSON (optional)
            <textarea rows={2} value={sendForm.segment_json} onChange={(e) => setSendForm((f) => ({ ...f, segment_json: e.target.value }))} placeholder='{"type":"BUYER","tags":["priority"]}' />
          </label>

          <div className="split-2">
            <label>
              Channel
              <select value={sendForm.channel} onChange={(e) => setSendForm((f) => ({ ...f, channel: e.target.value }))}>
                {CHANNELS.map((channel) => (
                  <option key={channel} value={channel}>
                    {channel}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Template
              <select
                value={sendForm.template_id}
                onChange={(e) => {
                  const value = e.target.value;
                  applyTemplate(value);
                }}
              >
                <option value="">No template</option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.template_type} - {template.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Message body
            <textarea rows={5} value={sendForm.message_body} onChange={(e) => setSendForm((f) => ({ ...f, message_body: e.target.value }))} required />
          </label>

          <div className="split-2">
            <label>
              Related entity type
              <input value={sendForm.related_entity_type} onChange={(e) => setSendForm((f) => ({ ...f, related_entity_type: e.target.value }))} placeholder="survey / dispute / pickup" />
            </label>
            <label>
              Related entity id
              <input value={sendForm.related_entity_id} onChange={(e) => setSendForm((f) => ({ ...f, related_entity_id: e.target.value }))} placeholder="UUID" />
            </label>
          </div>

          <button className="btn btn-primary" type="submit">
            Mark as sent manually
          </button>
        </form>

        <form className="panel stack-md" onSubmit={saveResponse}>
          <h3>Log response</h3>
          <label>
            Message
            <select value={responseForm.message_id} onChange={(e) => setResponseForm((f) => ({ ...f, message_id: e.target.value }))} required>
              <option value="">Select message</option>
              {messages.map((msg) => (
                <option key={msg.id} value={msg.id}>
                  {msg.channel} | {msg.message_body.slice(0, 60)}
                </option>
              ))}
            </select>
          </label>

          <label>
            Response text
            <textarea rows={4} value={responseForm.response_text} onChange={(e) => setResponseForm((f) => ({ ...f, response_text: e.target.value }))} />
          </label>

          <label>
            Response status
            <select value={responseForm.response_status} onChange={(e) => setResponseForm((f) => ({ ...f, response_status: e.target.value }))}>
              {RESPONSE_STATUS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <button className="btn btn-primary" type="submit">
            Save response
          </button>
        </form>
      </div>

      {message ? <p className="form-message">{message}</p> : null}

      <div className="panel">
        <h3>Templates library</h3>
        <DataTable
          rows={templates}
          columns={[
            { key: 'template_type', header: 'Type' },
            { key: 'name', header: 'Name' },
            { key: 'status', header: 'Status' }
          ]}
        />
      </div>

      <div className="two-col">
        <div className="panel">
          <h3>Messages log</h3>
          <DataTable
            rows={visibleMessages}
            columns={[
              { key: 'channel', header: 'Channel' },
              { key: 'message_body', header: 'Message' },
              { key: 'send_mode', header: 'Mode' },
              { key: 'sent_at', header: 'Sent', render: (row) => formatDateTime(row.sent_at) }
            ]}
          />
        </div>

        <div className="panel">
          <h3>Responses log</h3>
          <DataTable
            rows={responses}
            columns={[
              { key: 'message_id', header: 'Message ID' },
              { key: 'response_text', header: 'Response text' },
              { key: 'response_status', header: 'Status', render: (row) => <span className={badgeClass(row.response_status)}>{row.response_status}</span> },
              { key: 'created_at', header: 'Logged', render: (row) => formatDateTime(row.created_at) }
            ]}
          />
        </div>
      </div>
    </section>
  );
}
