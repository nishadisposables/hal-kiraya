import { supabase } from '../shared/supabase';

export async function incrementAdClicks(adId: string): Promise<void> {
  try {
    await supabase.rpc('increment_ad_clicks', { ad_id: adId });
  } catch (e) {
    // non-blocking: ignore local mock failures
    console.warn('increment_ad_clicks failed', e);
  }
}
