import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import { logActivity, supabase } from '../lib/supabase';

const roleOptions = ['ADMIN', 'COACH', 'GOVERNANCE'];
const statusOptions = ['ACTIVE', 'INACTIVE'];

export default function UserMemberships({ searchText }) {
  const [users, setUsers] = useState([]);
  const [clusters, setClusters] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [profileForm, setProfileForm] = useState({ user_id: '', global_role: 'COACH', status: 'ACTIVE' });
  const [membershipForm, setMembershipForm] = useState({ cluster_id: '', user_id: '', role: 'COACH' });
  const [message, setMessage] = useState('');

  async function load() {
    const [{ data: userData }, { data: clusterData }, { data: membershipData }] = await Promise.all([
      supabase.from('app_users').select('user_id, full_name, email, phone, global_role, status, created_at').order('created_at', { ascending: false }),
      supabase.from('clusters').select('id, name').neq('status', 'ARCHIVED').order('name'),
      supabase.from('cluster_memberships').select('id, cluster_id, user_id, role, status, created_at').order('created_at', { ascending: false })
    ]);

    setUsers(userData || []);
    setClusters(clusterData || []);
    setMemberships(membershipData || []);
  }

  useEffect(() => {
    load();
  }, []);

  const userById = useMemo(() => Object.fromEntries(users.map((u) => [u.user_id, u])), [users]);
  const clusterById = useMemo(() => Object.fromEntries(clusters.map((c) => [c.id, c])), [clusters]);

  const visibleUsers = useMemo(() => {
    const search = searchText.trim().toLowerCase();
    return users.filter((user) => {
      if (!search) return true;
      return user.full_name.toLowerCase().includes(search) || user.email.toLowerCase().includes(search);
    });
  }, [users, searchText]);

  async function updateProfile(event) {
    event.preventDefault();
    const { error } = await supabase
      .from('app_users')
      .update({ global_role: profileForm.global_role, status: profileForm.status })
      .eq('user_id', profileForm.user_id);

    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage('User role/status updated.');
    await load();
  }

  async function assignMembership(event) {
    event.preventDefault();
    const { error } = await supabase.from('cluster_memberships').upsert(
      {
        cluster_id: membershipForm.cluster_id,
        user_id: membershipForm.user_id,
        role: membershipForm.role,
        status: 'ACTIVE'
      },
      { onConflict: 'cluster_id,user_id' }
    );

    if (error) {
      setMessage(error.message);
      return;
    }

    await logActivity({
      clusterId: membershipForm.cluster_id,
      entityType: 'cluster_membership',
      action: 'membership.assigned',
      payload: membershipForm
    });

    setMessage('Membership assigned.');
    await load();
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Users & Memberships</h1>
          <p>Manage platform users and cluster assignments.</p>
        </div>
      </div>

      <div className="panel stack-sm">
        <p className="empty-inline">
          User creation happens through Supabase Auth signup. Once a user signs up, they appear here automatically.
        </p>
      </div>

      <div className="two-col">
        <form className="panel stack-md" onSubmit={updateProfile}>
          <h3>Update platform user</h3>
          <label>
            User
            <select value={profileForm.user_id} onChange={(e) => setProfileForm((f) => ({ ...f, user_id: e.target.value }))} required>
              <option value="">Select user</option>
              {users.map((user) => (
                <option key={user.user_id} value={user.user_id}>
                  {user.full_name} ({user.email})
                </option>
              ))}
            </select>
          </label>

          <div className="split-2">
            <label>
              Role
              <select value={profileForm.global_role} onChange={(e) => setProfileForm((f) => ({ ...f, global_role: e.target.value }))}>
                {roleOptions.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select value={profileForm.status} onChange={(e) => setProfileForm((f) => ({ ...f, status: e.target.value }))}>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button className="btn btn-primary" type="submit">
            Update user
          </button>
        </form>

        <form className="panel stack-md" onSubmit={assignMembership}>
          <h3>Assign user to cluster</h3>
          <label>
            Cluster
            <select value={membershipForm.cluster_id} onChange={(e) => setMembershipForm((f) => ({ ...f, cluster_id: e.target.value }))} required>
              <option value="">Select cluster</option>
              {clusters.map((cluster) => (
                <option key={cluster.id} value={cluster.id}>
                  {cluster.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            User
            <select value={membershipForm.user_id} onChange={(e) => setMembershipForm((f) => ({ ...f, user_id: e.target.value }))} required>
              <option value="">Select user</option>
              {users.map((user) => (
                <option key={user.user_id} value={user.user_id}>
                  {user.full_name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Role in cluster
            <select value={membershipForm.role} onChange={(e) => setMembershipForm((f) => ({ ...f, role: e.target.value }))}>
              {roleOptions.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <button className="btn btn-primary" type="submit">
            Assign membership
          </button>
        </form>
      </div>

      {message ? <p className="form-message">{message}</p> : null}

      <div className="panel">
        <h3>Platform users</h3>
        <DataTable
          rows={visibleUsers}
          columns={[
            { key: 'full_name', header: 'Name' },
            { key: 'email', header: 'Email' },
            { key: 'phone', header: 'Phone' },
            { key: 'global_role', header: 'Role' },
            { key: 'status', header: 'Status' }
          ]}
        />
      </div>

      <div className="panel">
        <h3>Cluster memberships</h3>
        <DataTable
          rows={memberships}
          columns={[
            {
              key: 'cluster_id',
              header: 'Cluster',
              render: (row) => clusterById[row.cluster_id]?.name || row.cluster_id
            },
            {
              key: 'user_id',
              header: 'User',
              render: (row) => userById[row.user_id]?.full_name || row.user_id
            },
            { key: 'role', header: 'Role in cluster' },
            { key: 'status', header: 'Status' }
          ]}
        />
      </div>
    </section>
  );
}
