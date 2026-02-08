import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import ScopeNotice from '../components/ScopeNotice';
import { formatDateTime } from '../lib/format';
import { logActivity, supabase } from '../lib/supabase';

const CONTACT_TYPES = ['FARMER_GROUP_LEAD', 'BUYER', 'INPUT_SUPPLIER', 'SERVICE_PROVIDER', 'OTHER'];
const CHANNELS = ['WHATSAPP', 'SMS', 'EMAIL', 'MANUAL'];

const emptyContact = {
  id: null,
  name: '',
  contact_type: 'FARMER_GROUP_LEAD',
  phone: '',
  email: '',
  location_region: '',
  location_district: '',
  location_ward: '',
  location_village: '',
  preferred_channel: 'WHATSAPP',
  tags: '',
  notes: ''
};

export default function ContactsDirectory({ selectedCluster, selectedSeason, searchText }) {
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState(emptyContact);
  const [message, setMessage] = useState('');

  async function load() {
    if (!selectedCluster) {
      setContacts([]);
      return;
    }

    let query = supabase.from('contacts').select('*').eq('cluster_id', selectedCluster).neq('status', 'ARCHIVED').order('updated_at', { ascending: false });
    if (selectedSeason) {
      query = query.eq('season_id', selectedSeason);
    }
    const { data } = await query;
    setContacts(data || []);
  }

  useEffect(() => {
    load();
  }, [selectedCluster, selectedSeason]);

  const visibleContacts = useMemo(() => {
    const search = searchText.trim().toLowerCase();
    return contacts.filter((contact) => {
      if (!search) return true;
      return (
        contact.name.toLowerCase().includes(search) ||
        (contact.phone || '').toLowerCase().includes(search) ||
        (contact.email || '').toLowerCase().includes(search) ||
        (contact.notes || '').toLowerCase().includes(search)
      );
    });
  }, [contacts, searchText]);

  function editContact(row) {
    setForm({
      id: row.id,
      name: row.name,
      contact_type: row.contact_type,
      phone: row.phone || '',
      email: row.email || '',
      location_region: row.location_region || '',
      location_district: row.location_district || '',
      location_ward: row.location_ward || '',
      location_village: row.location_village || '',
      preferred_channel: row.preferred_channel || 'WHATSAPP',
      tags: (row.tags || []).join(', '),
      notes: row.notes || ''
    });
  }

  async function saveContact(event) {
    event.preventDefault();
    if (!selectedCluster) return;

    const payload = {
      cluster_id: selectedCluster,
      season_id: selectedSeason || null,
      name: form.name,
      contact_type: form.contact_type,
      phone: form.phone || null,
      email: form.email || null,
      location_region: form.location_region || null,
      location_district: form.location_district || null,
      location_ward: form.location_ward || null,
      location_village: form.location_village || null,
      preferred_channel: form.preferred_channel,
      tags: form.tags
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      notes: form.notes
    };

    let response;
    if (form.id) {
      response = await supabase.from('contacts').update(payload).eq('id', form.id).select('id').single();
    } else {
      response = await supabase.from('contacts').insert(payload).select('id').single();
    }

    if (response.error) {
      setMessage(response.error.message);
      return;
    }

    await logActivity({
      clusterId: selectedCluster,
      seasonId: selectedSeason,
      entityType: 'contact',
      entityId: response.data.id,
      action: form.id ? 'contact.updated' : 'contact.created',
      payload
    });

    setForm(emptyContact);
    setMessage(form.id ? 'Contact updated.' : 'Contact saved.');
    await load();
  }

  if (!selectedCluster) {
    return <ScopeNotice message="Select a cluster to manage contacts." />;
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Contacts</h1>
          <p>Off-platform directory for buyers, groups, and providers.</p>
        </div>
      </div>

      <div className="two-col">
        <form className="panel stack-md" onSubmit={saveContact}>
          <h3>{form.id ? 'Edit contact' : 'Add contact'}</h3>

          <label>
            Name
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          </label>

          <div className="split-2">
            <label>
              Type
              <select value={form.contact_type} onChange={(e) => setForm((f) => ({ ...f, contact_type: e.target.value }))}>
                {CONTACT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Preferred channel
              <select value={form.preferred_channel} onChange={(e) => setForm((f) => ({ ...f, preferred_channel: e.target.value }))}>
                {CHANNELS.map((channel) => (
                  <option key={channel} value={channel}>
                    {channel}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="split-2">
            <label>
              Phone
              <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </label>

            <label>
              Email
              <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </label>
          </div>

          <div className="split-2">
            <label>
              Region
              <input value={form.location_region} onChange={(e) => setForm((f) => ({ ...f, location_region: e.target.value }))} />
            </label>
            <label>
              District
              <input value={form.location_district} onChange={(e) => setForm((f) => ({ ...f, location_district: e.target.value }))} />
            </label>
          </div>

          <div className="split-2">
            <label>
              Ward
              <input value={form.location_ward} onChange={(e) => setForm((f) => ({ ...f, location_ward: e.target.value }))} />
            </label>
            <label>
              Village
              <input value={form.location_village} onChange={(e) => setForm((f) => ({ ...f, location_village: e.target.value }))} />
            </label>
          </div>

          <label>
            Tags (comma-separated)
            <input value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
          </label>

          <label>
            Notes
            <textarea rows={3} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          </label>

          <button className="btn btn-primary" type="submit">
            Save contact
          </button>
          {message ? <p className="form-message">{message}</p> : null}
        </form>

        <div className="panel">
          <DataTable
            rows={visibleContacts}
            columns={[
              {
                key: 'name',
                header: 'Name',
                render: (row) => (
                  <button className="link-btn" type="button" onClick={() => editContact(row)}>
                    {row.name}
                  </button>
                )
              },
              { key: 'contact_type', header: 'Type' },
              { key: 'phone', header: 'Phone' },
              { key: 'email', header: 'Email' },
              {
                key: 'location',
                header: 'Location',
                render: (row) => [row.location_region, row.location_district, row.location_ward, row.location_village].filter(Boolean).join(' / ')
              },
              { key: 'preferred_channel', header: 'Channel' },
              { key: 'tags', header: 'Tags', render: (row) => (row.tags || []).join(', ') },
              { key: 'last_contacted_at', header: 'Last contacted', render: (row) => formatDateTime(row.last_contacted_at) }
            ]}
          />
        </div>
      </div>
    </section>
  );
}
