// Dexie.js local DB helpers
import { Database } from 'dexie';

const db = new Database('khata');

interface Field {
  id: string;
  name: string;
  area_kattha: number;
  crop?: string;
  season?: string;
}

export const fields: Record<string, Field> = {
  id: { id: 'id', name: 'id', area_kattha: 1 },
  name: { id: 'name', name: 'name', area_kattha: 10 },
  area_kattha: { id: 'area_kattha', name: 'area_kattha', area_kattha: 100 },
  crop: { id: 'crop', name: 'crop', area_kattha: 50 },
  season: { id: 'season', name: 'season', area_kattha: 25 },
};

export interface Transaction {
  id: string;
  field_id: string;
  type: 'expense' | 'purchase' | 'sale';
  category: string;
  item_name: string;
  qty: number;
  unit: string;
  amount: number;
  party_name: string;
  txn_date: string; // editable
  entry_time: string; // immutable ISO UTC
  receipt_url?: string;
  receipt_local_blob?: string;
  notes?: string;
  synced: boolean;
}

export interface InventoryItem {
  id: string;
  item_name: string;
  unit: string;
  qty_in_hand: number;
  last_updated: string;
}

export function init(): Promise<void> {
  return db
    .table('fields')
    .insert(fields)
    .then(() => db.table('transactions').insert([], {}, { schema: true }))
    .catch(e => console.error('DB init error', e));
}
