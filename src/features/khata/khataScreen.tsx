import React, { useState } from 'react';

export function KhataScreen() {
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [totalSales, setTotalSales] = useState(0);
  const [netProfit, setNetProfit] = useState(0);
  const [costProfitPerKattha, setCostProfitPerKattha] = useState(0);

  return (
    <div style={{ padding: 20, minHeight: '100vh', backgroundColor: '#F8FAF8', color: '#1E293B' }}>
      <h2>खेत खाता</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 20 }}>
        <div style={{ padding: 16, backgroundColor: '#FFEBEE', borderRadius: 8, border: '1px solid #EF5350' }}>
          <div style={{ color: '#B71C1C', fontSize: 14 }}>कुल खर्च</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{totalExpenses}</div>
        </div>
        <div style={{ padding: 16, backgroundColor: '#E8F5E9', borderRadius: 8, border: '1px solid #66BB6A' }}>
          <div style={{ color: '#1B5E20', fontSize: 14 }}>कुल बिक्री</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{totalSales}</div>
        </div>
        <div style={{ padding: 16, backgroundColor: '#F3E5F5', borderRadius: 8, border: '1px solid #AB47BC' }}>
          <div style={{ color: '#4A148C', fontSize: 14 }}>शुद्ध लाभ/हानि</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{netProfit}</div>
        </div>
        <div style={{ padding: 16, backgroundColor: '#FCE4EC', borderRadius: 8, border: '1px solid #EC407A' }}>
          <div style={{ color: '#880E4F', fontSize: 14 }}>लागत प्रति कित्ठा</div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{costProfitPerKattha}</div>
        </div>
      </div>
      <div>फॉर्म जल्द आ रही है</div>
    </div>
  );
}
