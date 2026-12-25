import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export interface BasketItem {
  id: string;
  kind: 'treat' | 'cake' | 'custom_cake';
  name: string;
  subtitle: string;
  unitPriceNgn: number;
  quantity: number;
  image?: string;
}

interface CartContextValue {
  items: BasketItem[];
  totalCount: number;
  subtotalNgn: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: Omit<BasketItem, 'quantity'>, qty?: number) => void;
  updateQty: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BasketItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const addItem = (item: Omit<BasketItem, 'quantity'>, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: Math.min(99, i.quantity + qty) } : i,
        );
      }
      return [...prev, { ...item, quantity: Math.max(1, Math.min(99, qty)) }];
    });
    setDrawerOpen(true);
  };

  const updateQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );
  const subtotalNgn = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPriceNgn * i.quantity, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotalNgn,
        drawerOpen,
        setDrawerOpen,
        addItem,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
