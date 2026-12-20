import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured =
  Boolean(rawUrl && rawKey) &&
  !rawUrl.includes('example.supabase.co') &&
  !rawUrl.includes('placeholder.supabase.co');

const createSafeClient = (): SupabaseClient | null => {
  if (!isSupabaseConfigured) return null;
  return createClient(rawUrl, rawKey);
};

export const supabase = createSafeClient();

export type SupabaseTables = {
  machines: { INSERT: any; SELECT: any; UPDATE: any };
  produce_listings: { INSERT: any; SELECT: any; UPDATE: any };
  khata_backups: { INSERT: any; SELECT: any; UPDATE: any };
  ads: { INSERT: any; SELECT: any; UPDATE: any };
};
