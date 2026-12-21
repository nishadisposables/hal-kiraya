import React, { useState, useEffect } from 'react';
import { database, addField, deleteField, addTransaction, getFields } from '../../db/dexie';
import { compressImage } from '../../shared/compressImage';
import KhataDashboard from './khataDashboard';
import KhataList from './khataList';
import KhataBackup from './khataBackup';

export default function KhataScreen() {
  const [fields, setFields] = useState<Array<{id: string; name: string; area_kattha: number}>>([]);
  const [activeFieldId, setActiveFieldId] = useState<'all'>('all');
  const [txnType, setTxnType] = useState<'expense' | 'purchase' | 'sale'>('expense');
  const [txnFieldId, setTxnFieldId] = useState('');
  const [itemName, setItemName] = useState('');
  const [qty, setQty] = useState('');
  const [unit, setUnit] = useState('किलो');
  const [amount, setAmount] = useState('');
  const [partyName, setPartyName] = useState('');
  const [notes, setNotes] = useState('');
  const [txnDate, setTxnDate] = useState(() => new Date().toISOString().slice(0, 16));
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { loadFields(); }, []);
  async function loadFields() { const f = await getFields(); setFields(f); }
  async function handleAddField(name: string, area: number, crop?: string, season?: string) { await addField(name, area, crop, season); await loadFields(); }
  async function handleDeleteField(id: string) { if (!confirm('लेनदेन डिलीट करना चाहते हैं?')) return; await deleteField(id); setActiveFieldId('all'); await loadFields(); }

  const totalKattha = activeFieldId === 'all'
    ? Array.isArray(fields) ? fields.reduce((s, f) => s + f.area_kattha, 0) : 0
    : fields.find(f => f.id === activeFieldId)?.area_kattha ?? 0;

  const typeConfig = { expense: { icon: '💸', color: '#EF5350' }, purchase: { icon: '🛒', color: '#42A5F5' }, sale: { icon: '✅', color: '#66BB6A' } };

  const pills = ['खर्च', 'खरीद', 'बिक्री'];
  const pillClasses = pills.map((p,i)=> `min-h-[48px] w-full rounded-xl flex items-center justify-center transition ${p==='खर्च'?'bg-[#FFEBEE] text-[#B71C1C]': p==='खरीद'?'bg-[#E3F2FD] text-[#0D47A1]':'bg-[#E8F5E9] text-[#1B5E20]'}`);

  const categoryChips = [ ['डीज़ल','बीज','खाद','दवाई','मजदूरी','जुताई','सिंचाई','अन्य'], ['धान','गेहूँ','मक्का','मखाना','आलू','सब्जी','अन्य'] ][txnType === 'expense' ? 0 : 1];

  return (
    <div className="space-y-6">
      <KhataDashboard fieldId={activeFieldId} totalKattha={totalKattha} />
      <div className="flex w-full flex-wrap justify-center gap-3">
        {pills.map((p,i)=> (<button key={p} className={pillClasses[i]} onClick={()=>setTxnType(p==='खर्च'?'expense':p==='खरीद'?'purchase':'sale')}>{p}</button>))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select value={activeFieldId} onChange={e=>setActiveFieldId(e.target.value==='all'?'all':e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#42A5F5]">
          <option value="all">सभी खेत</option>
          {Array.isArray(fields) ? fields.map(f=>(<option key={f.id} value={f.id}>{f.name}</option>)) : []}
        </select>
        <button className="rounded-xl bg-purple-600 text-white px-3 py-2 text-sm font-medium shadow-sm hover:bg-purple-500 transition">+ नया खेत जोड़ें</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {categoryChips.map((c)=> c.map((cat)=> (<button key={cat} className="rounded-full p-1 text-xs font-medium hover:text-purple-800 transition" onClick={()=>setItemName(cat)}>{cat}</button>)))}
      </div>
      <div className="flex items-center gap-2 my-4">
        <input type="text" placeholder="₹" value={amount} onChange={e=>setAmount(e.target.value)} className="text-2xl font-bold tabular-nums min-h-[56px] w-64 bg-[#F8FAF8] border border-slate-300 rounded px-3 focus:outline-none focus:border-[#42A5F5]" />
        <select value={unit} onChange={e=>setUnit(e.target.value)} className="border border-slate-300 rounded px-2 py-1 text-xs">
          <option value="">-- unit --</option><option value="घंटा">घंटा</option><option value="बीघा">बीघा</option><option value="किलो">किलो</option><option value="लीटर">लीटर</option><option value="दिन">दिन</option><option value="बोरा">बोरा</option>
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <select value={itemName} onChange={e=>setItemName(e.target.value)} className="border border-slate-300 rounded px-2 py-1 text-xs w-full">
          <option value="">-- item --</option>
          {categoryChips.flat().map((c)=>(<option key={c} value={c}>{c}</option>))}
        </select>
        <input placeholder="पार्टी नाम" value={partyName} onChange={e=>setPartyName(e.target.value)} className="border border-slate-300 rounded px-2 py-1 text-xs w-full" />
        <textarea placeholder="नोट्स" value={notes} onChange={e=>setNotes(e.target.value)} className="border border-slate-300 rounded px-2 py-1 text-xs w-full resize-none" rows={2} />
      </div>
      <div className="flex items-center gap-3 my-2">
        <input type="file" accept="image/*" onChange={e=>setReceiptFile(e.target.files?.[0])} className="hidden" />
        {receiptFile && (<div className="flex-1"><img src={URL.createObjectURL(receiptFile)} alt="preview" className="max-w-full rounded" /><button onClick={()=>setReceiptFile(null)} className="text-xs text-slate-500 hover:text-red-600">बदलें</button></div>)}
      </div>
      <div className="relative flex justify-center">
        <button
          onClick={async () => {
            if (!txnFieldId) return setError('खेत चुनेँ');
            if (!itemName) return setError('आइटम भरें');
            if (txnType !== 'expense' && (!qty || Number(qty) <= 0)) return setError('क्वांटिटी भरें');
            if (!amount || Number(amount) <= 0) return setError('राशि भरें');
            let receiptBlob: string | undefined;
            if (receiptFile) {
              const compressed = await compressImage(receiptFile, 600, 0.6);
              const buf = await compressed.arrayBuffer();
              const bytes = new Uint8Array(buf);
              let bin = '';
              for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
              receiptBlob = btoa(bin);
            }
            const tx = { field_id: txnFieldId, type: txnType, category: itemName, item_name: itemName, qty: txnType==='expense'?0:Number(qty), unit: txnType==='expense'?'':unit, amount:Number(amount), party_name:partyName, txn_date:txnDate, entry_time: new Date().toISOString(), receipt_local_blob:receiptBlob, notes };
            try { await addTransaction(tx); setError('✓ खाते में सेव हो गया'); setTimeout(()=>setError(''),2000); } catch { setError('❌ सेव failed'); }
          }}
          className="w-full min-h-[52px] rounded-2xl bg-[#E8F5E9] text-[#1B5E20] font-bold text-xs tracking-wide shadow-sm hover:bg-[#E3F2FD] transition active:scale-[0.98] disabled:opacity-50"
        >
          ✓ सेव करें
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="mt-6">
        <button className="min-h-[48px] w-full rounded-xl flex items-center justify-center gap-2 px-4 shadow-sm border border-slate-300 text-sm font-medium transition bg-[#F8FAF8] hover:bg-[#E2E8F0]">
          <span>लेनदेन (Ledger)</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 12l2-2m6 8l2-2m6-8l2-2"/></svg>
        </button>
        <KhataList fields={fields} activeFieldId={activeFieldId} onDelete={handleDeleteField} />
      </div>
      <KhataBackup />
    </div>
  );
}
