import { NavLink } from 'react-router-dom';

const NAV_BY_ROLE = {
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/clusters', label: 'Clusters' },
    { to: '/admin/seasons', label: 'Seasons' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/templates', label: 'Templates' }
  ],
  COACH: [
    { to: '/coach/dashboard', label: 'Dashboard' },
    { to: '/coach/season-home', label: 'Season Home' },
    { to: '/coach/contacts', label: 'Contacts' },
    { to: '/coach/comms', label: 'Comms Hub' }
  ],
  GOVERNANCE: [
    { to: '/gov/dashboard', label: 'Dashboard' },
    { to: '/gov/approvals', label: 'Approvals' },
    { to: '/gov/disputes', label: 'Disputes' },
    { to: '/gov/log', label: 'Governance Log' }
  ]
};

export default function AppLayout({
  profile,
  clusters,
  selectedCluster,
  onClusterChange,
  seasons,
  selectedSeason,
  onSeasonChange,
  notificationsCount,
  search,
  onSearchChange,
  onSignOut,
  children
}) {
  const navItems = NAV_BY_ROLE[profile?.global_role] || [];

  return (
    <div className="app-shell">
      <aside className="side-nav">
        <div>
          <p className="eyebrow">ENKA</p>
          <h2>{profile?.global_role || 'Role'}</h2>
        </div>
        <nav>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="side-note">
          <p>{profile?.full_name}</p>
          <span>{profile?.email}</span>
        </div>
      </aside>

      <div className="main-shell">
        <header className="top-bar">
          <select value={selectedCluster || ''} onChange={(e) => onClusterChange(e.target.value)}>
            <option value="">Select cluster</option>
            {clusters.map((cluster) => (
              <option key={cluster.id} value={cluster.id}>
                {cluster.name}
              </option>
            ))}
          </select>

          <select value={selectedSeason || ''} onChange={(e) => onSeasonChange(e.target.value)}>
            <option value="">Select season</option>
            {seasons.map((season) => (
              <option key={season.id} value={season.id}>
                {season.name}
              </option>
            ))}
          </select>

          <input
            className="search-input"
            placeholder="Search names, tasks, contacts..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />

          <button className="btn btn-ghost" type="button">
            Notifications ({notificationsCount})
          </button>

          <button className="btn btn-primary" type="button" onClick={onSignOut}>
            Sign out
          </button>
        </header>

        <main className="content-shell">{children}</main>
      </div>
    </div>
  );
}
