import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const usingPlaceholderKey = String(supabaseAnonKey || '').includes('replace-with-your-anon-key');

if (!supabaseUrl || !supabaseAnonKey || usingPlaceholderKey) {
  // Keep this explicit for first-time setup failures.
  // eslint-disable-next-line no-console
  console.error(
    'Missing or invalid VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Check your .env.local and restart Vite.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

export async function logActivity({ clusterId, seasonId = null, entityType = null, entityId = null, action, payload = {} }) {
  if (!clusterId || !action) {
    return;
  }

  const { error } = await supabase.from('activity_logs').insert({
    cluster_id: clusterId,
    season_id: seasonId,
    entity_type: entityType,
    entity_id: entityId,
    action,
    payload
  });

  if (error) {
    // eslint-disable-next-line no-console
    console.warn('Activity log insert failed:', error.message);
  }
}
