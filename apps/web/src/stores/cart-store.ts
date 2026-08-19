import { create } from 'zustand';
import { PaymentMethod } from '@retail-pos/types';
import { calculateItemTotal } from '@retail-pos/utils';

export interface CartItem {
  productId: string;
  productName: string;
  barcode?: string;
  quantity: number;
  unitPrice: number;
  gstRate: number;
  discount: number;
  total: number;
}

interface CartState {
  items: CartItem[];
  customerId?: string;
  customerName?: string;
  discount: number;
  paymentMethod: PaymentMethod;
  addItem: (item: Omit<CartItem, 'total' | 'discount'> & { discount?: number }) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  setCustomer: (id?: string, name?: string) => void;
  setDiscount: (discount: number) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  clear: () => void;
  getTotals: () => { subtotal: number; taxAmount: number; grandTotal: number };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  discount: 0,
  paymentMethod: PaymentMethod.CASH,

  addItem: (item) => {
    const { total } = calculateItemTotal(
      item.quantity,
      item.unitPrice,
      item.discount ?? 0,
      item.gstRate,
    );

    set((state) => {
      const existing = state.items.find((i) => i.productId === item.productId);
      if (existing) {
        const newQty = existing.quantity + item.quantity;
        const calc = calculateItemTotal(newQty, item.unitPrice, existing.discount, item.gstRate);
        return {
          items: state.items.map((i) =>
            i.productId === item.productId
              ? { ...i, quantity: newQty, total: calc.total }
              : i,
          ),
        };
      }
      return {
        items: [...state.items, { ...item, discount: item.discount ?? 0, total }],
      };
    });
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set((state) => ({
      items: state.items.map((item) => {
        if (item.productId !== productId) return item;
        const calc = calculateItemTotal(quantity, item.unitPrice, item.discount, item.gstRate);
        return { ...item, quantity, total: calc.total };
      }),
    }));
  },

  removeItem: (productId) =>
    set((state) => ({
      items: state.items.filter((i) => i.productId !== productId),
    })),

  setCustomer: (customerId, customerName) => set({ customerId, customerName }),
  setDiscount: (discount) => set({ discount }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),

  clear: () =>
    set({
      items: [],
      customerId: undefined,
      customerName: undefined,
      discount: 0,
      paymentMethod: PaymentMethod.CASH,
    }),

  getTotals: () => {
    const { items, discount } = get();
    const subtotal = items.reduce((sum, item) => {
      const taxable = item.total / (1 + item.gstRate / 100);
      return sum + taxable;
    }, 0);
    const taxAmount = items.reduce((sum, item) => {
      const taxable = item.total / (1 + item.gstRate / 100);
      return sum + (item.total - taxable);
    }, 0);
    const grandTotal = items.reduce((sum, item) => sum + item.total, 0) - discount;
    return { subtotal, taxAmount, grandTotal: Math.max(0, grandTotal) };
  },
}));
