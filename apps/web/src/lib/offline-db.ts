import Dexie, { type EntityTable } from 'dexie';
import type { Customer, Invoice, Product, SyncStatus } from '@retail-pos/types';

export interface OfflineInvoice extends Invoice {
  localId?: string;
}

export interface SyncQueueItem {
  id?: number;
  entity: 'invoice' | 'customer' | 'product';
  action: 'create' | 'update';
  payload: unknown;
  createdAt: string;
  status: SyncStatus;
}

class RetailPOSDatabase extends Dexie {
  products!: EntityTable<Product, 'id'>;
  customers!: EntityTable<Customer, 'id'>;
  invoices!: EntityTable<OfflineInvoice, 'id'>;
  syncQueue!: EntityTable<SyncQueueItem, 'id'>;

  constructor() {
    super('RetailPOS');
    this.version(1).stores({
      products: 'id, tenantId, barcode, sku, name, *categoryId',
      customers: 'id, tenantId, phone, name',
      invoices: 'id, tenantId, invoiceNumber, syncStatus, createdAt',
      syncQueue: '++id, entity, status, createdAt',
    });
  }
}

export const db = new RetailPOSDatabase();

export async function cacheProducts(products: Product[]) {
  await db.products.bulkPut(products);
}

export async function getProductByBarcode(tenantId: string, barcode: string) {
  return db.products.where({ tenantId, barcode }).first();
}

export async function saveOfflineInvoice(invoice: OfflineInvoice) {
  await db.invoices.put(invoice);
  await db.syncQueue.add({
    entity: 'invoice',
    action: 'create',
    payload: invoice,
    createdAt: new Date().toISOString(),
    status: 'PENDING' as SyncStatus,
  });
}

export async function getPendingSyncItems() {
  return db.syncQueue.where('status').equals('PENDING').toArray();
}
