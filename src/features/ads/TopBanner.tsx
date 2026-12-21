import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../shared/supabase';

const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

export function TopBanner() {
  const [ads, setAds] = useState<any[]>([]);
  const [adIndex, setAdIndex] = useState(0);

  useEffect(() => {
    const fetchAds = async () => {
      if (!isSupabaseConfigured) {
        setAds([]);
        setAdIndex(0);
        return;
      }
      const res = await supabase.from('ads').select('*');
      const rawData = res.data ?? [];
      const rows = Array.isArray(rawData) ? rawData.map((row) => ({
        id: row.id,
        business_name: row.business_name,
        image_url: row.image_url,
        whatsapp_phone: row.whatsapp_phone,
        prefill_text: row.prefill_text,
        district: row.district,
        start_date: row.start_date,
        end_date: row.end_date,
        is_active: row.is_active,
        sort_order: row.sort_order,
        clicks: row.clicks,
      })) : [];
      if (rows.length > 0) {
        setAds(rows);
        setAdIndex(0);
      }
    };
    fetchAds();
    const interval = setInterval(fetchAds, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('ad_index') || '0';
    setAdIndex(parseInt(stored, 10));
  }, []);

  const handleClick = (id: string) => {
    if (isSupabaseConfigured) {
      supabase.rpc('increment_ad_clicks', { ad_id: id });
    }
    window.open(`https://wa.me/${phoneForId(id)}?text=${encodeURIComponent(prefillWhatsAppMessage())}`, '_blank');
  };

  const phoneForId = (id: string): string => {
    // In production, map Supabase ads by id; placeholder returns a dummy.
    return '91' + Math.floor(Math.random() * 1000000).toString().slice(-6);
  };

  const prefillWhatsAppMessage = () => `अपनी दुकान का विज्ञापन यहाँ लगाएँ — WhatsApp करें। ${import.meta.env.VITE_ADMIN_WHATSAPP ?? ''}`;

  return (
    <div style={{ height: '60px', width: '100%', borderBottom: 'border color:#E2E8F0', padding: '0 0 4px 0' }}>
      {Array.isArray(ads) ? ads.map((ad, i) => (
        <button
          key={ad.id}
          className={`w-full h-4 text-center py-2 rounded-md transition-colors ${
            ad.is_active ? 'bg-blue-500 text-white' : 'bg-red-600 text-white'
          }`}
          onClick={() => handleClick(ad.id)}
        >
          {ad.business_name}
        </button>
      )) : []}
      {ads.length === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60px', backgroundColor: '#FFEBEE', color: '#B71C1C', fontSize: '12px', borderRadius: '4px', margin: 'auto' }}>
          <span>अपनी दुकान का विज्ञापन यहाँ लगाएँ — WhatsApp करें</span>
          <a href="https://wa.me/91?text=हल+किराया" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: '#B71C1C', marginTop: '4px' }}>वेब WhatsApp</a>
        </div>
      )}
    </div>
  );
}
