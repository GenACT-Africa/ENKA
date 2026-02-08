import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import { logActivity, supabase } from '../lib/supabase';

const TEMPLATE_TYPES = ['SURVEY', 'AGREEMENT', 'SOP', 'READINESS', 'KPI'];
const TEMPLATE_STATUS = ['DRAFT', 'PUBLISHED'];

const emptyTemplate = {
  id: null,
  template_type: 'SURVEY',
  name: '',
  version: 1,
  status: 'DRAFT',
  config: '{\n  "questions": []\n}'
};

export default function TemplateManager({ searchText }) {
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState(emptyTemplate);
  const [message, setMessage] = useState('');

  async function load() {
    const { data } = await supabase.from('templates').select('*').order('updated_at', { ascending: false });
    setTemplates(data || []);
  }

  useEffect(() => {
    load();
  }, []);

  const visibleTemplates = useMemo(() => {
    const search = searchText.trim().toLowerCase();
    return templates.filter((template) => {
      if (!search) return true;
      return template.name.toLowerCase().includes(search) || template.template_type.toLowerCase().includes(search);
    });
  }, [templates, searchText]);

  function editTemplate(row) {
    setForm({
      id: row.id,
      template_type: row.template_type,
      name: row.name,
      version: row.version,
      status: row.status,
      config: JSON.stringify(row.config || {}, null, 2)
    });
  }

  async function saveTemplate(event) {
    event.preventDefault();
    setMessage('');

    let parsedConfig;
    try {
      parsedConfig = JSON.parse(form.config);
    } catch {
      setMessage('Config must be valid JSON.');
      return;
    }

    const payload = {
      template_type: form.template_type,
      name: form.name,
      version: Number(form.version),
      status: form.status,
      config: parsedConfig
    };

    let response;
    if (form.id) {
      response = await supabase.from('templates').update(payload).eq('id', form.id).select('id').single();
    } else {
      response = await supabase.from('templates').insert(payload).select('id').single();
    }

    if (response.error) {
      setMessage(response.error.message);
      return;
    }

    await logActivity({
      clusterId: null,
      entityType: 'template',
      entityId: response.data.id,
      action: form.id ? 'template.updated' : 'template.created',
      payload
    });

    setMessage(form.id ? 'Template updated.' : 'Template created.');
    setForm(emptyTemplate);
    await load();
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Template Manager</h1>
          <p>Store survey, agreement, SOP, readiness, and KPI templates as JSON configs.</p>
        </div>
      </div>

      <div className="two-col">
        <form className="panel stack-md" onSubmit={saveTemplate}>
          <h3>{form.id ? 'Edit template' : 'Create template'}</h3>

          <div className="split-2">
            <label>
              Template type
              <select value={form.template_type} onChange={(e) => setForm((f) => ({ ...f, template_type: e.target.value }))}>
                {TEMPLATE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                {TEMPLATE_STATUS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="split-2">
            <label>
              Name
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            </label>

            <label>
              Version
              <input type="number" min="1" value={form.version} onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))} required />
            </label>
          </div>

          <label>
            JSON config
            <textarea rows={10} value={form.config} onChange={(e) => setForm((f) => ({ ...f, config: e.target.value }))} />
          </label>

          <div className="actions-row">
            <button className="btn btn-primary" type="submit">
              Save template
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => setForm(emptyTemplate)}>
              Clear
            </button>
          </div>
          {message ? <p className="form-message">{message}</p> : null}
        </form>

        <div className="panel">
          <DataTable
            rows={visibleTemplates}
            columns={[
              {
                key: 'name',
                header: 'Name',
                render: (row) => (
                  <button type="button" className="link-btn" onClick={() => editTemplate(row)}>
                    {row.name}
                  </button>
                )
              },
              { key: 'template_type', header: 'Template type' },
              { key: 'version', header: 'Version' },
              { key: 'status', header: 'Status' }
            ]}
          />
        </div>
      </div>
    </section>
  );
}
