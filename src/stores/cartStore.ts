import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Product } from "@/lib/products";

export interface CartItem {
  product: Product;
  // For rentals the quantity is the number of days.
  quantity: number;
  // The day a rental is needed (YYYY-MM-DD); null for items to buy.
  rentalDate: string | null;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

// The bag lives on the customer's device; the order itself is sent over WhatsApp.
export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const existing = get().items.find((i) => i.product.id === item.product.id);
        if (!existing) {
          set({ items: [...get().items, item] });
          return;
        }
        set({
          items: get().items.map((i) =>
            i.product.id === item.product.id
              ? {
                  product: item.product,
                  quantity: i.quantity + item.quantity,
                  rentalDate: item.rentalDate ?? i.rentalDate,
                }
              : i,
          ),
        });
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set({
          items: get().items.map((i) => (i.product.id === productId ? { ...i, quantity } : i)),
        });
      },

      removeItem: (productId) =>
        set({ items: get().items.filter((i) => i.product.id !== productId) }),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "libas-bag",
      storage: createJSONStorage(() => localStorage),
      // Loaded after mount by useCartSync so the first render matches server HTML.
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
