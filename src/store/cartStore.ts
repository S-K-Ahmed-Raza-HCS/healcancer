import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  discount: number;
  stock: boolean;
  pack: string;
  quantity: number;
  image: string;
}

interface CartStore {
  items: CartItem[];
  totalItems: number;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      totalItems: 0,
      addItem: (item) => set((state) => {
        const existingItem = state.items.find(i => i.id === item.id);
        const newItems = existingItem
          ? state.items.map(i => i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i)
          : [...state.items, item];
        
        return {
          items: newItems,
          totalItems: newItems.reduce((acc, curr) => acc + curr.quantity, 0)
        };
      }),
      removeItem: (id) => set((state) => {
        const newItems = state.items.filter(i => i.id !== id);
        return {
          items: newItems,
          totalItems: newItems.reduce((acc, curr) => acc + curr.quantity, 0)
        };
      }),
      updateQuantity: (id, quantity) => set((state) => {
        const newItems = state.items.map(i => i.id === id ? { ...i, quantity } : i);
        return {
          items: newItems,
          totalItems: newItems.reduce((acc, curr) => acc + curr.quantity, 0)
        };
      }),
      clearCart: () => set({ items: [], totalItems: 0 }),
    }),
    {
      name: 'heal-cancer-cart',
    }
  )
);
