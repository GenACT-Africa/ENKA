import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import StatCard from '../components/StatCard';
import { badgeClass, formatDateTime } from '../lib/format';
import { supabase } from '../lib/supabase';

export default function AdminDashboard({ selectedCluster, searchText }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ region: 'ALL', commodity: 'ALL', phase: 'ALL' });

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      let query = supabase.from('v_admin_cluster_snapshot').select('*').order('cluster_name');
      if (selectedCluster) {
        query = query.eq('cluster_id', selectedCluster);
      }
      const { data, error } = await query;
      if (!active) return;
      if (error) {
        setRows([]);
      } else {
        setRows(data || []);
      }
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [selectedCluster]);

  const regions = useMemo(() => ['ALL', ...new Set(rows.map((x) => x.region).filter(Boolean))], [rows]);
  const commodities = useMemo(() => ['ALL', ...new Set(rows.map((x) => x.commodity).filter(Boolean))], [rows]);
  const phases = useMemo(() => ['ALL', ...new Set(rows.map((x) => x.phase).filter(Boolean))], [rows]);

  const filteredRows = useMemo(() => {
    const search = searchText.trim().toLowerCase();
    return rows.filter((row) => {
      const byRegion = filters.region === 'ALL' || row.region === filters.region;
      const byCommodity = filters.commodity === 'ALL' || row.commodity === filters.commodity;
      const byPhase = filters.phase === 'ALL' || row.phase === filters.phase;
      const bySearch =
        !search ||
        String(row.cluster_name).toLowerCase().includes(search) ||
        String(row.commodity).toLowerCase().includes(search) ||
        String(row.region).toLowerCase().includes(search);
      return byRegion && byCommodity && byPhase && bySearch;
    });
  }, [rows, filters, searchText]);

  const phaseCounts = useMemo(() => {
    return filteredRows.reduce((acc, row) => {
      const key = row.phase || 'UNKNOWN';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
  }, [filteredRows]);

  const noActivity = filteredRows.filter((x) => x.no_activity_last_7_days);
  const pendingApprovals = filteredRows.filter((x) => Number(x.approvals_pending) > 0);

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Multi-cluster health, approvals, and completeness.</p>
        </div>
      </div>

      <div className="filters-grid">
        <label>
          Region
          <select value={filters.region} onChange={(e) => setFilters((f) => ({ ...f, region: e.target.value }))}>
            {regions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          Commodity
          <select value={filters.commodity} onChange={(e) => setFilters((f) => ({ ...f, commodity: e.target.value }))}>
            {commodities.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          Phase
          <select value={filters.phase} onChange={(e) => setFilters((f) => ({ ...f, phase: e.target.value }))}>
            {phases.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="cards-grid">
        <StatCard label="Clusters tracked" value={filteredRows.length} />
        <StatCard label="No activity in 7 days" value={noActivity.length} />
        <StatCard label="Approvals pending" value={pendingApprovals.reduce((n, row) => n + Number(row.approvals_pending || 0), 0)} />
        <StatCard label="Open disputes" value={filteredRows.reduce((n, row) => n + Number(row.open_disputes || 0), 0)} />
      </div>

      <div className="cards-grid phase-cards">
        {Object.keys(phaseCounts).length === 0 ? <StatCard label="Clusters by phase" value="-" /> : null}
        {Object.entries(phaseCounts).map(([phase, count]) => (
          <StatCard key={phase} label={phase} value={count} />
        ))}
      </div>

      <div className="panel">
        <DataTable
          rows={loading ? [] : filteredRows}
          emptyText={loading ? 'Loading...' : 'No clusters match these filters.'}
          columns={[
            { key: 'cluster_name', header: 'Cluster name' },
            { key: 'commodity', header: 'Commodity' },
            { key: 'region', header: 'Region' },
            { key: 'active_season', header: 'Active season' },
            {
              key: 'phase',
              header: 'Phase',
              render: (row) => <span className={badgeClass(row.phase)}>{row.phase || '-'}</span>
            },
            {
              key: 'last_activity_at',
              header: 'Last activity',
              render: (row) => formatDateTime(row.last_activity_at)
            },
            { key: 'approvals_pending', header: 'Approvals pending' },
            { key: 'open_disputes', header: 'Open disputes' },
            {
              key: 'completeness_pct',
              header: 'Completeness %',
              render: (row) => `${Number(row.completeness_pct || 0).toFixed(1)}%`
            }
          ]}
        />
      </div>
    </section>
  );
}
