import React, { useEffect, useState } from 'react';
import { database } from '../../db/dexie';

interface Props {
  fieldId: string;
  totalKattha: number;
}

export default function KhataDashboard({ fieldId, totalKattha }: Props) {
  const [expenses, setExpenses] = useState(0);
  const [sales, setSales] = useState(0);
  const [purchases, setPurchases] = useState(0);

  useEffect(() => {
    (async () => {
      const allArr = await database.transactions.toArray();
      const all = Array.isArray(allArr) ? allArr : [];
      const txns = fieldId === 'all' ? all : all.filter(t => t.field_id === fieldId);
      setExpenses(txns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0));
      setSales(txns.filter(t => t.type === 'sale').reduce((s, t) => s + t.amount, 0));
      setPurchases(txns.filter(t => t.type === 'purchase').reduce((s, t) => s + t.amount, 0));
    })();
  }, [fieldId]);

  const totalCost = expenses + purchases;
  const net = sales - totalCost;
  const kattha = totalKattha > 0 ? totalKattha : 1;

  const cards = [
    {
      label: 'कुल खर्च', sub: 'Expenses', value: `₹${totalCost.toLocaleString('en-IN')}`,
      bg: 'bg-[#FFEBEE]', border: 'border-[#EF5350]/40', text: 'text-[#B71C1C]',
    },
    {
      label: 'कुल बिक्री', sub: 'Sales', value: `₹${sales.toLocaleString('en-IN')}`,
      bg: 'bg-[#E8F5E9]', border: 'border-[#66BB6A]/40', text: 'text-[#1B5E20]',
    },
    {
      label: 'शुद्ध लाभ / हानि', sub: 'Net Profit / Loss',
      value: `${net >= 0 ? '+' : '-'}₹${Math.abs(net).toLocaleString('en-IN')}`,
      bg: net >= 0 ? 'bg-[#E8F5E9]' : 'bg-[#FFEBEE]',
      border: net >= 0 ? 'border-[#66BB6A]/40' : 'border-[#EF5350]/40',
      text: net >= 0 ? 'text-[#1B5E20]' : 'text-[#B71C1C]',
    },
    {
      label: 'प्रति कट्ठा खर्च / लाभ', sub: 'Per Kattha',
      value: `₹${Math.round(totalCost / kattha)} / ₹${Math.round(net / kattha)}`,
      bg: 'bg-[#F3E5F5]', border: 'border-[#AB47BC]/40', text: 'text-[#4A148C]',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 mb-5">
      {cards.map(c => (
        <div key={c.label} className={`${c.bg} ${c.border} border rounded-2xl p-4 shadow-sm`}>
          <div className={`${c.text} text-xs font-semibold tracking-tight mb-1`}>{c.label}</div>
          <div className="text-[10px] text-slate-500">{c.sub}</div>
          <div className={`text-lg font-extrabold ${c.text} tracking-tight mt-1`}>{c.value}</div>
        </div>
      ))}
    </div>
  );
}