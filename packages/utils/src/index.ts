import type { InvoiceItem } from '@retail-pos/types';

export function formatCurrency(amount: number, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function calculateItemTotal(
  quantity: number,
  unitPrice: number,
  discount = 0,
  gstRate = 0,
): { subtotal: number; tax: number; total: number } {
  const lineSubtotal = quantity * unitPrice - discount;
  const tax = (lineSubtotal * gstRate) / 100;
  const total = lineSubtotal + tax;
  return { subtotal: lineSubtotal, tax, total };
}

export function calculateInvoiceTotals(items: InvoiceItem[], discount = 0) {
  const subtotal = items.reduce((sum, item) => sum + item.total - (item.total * item.gstRate) / (100 + item.gstRate), 0);
  const taxAmount = items.reduce((sum, item) => {
    const taxable = item.total / (1 + item.gstRate / 100);
    return sum + (item.total - taxable);
  }, 0);
  const grandTotal = items.reduce((sum, item) => sum + item.total, 0) - discount;
  return { subtotal, taxAmount, grandTotal: Math.max(0, grandTotal) };
}

export function generateInvoiceNumber(prefix: string, sequence: number): string {
  const padded = String(sequence).padStart(6, '0');
  return `${prefix}-${padded}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function debounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  delay: number,
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function isValidBarcode(barcode: string): boolean {
  const cleaned = barcode.trim();
  return /^(?:\d{8}|\d{12}|\d{13}|[A-Za-z0-9\-]+)$/.test(cleaned) && cleaned.length >= 4;
}
