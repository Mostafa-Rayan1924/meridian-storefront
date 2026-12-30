import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { wishlist as wishlistApi } from '@/lib/api';
import type { Product } from '@/types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface WishlistValue {
  items: Product[];
  ids: string[];
  toggle: (productId: string) => Promise<void>;
  remove: (productId: string) => Promise<void>;
  loading: boolean;
}

const WishlistContext = createContext<WishlistValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { push } = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const list = await wishlistApi.list();
    setItems(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load, user?._id]);

  const ids = useMemo(() => items.map((p) => p._id), [items]);

  const toggle = useCallback<WishlistValue['toggle']>(
    async (productId) => {
      if (ids.includes(productId)) {
        await wishlistApi.remove(productId);
        push('Removed from saved items', 'info');
      } else {
        await wishlistApi.add(productId);
        push('Saved for later');
      }
      await load();
    },
    [ids, load, push],
  );

  const remove = useCallback<WishlistValue['remove']>(
    async (productId) => {
      await wishlistApi.remove(productId);
      await load();
      push('Removed from saved items', 'info');
    },
    [load, push],
  );

  const value = useMemo(() => ({ items, ids, toggle, remove, loading }), [items, ids, toggle, remove, loading]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
};
