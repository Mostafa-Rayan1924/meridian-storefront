import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { cart as cartApi, cartTotals } from '@/lib/api';
import type { Cart, CartItem, Product } from '@/types';
import { getDB } from '@/lib/db';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

export interface CartLine {
  item: CartItem;
  product: Product | undefined;
}

interface CartValue {
  cart: Cart;
  lines: CartLine[];
  loading: boolean;
  totals: ReturnType<typeof cartTotals>;
  add: (productId: string, quantity?: number, color?: string) => Promise<void>;
  setQuantity: (itemId: string, quantity: number) => Promise<void>;
  remove: (itemId: string) => Promise<void>;
  clear: () => Promise<void>;
  applyCoupon: (name: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
  refresh: () => Promise<void>;
}

const empty: Cart = { _id: 'cart_guest', cartItems: [], coupon: null };
const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { push } = useToast();
  const [cart, setCart] = useState<Cart>(empty);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const next = await cartApi.get();
    setCart({ ...next });
    setLoading(false);
  }, []);

  useEffect(() => {
    setLoading(true);
    void refresh();
  }, [refresh, user?._id]);

  const add = useCallback<CartValue['add']>(
    async (productId, quantity = 1, color) => {
      const next = await cartApi.add(productId, quantity, color);
      setCart({ ...next });
      push('Added to your bag');
    },
    [push],
  );

  const setQuantity = useCallback<CartValue['setQuantity']>(async (itemId, quantity) => {
    const next = await cartApi.updateQuantity(itemId, quantity);
    setCart({ ...next });
  }, []);

  const remove = useCallback<CartValue['remove']>(
    async (itemId) => {
      const next = await cartApi.remove(itemId);
      setCart({ ...next });
      push('Removed from your bag', 'info');
    },
    [push],
  );

  const clear = useCallback(async () => {
    const next = await cartApi.clear();
    setCart({ ...next });
  }, []);

  const applyCoupon = useCallback<CartValue['applyCoupon']>(
    async (name) => {
      const next = await cartApi.applyCoupon(name);
      setCart({ ...next });
      push(`Coupon ${next.coupon?.name} applied`);
    },
    [push],
  );

  const removeCoupon = useCallback(async () => {
    const next = await cartApi.removeCoupon();
    setCart({ ...next });
    push('Coupon removed', 'info');
  }, [push]);

  const totals = useMemo(() => cartTotals(cart), [cart]);
  const lines = useMemo<CartLine[]>(() => {
    const products = getDB().products;
    return cart.cartItems.map((item) => ({ item, product: products.find((p) => p._id === item.product) }));
  }, [cart]);

  const value = useMemo(
    () => ({ cart, lines, loading, totals, add, setQuantity, remove, clear, applyCoupon, removeCoupon, refresh }),
    [cart, lines, loading, totals, add, setQuantity, remove, clear, applyCoupon, removeCoupon, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
