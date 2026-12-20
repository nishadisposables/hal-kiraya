import React, { useState } from 'react';
import { database, hashPin } from '../../db/dexie';
import { supabase, isSupabaseConfigured } from '../../shared/supabase';

export default function KhataBackup() {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  async function handleBackup() {
    if (phone.length !== 10 || pin.length !== 4) {
      alert('10 अंकों का मोबाइल नंबर और 4 अंकों का PIN डालें');
      return;
    }
    setStatus('saving');
    const pinHash = await hashPin(pin);
    try { localStorage.setItem('khata_phone', phone); } catch { /* ignore */ }
    try { localStorage.setItem('khata_pin_hash', pinHash); } catch { /* ignore */ }
    if (isSupabaseConfigured && supabase) {
      try {
        const txns = await database.transactions.toArray();
        const fields = await database.fields.toArray();
        await supabase.from('khata_backups').upsert({
          phone,
          pin_hash: pinHash,
          payload: JSON.stringify({ fields, txns }),
          updated_at: new Date().toISOString(),
        });
        setStatus('saved');
      } catch {
        setStatus('idle'); // silent fail — offline-first stays
      }
    } else {
      setStatus('saved');
    }
  }

  return (
    <div className="mt-6 bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-bold text-[#1E293B]">बैकअप सुरक्षित करें / पुराना खाता खोलें</div>
        {status === 'saved' && (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            isSupabaseConfigured ? 'bg-[#E8F5E9] text-[#1B5E20]' : 'bg-[#FFF8E1] text-[#7A4F01]'
          }`}>
            {isSupabaseConfigured ? 'सिंक्ड' : 'लोकल सेव्ड'}
          </span>
        )}
      </div>
      <p className="text-xs text-slate-500 mb-3">
        आपका खाता फ़ोन में सुरक्षित रहता है। नए फ़ोन में खोलने के लिए यही नंबर व PIN डालें।
      </p>
      <div className="flex gap-2">
        <input
          inputMode="numeric"
          maxLength={10}
          placeholder="मोबाइल नंबर (10 अंक)"
          value={phone}
          onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
          className="flex-1 min-h-[48px] px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAF8] text-sm focus:outline-none focus:border-[#42A5F5]"
        />
        <input
          inputMode="numeric"
          type="password"
          maxLength={4}
          placeholder="PIN (4 अंक)"
          value={pin}
          onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
          className="w-32 min-h-[48px] px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAF8] text-sm focus:outline-none focus:border-[#42A5F5]"
        />
        <button
          onClick={handleBackup}
          disabled={status === 'saving'}
          className="min-h-[48px] px-4 rounded-xl bg-[#E8F5E9] text-[#1B5E20] border border-[#66BB6A] text-sm font-bold active:scale-[0.98] transition disabled:opacity-50"
        >
          {status === 'saving' ? '...' : 'सेव'}
        </button>
      </div>
    </div>
  );
}