import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import AuthScreen from './components/AuthScreen';
import AdminDashboard from './pages/AdminDashboard';
import ApprovalsCenter from './pages/ApprovalsCenter';
import ClusterManager from './pages/ClusterManager';
import CoachDashboard from './pages/CoachDashboard';
import CommsHub from './pages/CommsHub';
import ContactsDirectory from './pages/ContactsDirectory';
import DisputeResolution from './pages/DisputeResolution';
import GovernanceDashboard from './pages/GovernanceDashboard';
import GovernanceLog from './pages/GovernanceLog';
import LandingPage from './pages/LandingPage';
import SeasonHome from './pages/SeasonHome';
import SeasonManager from './pages/SeasonManager';
import TemplateManager from './pages/TemplateManager';
import UserMemberships from './pages/UserMemberships';
import { supabase } from './lib/supabase';

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [bootLoading, setBootLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [clusters, setClusters] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [selectedCluster, setSelectedCluster] = useState('');
  const [selectedSeason, setSelectedSeason] = useState('');
  const [notificationsCount, setNotificationsCount] = useState(0);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    let mounted = true;

    async function init() {
      const {
        data: { session: currentSession }
      } = await supabase.auth.getSession();
      if (!mounted) return;
      setSession(currentSession || null);
      setBootLoading(false);
    }

    init();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession || null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function loadProfileAndClusters(userId) {
    setProfileLoading(true);

    const { data: userProfile } = await supabase.from('app_users').select('*').eq('user_id', userId).maybeSingle();
    setProfile(userProfile || null);

    if (!userProfile) {
      setClusters([]);
      setSelectedCluster('');
      setProfileLoading(false);
      return;
    }

    let clusterRows = [];
    if (userProfile.global_role === 'ADMIN') {
      const { data } = await supabase.from('clusters').select('*').neq('status', 'ARCHIVED').order('name');
      clusterRows = data || [];
    } else {
      const { data: memberships } = await supabase
        .from('cluster_memberships')
        .select('cluster_id')
        .eq('user_id', userId)
        .eq('status', 'ACTIVE');

      const clusterIds = [...new Set((memberships || []).map((row) => row.cluster_id))];
      if (clusterIds.length > 0) {
        const { data } = await supabase.from('clusters').select('*').in('id', clusterIds).neq('status', 'ARCHIVED').order('name');
        clusterRows = data || [];
      }
    }

    setClusters(clusterRows);
    setSelectedCluster((current) => (current && clusterRows.find((c) => c.id === current) ? current : clusterRows[0]?.id || ''));
    setProfileLoading(false);
  }

  async function loadSeasons(clusterId) {
    if (!clusterId) {
      setSeasons([]);
      setSelectedSeason('');
      return;
    }

    const { data } = await supabase.from('seasons').select('*').eq('cluster_id', clusterId).neq('status', 'ARCHIVED').order('start_date', { ascending: false });
    const seasonRows = data || [];
    setSeasons(seasonRows);
    setSelectedSeason((current) => {
      if (current && seasonRows.find((item) => item.id === current)) {
        return current;
      }
      const active = seasonRows.find((item) => item.status === 'ACTIVE');
      return active?.id || seasonRows[0]?.id || '';
    });
  }

  async function loadNotifications(userId) {
    if (!userId) {
      setNotificationsCount(0);
      return;
    }

    const { count } = await supabase
      .from('notifications')
      .select('id', { head: true, count: 'exact' })
      .eq('recipient_user_id', userId)
      .eq('is_read', false);

    setNotificationsCount(count || 0);
  }

  useEffect(() => {
    if (!session?.user?.id) {
      setProfile(null);
      setClusters([]);
      setSeasons([]);
      setSelectedCluster('');
      setSelectedSeason('');
      return;
    }

    loadProfileAndClusters(session.user.id);
    loadNotifications(session.user.id);
  }, [session?.user?.id]);

  useEffect(() => {
    loadSeasons(selectedCluster);
  }, [selectedCluster]);

  const defaultRoute = useMemo(() => {
    if (!profile?.global_role) return '/';
    if (profile.global_role === 'ADMIN') return '/admin/dashboard';
    if (profile.global_role === 'COACH') return '/coach/dashboard';
    if (profile.global_role === 'GOVERNANCE') return '/gov/dashboard';
    return '/';
  }, [profile?.global_role]);

  async function signOut() {
    await supabase.auth.signOut();
  }

  if (bootLoading) {
    return <div className="centered">Loading session...</div>;
  }

  if (!session) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  if (profileLoading) {
    return <div className="centered">Loading profile...</div>;
  }

  if (!profile) {
    return (
      <div className="centered stack-sm">
        <h2>Profile not provisioned yet</h2>
        <p>Your auth account exists, but no row was found in `public.app_users`.</p>
        <p>Run `20260208223000_auth_user_provisioning.sql` and `20260209002000_signup_role_metadata.sql`, then sign in again.</p>
        <button type="button" className="btn btn-primary" onClick={signOut}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <AppLayout
      profile={profile}
      clusters={clusters}
      selectedCluster={selectedCluster}
      onClusterChange={setSelectedCluster}
      seasons={seasons}
      selectedSeason={selectedSeason}
      onSeasonChange={setSelectedSeason}
      notificationsCount={notificationsCount}
      search={searchText}
      onSearchChange={setSearchText}
      onSignOut={signOut}
    >
      <Routes>
        <Route path="/" element={<Navigate to={defaultRoute} replace />} />

        <Route
          path="/admin/dashboard"
          element={
            profile.global_role === 'ADMIN' ? (
              <AdminDashboard selectedCluster={selectedCluster} searchText={searchText} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />
        <Route
          path="/admin/clusters"
          element={
            profile.global_role === 'ADMIN' ? (
              <ClusterManager refreshClusters={() => loadProfileAndClusters(profile.user_id)} searchText={searchText} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />
        <Route
          path="/admin/seasons"
          element={
            profile.global_role === 'ADMIN' ? (
              <SeasonManager selectedCluster={selectedCluster} refreshSeasons={loadSeasons} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />
        <Route
          path="/admin/users"
          element={profile.global_role === 'ADMIN' ? <UserMemberships searchText={searchText} /> : <Navigate to={defaultRoute} replace />}
        />
        <Route
          path="/admin/templates"
          element={profile.global_role === 'ADMIN' ? <TemplateManager searchText={searchText} /> : <Navigate to={defaultRoute} replace />}
        />

        <Route
          path="/coach/dashboard"
          element={
            profile.global_role === 'COACH' ? (
              <CoachDashboard selectedCluster={selectedCluster} selectedSeason={selectedSeason} searchText={searchText} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />
        <Route
          path="/coach/season-home"
          element={
            profile.global_role === 'COACH' ? (
              <SeasonHome selectedCluster={selectedCluster} selectedSeason={selectedSeason} profile={profile} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />
        <Route
          path="/coach/contacts"
          element={
            profile.global_role === 'COACH' ? (
              <ContactsDirectory selectedCluster={selectedCluster} selectedSeason={selectedSeason} searchText={searchText} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />
        <Route
          path="/coach/comms"
          element={
            profile.global_role === 'COACH' ? (
              <CommsHub selectedCluster={selectedCluster} selectedSeason={selectedSeason} searchText={searchText} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />

        <Route
          path="/gov/dashboard"
          element={
            profile.global_role === 'GOVERNANCE' ? (
              <GovernanceDashboard selectedCluster={selectedCluster} selectedSeason={selectedSeason} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />
        <Route
          path="/gov/approvals"
          element={
            profile.global_role === 'GOVERNANCE' ? (
              <ApprovalsCenter selectedCluster={selectedCluster} selectedSeason={selectedSeason} profile={profile} searchText={searchText} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />
        <Route
          path="/gov/disputes"
          element={
            profile.global_role === 'GOVERNANCE' ? (
              <DisputeResolution selectedCluster={selectedCluster} selectedSeason={selectedSeason} profile={profile} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />
        <Route
          path="/gov/log"
          element={
            profile.global_role === 'GOVERNANCE' ? (
              <GovernanceLog selectedCluster={selectedCluster} selectedSeason={selectedSeason} profile={profile} />
            ) : (
              <Navigate to={defaultRoute} replace />
            )
          }
        />

        <Route path="*" element={<Navigate to={defaultRoute} replace />} />
      </Routes>
    </AppLayout>
  );
}
