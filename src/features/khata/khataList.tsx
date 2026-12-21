import React, { useState, useEffect } from 'react';
import { database } from '../../db/dexie';

interface Props {
  fields: Array<{ id: string; name: string; area_kattha: number }>;
  activeFieldId: string;
  onDelete: (id: string) => void;
}

export default function KhataList({ fields, activeFieldId, onDelete }: Props) {
  const [txns, setTxns] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const allArr = await database.transactions.toArray();
      const all = Array.isArray(allArr) ? allArr : [];
      const filtered = activeFieldId === 'all' ? all : all.filter(t => t.field_id === activeFieldId);
      setTxns(filtered.sort((a, b) => new Date(b.txn_date).getTime() - new Date(a.txn_date).getTime()));
      setInventory(await database.inventory.toArray());
    };
    load();
  }, [activeFieldId]);

  async function handleDelete(id: string) {
    if (!confirm('लेनदेन डिलीट करना चाहते हैं?')) return;
    await database.transactions.delete(id);
    // recalc inventory handled in dexie deleteTransaction; refresh manually
    setTxns(txns.filter(t => t.id !== id));
    setInventory(await database.inventory.toArray());
  }

  const typeConfig = {
    expense: { icon: '💸', color: '#EF5350' },
    purchase: { icon: '🛒', color: '#42A5F5' },
    sale: { icon: '✅', color: '#66BB6A' },
  };

  return (
    <div className="mt-6 space-y-4">
      <h3 className="text-lg font-bold text-[#1E293B] mb-4">लेनदेन (Ledger)</h3>
      {txns.length === 0 ? (
        <div className="text-center py-8 text-slate-400 text-sm">अभी तक कोई लेनदेन नहीं है</div>
      ) : (
        <div className="space-y-2">
          {txns.map(txn => {
            const cfg = typeConfig[txn.type];
            const dirSign = txn.type === 'sale' ? '+' : txn.type === 'expense' ? '–' : '–';
            return (
              <div key={txn.id} className="flex items-center gap-3 p-3 rounded-xl shadow-sm border border-[#E2E8F0] bg-white">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold shadow-md" style={{ backgroundColor: '#E8F5E9', color: '#1B5E20' }}>{cfg.icon}</div>
                <div className="flex-1">
                  <div className="font-medium text-slate-700">{txn.item_name || txn.category}</div>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <span>{txn.txn_date}</span>
                    {txn.qty && txn.unit && <span> • {txn.qty} {txn.unit}</span>}
                  </div>
                  {txn.party_name && <div className="text-[10px] text-slate-400 mt-1">{txn.party_name}</div>}
                </div>
                <div className="text-right">
                  <div className={`font-mono text-sm font-bold ${cfg.color}`}>{dirSign} ₹{txn.amount}</div>
                </div>
                <button onClick={() => handleDelete(txn.id)} className="px-2 py-1 rounded-full text-xs bg-[#FFEBEE] text-[#B71C1C] hover:bg-red-100 transition">×</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}