import type { Address, Brand, Cart, Category, Coupon, Order, Product, Review, SiteHero, Subcategory, User } from '@/types';
import {
  seedAddresses, seedBrands, seedCarts, seedCategories, seedCoupons, seedOrders,
  seedProducts, seedReviews, seedSite, seedSubcategories, seedUsers,
} from '@/data/seed';
import { readJSON, writeJSON } from './storage';

export const DB_KEY = 'meridian.db.v1';

export interface Database {
  users: (User & { password: string })[];
  products: Product[];
  categories: Category[];
  subcategories: Subcategory[];
  brands: Brand[];
  reviews: Review[];
  addresses: Address[];
  coupons: Coupon[];
  carts: Cart[];
  orders: Order[];
  wishlists: Record<string, string[]>;
  site: SiteHero;
  session: { token: string; userId: string } | null;
}

function fresh(): Database {
  return {
    users: seedUsers.map((u) => ({ ...u })),
    products: seedProducts.map((p) => ({ ...p })),
    categories: seedCategories.map((c) => ({ ...c })),
    subcategories: seedSubcategories.map((s) => ({ ...s })),
    brands: seedBrands.map((b) => ({ ...b })),
    reviews: seedReviews.map((r) => ({ ...r })),
    addresses: seedAddresses.map((a) => ({ ...a })),
    coupons: seedCoupons.map((c) => ({ ...c })),
    carts: seedCarts.map((c) => ({ ...c })),
    orders: seedOrders.map((o) => ({ ...o })),
    wishlists: { usr_omar: ['prd_airpods_max', 'prd_table'] },
    site: seedSite,
    session: null,
  };
}

let db: Database = readJSON<Database>(DB_KEY, fresh());

// Keep seeds in sync when the stored copy predates a data change.
if (!db.products || db.products.length === 0) db = fresh();

export const getDB = () => db;

export function save() {
  writeJSON(DB_KEY, db);
}

export function resetDB() {
  db = fresh();
  save();
}
