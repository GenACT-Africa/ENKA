import { useEffect, useMemo, useState } from 'react';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import ScopeNotice from '../components/ScopeNotice';
import { badgeClass, formatDate } from '../lib/format';
import { supabase } from '../lib/supabase';

export default function CoachDashboard({ selectedCluster, selectedSeason, searchText }) {
  const [kpi, setKpi] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [disputes, setDisputes] = useState([]);

  useEffect(() => {
    async function load() {
      if (!selectedCluster || !selectedSeason) {
        setKpi(null);
        setTasks([]);
        setPickups([]);
        setDisputes([]);
        return;
      }

      const today = new Date();
      const weekEnd = new Date();
      weekEnd.setDate(today.getDate() + 7);

      const [kpiRes, tasksRes, pickupsRes, disputesRes] = await Promise.all([
        supabase.from('v_season_kpis').select('*').eq('season_id', selectedSeason).maybeSingle(),
        supabase
          .from('action_plan_tasks')
          .select('*')
          .eq('cluster_id', selectedCluster)
          .eq('season_id', selectedSeason)
          .neq('status', 'DONE')
          .lte('due_date', weekEnd.toISOString().slice(0, 10))
          .order('due_date', { ascending: true }),
        supabase
          .from('pickups')
          .select('*')
          .eq('cluster_id', selectedCluster)
          .eq('season_id', selectedSeason)
          .gte('pickup_at', today.toISOString())
          .order('pickup_at', { ascending: true })
          .limit(10),
        supabase
          .from('disputes')
          .select('*')
          .eq('cluster_id', selectedCluster)
          .eq('season_id', selectedSeason)
          .in('status', ['OPEN', 'IN_REVIEW'])
      ]);

      setKpi(kpiRes.data || null);
      setTasks(tasksRes.data || []);
      setPickups(pickupsRes.data || []);
      setDisputes(disputesRes.data || []);
    }

    load();
  }, [selectedCluster, selectedSeason]);

  const filteredTasks = useMemo(() => {
    const search = searchText.trim().toLowerCase();
    return tasks.filter((task) => !search || task.title.toLowerCase().includes(search));
  }, [tasks, searchText]);

  const alerts = useMemo(() => {
    const list = [];
    const overdue = tasks.filter((task) => task.due_date && new Date(task.due_date) < new Date());
    if (overdue.length) list.push(`${overdue.length} overdue tasks`);
    if ((kpi?.pickups_delayed || 0) > 0) list.push(`${kpi.pickups_delayed} delayed pickups`);
    if (disputes.length > 0) list.push(`${disputes.length} open disputes`);
    return list;
  }, [tasks, kpi, disputes]);

  if (!selectedCluster || !selectedSeason) {
    return <ScopeNotice message="Select a cluster and season to open the coach control tower." />;
  }

  return (
    <section className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Coach Dashboard</h1>
          <p>Today and this week tasks, responses, disputes, and pickup readiness.</p>
        </div>
      </div>

      <div className="cards-grid">
        <StatCard label="Tasks completed" value={kpi?.tasks_completed || 0} />
        <StatCard label="Visits completed" value={kpi?.coaching_visits_completed || 0} />
        <StatCard label="Inspections completed" value={kpi?.inspections_completed || 0} />
        <StatCard label="Survey response rate" value={`${kpi?.survey_response_rate_pct || 0}%`} />
      </div>

      <div className="panel stack-sm">
        <h3>Alerts</h3>
        {alerts.length === 0 ? <p className="empty-inline">No active alerts.</p> : alerts.map((alert) => <p key={alert}>- {alert}</p>)}
      </div>

      <div className="two-col">
        <div className="panel">
          <h3>This week tasks</h3>
          <DataTable
            rows={filteredTasks}
            emptyText="No tasks due this week."
            columns={[
              { key: 'title', header: 'Task' },
              { key: 'category', header: 'Category' },
              { key: 'due_date', header: 'Due', render: (row) => formatDate(row.due_date) },
              { key: 'status', header: 'Status', render: (row) => <span className={badgeClass(row.status)}>{row.status}</span> }
            ]}
          />
        </div>

        <div className="panel">
          <h3>Upcoming pickups</h3>
          <DataTable
            rows={pickups}
            emptyText="No pickups in the next 7 days."
            columns={[
              { key: 'pickup_at', header: 'Date', render: (row) => formatDate(row.pickup_at) },
              { key: 'collection_point', header: 'Collection point' },
              { key: 'expected_volume', header: 'Expected volume' },
              { key: 'status', header: 'Status', render: (row) => <span className={badgeClass(row.status)}>{row.status}</span> }
            ]}
          />
        </div>
      </div>
    </section>
  );
}
