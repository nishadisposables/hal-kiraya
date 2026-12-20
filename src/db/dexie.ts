// Dexie.js local DB helpers
import Dexie from 'dexie';

export interface Field {
  id: string;
  name: string;
  area_kattha: number;
  crop?: string;
  season?: string;
}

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
  txn_date: string;
  entry_time: string;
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

class KhataDB extends Dexie {
  fields!: Dexie.Table<Field, string>;
  transactions!: Dexie.Table<Transaction, string>;
  inventory!: Dexie.Table<InventoryItem, string>;

  constructor() {
    super('khata');
    this.version(1).stores({
      fields: '++id, name, area_kattha, crop, season',
      transactions: '++id, field_id, type, category, item_name, qty, unit, amount, party_name, txn_date, entry_time, receipt_local_blob, notes, synced',
      inventory: '++id, item_name, unit, qty_in_hand, last_updated',
    });
  }
}

export const database = new KhataDB();

export async function addField(name: string, area_kattha: number, crop?: string, season?: string): Promise<void> {
  const id = `field-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  await database.fields.put({ id, name, area_kattha, crop, season });
}

export async function getFields(): Promise<Field[]> {
  return database.fields.orderBy('name').toArray();
}

export async function deleteField(fieldId: string): Promise<void> {
  await database.transactions.where('field_id').equals(fieldId).toArray().then(txns =>
    database.transactions.bulkDelete(txns.map(t => t.id)));
  await recalcInventory();
}

export async function addTransaction(tx: Omit<Transaction, 'id' | 'entry_time'>): Promise<Transaction> {
  const id = `txn-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const entryTime = new Date().toISOString();
  const record: Transaction = {
    id,
    field_id: tx.field_id,
    type: tx.type,
    category: tx.category,
    item_name: tx.item_name,
    qty: tx.qty,
    unit: tx.unit,
    amount: tx.amount,
    party_name: tx.party_name,
    txn_date: tx.txn_date,
    entry_time: entryTime,
    receipt_local_blob: tx.receipt_local_blob,
    notes: tx.notes,
    synced: false,
  };
  await database.transactions.add(record);
  await updateInventoryFromTransaction(record);
  return record;
}

export async function updateInventoryFromTransaction(tx: Transaction): Promise<void> {
  if (tx.type === 'purchase') {
    const existing = await database.inventory.where('item_name').equals(tx.item_name).first();
    const newQty = (existing?.qty_in_hand ?? 0) + tx.qty;
    await database.inventory.put({
      id: existing?.id ?? `inv-${tx.item_name}-${Date.now()}`,
      item_name: tx.item_name,
      unit: tx.unit,
      qty_in_hand: newQty,
      last_updated: new Date().toISOString(),
    });
  } else if (tx.type === 'sale') {
    const existing = await database.inventory.where('item_name').equals(tx.item_name).first();
    const newQty = Math.max(0, (existing?.qty_in_hand ?? 0) - tx.qty);
    if (existing) {
      await database.inventory.put({
        id: existing.id,
        item_name: tx.item_name,
        unit: existing.unit,
        qty_in_hand: newQty,
        last_updated: new Date().toISOString(),
      });
    } else {
      await database.inventory.add({
        id: `inv-${tx.item_name}-${Date.now()}`,
        item_name: tx.item_name,
        unit: tx.unit,
        qty_in_hand: newQty,
        last_updated: new Date().toISOString(),
      });
    }
  }
}

export async function deleteTransaction(txId: string): Promise<void> {
  await database.transactions.delete(txId);
  await recalcInventory();
}

export async function recalcInventory(): Promise<void> {
  const allTxns = await database.transactions.toArray();
  const map = new Map<string, number>();
  for (const t of allTxns) {
    if (t.type === 'purchase') {
      map.set(t.item_name, (map.get(t.item_name) ?? 0) + t.qty);
    } else if (t.type === 'sale') {
      map.set(t.item_name, Math.max(0, (map.get(t.item_name) ?? 0) - t.qty));
    }
  }
  await database.inventory.clear();
  for (const [itemName, qty] of map.entries()) {
    await database.inventory.add({
      id: `inv-${itemName}-${Date.now()}`,
      item_name: itemName,
      unit: '????',
      qty_in_hand: qty,
      last_updated: new Date().toISOString(),
    });
  }
}

export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(pin);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}
