import { createClient } from '@supabase/supabase-js';

// Only set keys if env vars are present; otherwise create a client with empty
// values so the app can run offline/mock without immediate config.
const url = import.meta.env.VITE_SUPABASE_URL || '';
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || 'public anon key';

export const isSupabaseConfigured = Boolean(url) && !url.includes('example.supabase.co');

export const supabase = createClient(url, key, {
  auth: {
    persistSession: false, // handled manually via IndexedDB/Dexie
    autoRefreshToken: false,
  },
});

export type SupabaseTables = {
  machines: { INSERT: any; SELECT: any; UPDATE: any };
  produce_listings: { INSERT: any; SELECT: any; UPDATE: any };
  khata_backups: { INSERT: any; SELECT: any; UPDATE: any };
  ads: { INSERT: any; SELECT: any; UPDATE: any };
};
