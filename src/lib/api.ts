/**
 * A browser-only stand-in for the E-Shop REST API.
 *
 * Every function below maps to one endpoint in the Postman collection
 * (`POST /api/auth/login`, `GET /api/product`, `PATCH /api/cart/applycoupon`, …)
 * and returns the same payload shape the real server returns. Data lives in
 * localStorage, so the demo survives a refresh without a backend.
 */
import type {
  Address, Brand, Cart, Order, Product, ProductListResult, ProductQuery,
  Review, Role, SiteHero, User,
} from '@/types';
import { getDB, resetDB, save } from './db';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const wait = (ms = 180) => new Promise((r) => setTimeout(r, ms + Math.random() * 120));
const uid = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
const now = () => new Date().toISOString();

const publicUser = (u: User & { password?: string }): User => {
  const { password: _password, ...rest } = u;
  return rest as User;
};

const ownerKey = () => getDB().session?.userId ?? 'guest';

function requireUser(): User & { password: string } {
  const db = getDB();
  const user = db.users.find((u) => u._id === db.session?.userId);
  if (!user) throw new ApiError(401, 'You need to sign in first.');
  return user;
}

function cartFor(key: string): Cart {
  const db = getDB();
  let cart = db.carts.find((c) => c._id === `cart_${key}`);
  if (!cart) {
    cart = { _id: `cart_${key}`, cartItems: [], coupon: null };
    db.carts.push(cart);
    save();
  }
  return cart;
}

const productById = (id: string) => getDB().products.find((p) => p._id === id || p.slug === id);

/* ------------------------------------------------------------------ auth */

export const auth = {
  async login(email: string, password: string) {
    await wait();
    const user = getDB().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) throw new ApiError(401, 'Incorrect email or password.');
    if (!user.active) throw new ApiError(403, 'This account has been deactivated.');
    const db = getDB();
    db.session = { token: `demo.${user._id}.${Math.random().toString(36).slice(2)}`, userId: user._id };
    // Fold anything added as a guest into the account's cart.
    const guest = db.carts.find((c) => c._id === 'cart_guest');
    const mine = cartFor(user._id);
    if (guest && guest.cartItems.length) {
      for (const item of guest.cartItems) {
        const existing = mine.cartItems.find((i) => i.product === item.product && i.color === item.color);
        if (existing) existing.quantity += item.quantity;
        else mine.cartItems.push({ ...item, _id: uid('item') });
      }
      guest.cartItems = [];
      guest.coupon = null;
    }
    save();
    return { user: publicUser(user), token: db.session.token };
  },

  async signup(body: { name: string; email: string; phone: string; password: string; passwordConfirm: string }) {
    await wait();
    const db = getDB();
    if (!body.name.trim()) throw new ApiError(422, 'Name is required.');
    if (!/^\S+@\S+\.\S+$/.test(body.email)) throw new ApiError(422, 'Enter a valid email address.');
    if (body.password.length < 8) throw new ApiError(422, 'Use at least 8 characters for the password.');
    if (body.password !== body.passwordConfirm) throw new ApiError(422, 'The two passwords do not match.');
    if (db.users.some((u) => u.email.toLowerCase() === body.email.toLowerCase()))
      throw new ApiError(409, 'An account with this email already exists.');
    const user: User & { password: string } = {
      _id: uid('usr'),
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone.trim(),
      role: 'user',
      active: true,
      createdAt: now(),
      password: body.password,
    };
    db.users.push(user);
    db.session = { token: `demo.${user._id}.${Math.random().toString(36).slice(2)}`, userId: user._id };
    save();
    return { user: publicUser(user), token: db.session.token };
  },

  async forgetPassword(email: string) {
    await wait();
    const user = getDB().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) throw new ApiError(404, 'There is no account with that email.');
    // The real API prints the code to the server log when SMTP is not set up.
    return { status: 'Success', message: 'Reset code sent.', demoCode: '123456' };
  },

  async verifyResetCode(code: string) {
    await wait();
    if (code.trim() !== '123456') throw new ApiError(400, 'That code is not valid.');
    return { status: 'Success' };
  },

  async resetPassword(email: string, newPassword: string) {
    await wait();
    const db = getDB();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) throw new ApiError(404, 'There is no account with that email.');
    if (newPassword.length < 8) throw new ApiError(422, 'Use at least 8 characters for the password.');
    user.password = newPassword;
    save();
    return { user: publicUser(user) };
  },

  async logout() {
    await wait(80);
    getDB().session = null;
    save();
  },

  current(): User | null {
    const db = getDB();
    const user = db.users.find((u) => u._id === db.session?.userId);
    return user ? publicUser(user) : null;
  },
};

/* -------------------------------------------------------------- products */

function sortProducts(list: Product[], sort: ProductQuery['sort']) {
  const sorted = [...list];
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => (a.priceAfterDiscount ?? a.price) - (b.priceAfterDiscount ?? b.price));
    case 'price-desc':
      return sorted.sort((a, b) => (b.priceAfterDiscount ?? b.price) - (a.priceAfterDiscount ?? a.price));
    case 'rating':
      return sorted.sort((a, b) => b.ratingsAverage - a.ratingsAverage);
    case 'popular':
      return sorted.sort((a, b) => b.sold - a.sold);
    default:
      return sorted.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }
}

export const products = {
  async list(query: ProductQuery = {}): Promise<ProductListResult> {
    await wait(160);
    const db = getDB();
    const { keyword, category, subcategory, brand = [], priceGte, priceLte, minRating, inStock, onOffer, sort = 'newest', page = 1, limit = 9 } = query;

    const categoryId = category ? db.categories.find((c) => c.slug === category)?._id : undefined;
    const sub = subcategory ? db.subcategories.find((s) => s.slug === subcategory) : undefined;
    const subId = sub?._id;
    const brandIds = brand.map((slug) => db.brands.find((b) => b.slug === slug)?._id).filter(Boolean) as string[];

    const matches = (p: Product, ignore?: 'category' | 'brand') => {
      if (keyword) {
        const k = keyword.toLowerCase();
        const brandName = db.brands.find((b) => b._id === p.brand)?.name ?? '';
        if (!`${p.title} ${p.description} ${brandName}`.toLowerCase().includes(k)) return false;
      }
      if (categoryId && ignore !== 'category' && p.category !== categoryId) return false;
      if (subId && p.subcategory !== subId) return false;
      if (brandIds.length && ignore !== 'brand' && !brandIds.includes(p.brand)) return false;
      if (priceGte != null && (p.priceAfterDiscount ?? p.price) < priceGte) return false;
      if (priceLte != null && (p.priceAfterDiscount ?? p.price) > priceLte) return false;
      if (minRating != null && p.ratingsAverage < minRating) return false;
      if (inStock && p.quantity <= 0) return false;
      if (onOffer && !p.priceAfterDiscount) return false;
      return true;
    };

    const filtered = db.products.filter((p) => matches(p));
    const sorted = sortProducts(filtered, sort);
    const total = sorted.length;
    const pages = Math.max(1, Math.ceil(total / limit));
    const current = Math.min(Math.max(1, page), pages);
    const data = sorted.slice((current - 1) * limit, current * limit);

    const countBy = (ignore: 'category' | 'brand', keyOf: (p: Product) => string) => {
      const counts = new Map<string, number>();
      for (const p of db.products.filter((x) => matches(x, ignore))) {
        const key = keyOf(p);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      return counts;
    };

    const catCounts = countBy('category', (p) => p.category);
    const brandCounts = countBy('brand', (p) => p.brand);
    const prices = db.products.map((p) => p.priceAfterDiscount ?? p.price);

    return {
      data,
      pagination: { page: current, limit, total, pages },
      appliedFilters: { keyword, category, subcategory, brand, priceGte, priceLte, minRating, inStock, onOffer, sort },
      facets: {
        categories: db.categories.map((c) => ({ value: c.slug, label: c.name, count: catCounts.get(c._id) ?? 0 })),
        brands: db.brands
          .map((b) => ({ value: b.slug, label: b.name, count: brandCounts.get(b._id) ?? 0 }))
          .sort((a, b) => b.count - a.count),
        price: { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) },
      },
    };
  },

  async getOne(idOrSlug: string) {
    await wait(140);
    const db = getDB();
    const product = productById(idOrSlug);
    if (!product) throw new ApiError(404, 'Product not found.');
    const category = db.categories.find((c) => c._id === product.category)!;
    const subcategory = db.subcategories.find((s) => s._id === product.subcategory)!;
    const brand = db.brands.find((b) => b._id === product.brand)!;
    const related = db.products
      .filter((p) => p._id !== product._id && (p.category === product.category || p.brand === product.brand))
      .slice(0, 4);
    return { ...product, category, subcategory, brand, related };
  },

  async featured(limit = 8) {
    await wait(120);
    return [...getDB().products]
      .sort((a, b) => b.sold - a.sold)
      .slice(0, limit);
  },

  async onOffer(limit = 4) {
    await wait(120);
    return getDB().products.filter((p) => p.priceAfterDiscount).slice(0, limit);
  },
};

/* ------------------------------------------------- categories & brands */

export const categories = {
  async list() {
    await wait(100);
    const db = getDB();
    return db.categories
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((c) => ({
        ...c,
        count: db.products.filter((p) => p.category === c._id).length,
        subcategories: db.subcategories.filter((s) => s.category === c._id),
      }));
  },
  async getOne(slug: string) {
    await wait(100);
    const db = getDB();
    const category = db.categories.find((c) => c.slug === slug);
    if (!category) throw new ApiError(404, 'Category not found.');
    const subs = db.subcategories.filter((s) => s.category === category._id);
    return {
      ...category,
      subcategories: subs.map((s) => ({
        ...s,
        count: db.products.filter((p) => p.subcategory === s._id).length,
      })),
    };
  },
};

export const subcategories = {
  async list(categorySlug?: string) {
    await wait(100);
    const db = getDB();
    const cat = categorySlug ? db.categories.find((c) => c.slug === categorySlug) : undefined;
    return db.subcategories
      .filter((s) => (cat ? s.category === cat._id : true))
      .map((s) => ({ ...s, count: db.products.filter((p) => p.subcategory === s._id).length }));
  },
};

export const brands = {
  async list(): Promise<(Brand & { count: number })[]> {
    await wait(100);
    const db = getDB();
    return db.brands.map((b) => ({ ...b, count: db.products.filter((p) => p.brand === b._id).length }));
  },
  async getOne(slug: string) {
    await wait(100);
    const db = getDB();
    const brand = db.brands.find((b) => b.slug === slug);
    if (!brand) throw new ApiError(404, 'Brand not found.');
    return { ...brand, products: db.products.filter((p) => p.brand === brand._id) };
  },
};

/* --------------------------------------------------------------- reviews */

export const reviews = {
  async list(productId: string) {
    await wait(120);
    const db = getDB();
    const product = productById(productId);
    if (!product) throw new ApiError(404, 'Product not found.');
    return db.reviews
      .filter((r) => r.product === product._id)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  },

  async create(productId: string, body: { title: string; ratings: number }) {
    await wait();
    const user = requireUser();
    const db = getDB();
    const product = productById(productId);
    if (!product) throw new ApiError(404, 'Product not found.');
    if (!body.title.trim()) throw new ApiError(422, 'Give the review a title.');
    if (body.ratings < 1 || body.ratings > 5) throw new ApiError(422, 'Pick a rating from 1 to 5.');
    if (db.reviews.some((r) => r.product === product._id && r.user._id === user._id))
      throw new ApiError(409, 'You already reviewed this product. Edit your review instead.');
    const review: Review = {
      _id: uid('rev'),
      title: body.title.trim(),
      ratings: body.ratings,
      product: product._id,
      user: { _id: user._id, name: user.name },
      createdAt: now(),
    };
    db.reviews.unshift(review);
    recomputeRating(product._id);
    save();
    return review;
  },

  async update(reviewId: string, body: { title?: string; ratings?: number }) {
    await wait();
    const user = requireUser();
    const db = getDB();
    const review = db.reviews.find((r) => r._id === reviewId);
    if (!review) throw new ApiError(404, 'Review not found.');
    if (review.user._id !== user._id && user.role === 'user')
      throw new ApiError(403, 'You can only edit your own review.');
    if (body.title != null) review.title = body.title.trim();
    if (body.ratings != null) review.ratings = body.ratings;
    recomputeRating(review.product);
    save();
    return review;
  },

  async remove(reviewId: string) {
    await wait();
    const user = requireUser();
    const db = getDB();
    const review = db.reviews.find((r) => r._id === reviewId);
    if (!review) throw new ApiError(404, 'Review not found.');
    if (review.user._id !== user._id && user.role === 'user')
      throw new ApiError(403, 'You can only delete your own review.');
    db.reviews = db.reviews.filter((r) => r._id !== reviewId);
    recomputeRating(review.product);
    save();
    return { deleted: true };
  },
};

function recomputeRating(productId: string) {
  const db = getDB();
  const product = db.products.find((p) => p._id === productId);
  if (!product) return;
  const list = db.reviews.filter((r) => r.product === productId);
  if (!list.length) return;
  product.ratingsAverage = Math.round((list.reduce((s, r) => s + r.ratings, 0) / list.length) * 10) / 10;
  product.ratingsQuantity = list.length;
}

/* ---------------------------------------------------------------- users */

export const users = {
  async me() {
    await wait(80);
    return auth.current();
  },
  async updateMyData(body: { name?: string; email?: string; phone?: string }) {
    await wait();
    const me = requireUser();
    const db = getDB();
    if (body.email && db.users.some((u) => u._id !== me._id && u.email.toLowerCase() === body.email!.toLowerCase()))
      throw new ApiError(409, 'That email is already in use.');
    Object.assign(me, {
      name: body.name?.trim() || me.name,
      email: body.email?.trim().toLowerCase() || me.email,
      phone: body.phone?.trim() || me.phone,
    });
    save();
    return publicUser(me);
  },
  async changeMyPassword(current: string, password: string) {
    await wait();
    const me = requireUser();
    if (me.password !== current) throw new ApiError(401, 'Your current password is not correct.');
    if (password.length < 8) throw new ApiError(422, 'Use at least 8 characters for the new password.');
    me.password = password;
    save();
    return { updated: true };
  },
  async deactivate() {
    await wait();
    const me = requireUser();
    me.active = false;
    getDB().session = null;
    save();
    return { deactivated: true };
  },
  roleOf(user: User | null): Role | null {
    return user?.role ?? null;
  },
};

/* ----------------------------------------------------------------- cart */

export const cart = {
  async get() {
    await wait(90);
    return cartFor(ownerKey());
  },
  async add(productId: string, quantity = 1, color?: string) {
    await wait();
    const product = productById(productId);
    if (!product) throw new ApiError(404, 'Product not found.');
    if (product.quantity <= 0) throw new ApiError(409, 'This product is out of stock.');
    const c = cartFor(ownerKey());
    const line = c.cartItems.find((i) => i.product === product._id && (i.color ?? '') === (color ?? ''));
    if (line) {
      line.quantity = Math.min(line.quantity + quantity, product.quantity);
    } else {
      c.cartItems.push({
        _id: uid('item'),
        product: product._id,
        quantity,
        color,
        price: product.priceAfterDiscount ?? product.price,
      });
    }
    save();
    return c;
  },
  async updateQuantity(itemId: string, quantity: number) {
    await wait(90);
    const c = cartFor(ownerKey());
    const line = c.cartItems.find((i) => i._id === itemId);
    if (!line) throw new ApiError(404, 'That item is no longer in the cart.');
    if (quantity <= 0) c.cartItems = c.cartItems.filter((i) => i._id !== itemId);
    else line.quantity = quantity;
    save();
    return c;
  },
  async remove(itemId: string) {
    await wait(90);
    const c = cartFor(ownerKey());
    c.cartItems = c.cartItems.filter((i) => i._id !== itemId);
    save();
    return c;
  },
  async clear() {
    await wait(90);
    const c = cartFor(ownerKey());
    c.cartItems = [];
    c.coupon = null;
    save();
    return c;
  },
  async applyCoupon(name: string) {
    await wait(200);
    const db = getDB();
    const code = name.trim().toUpperCase();
    const coupon = db.coupons.find((c) => c.name === code);
    if (!coupon) throw new ApiError(404, 'That coupon does not exist.');
    if (+new Date(coupon.expire) < Date.now()) throw new ApiError(400, 'That coupon has expired.');
    const c = cartFor(ownerKey());
    c.coupon = { name: coupon.name, discount: coupon.discount };
    save();
    return c;
  },
  async removeCoupon() {
    await wait(120);
    const c = cartFor(ownerKey());
    c.coupon = null;
    save();
    return c;
  },
};

export const FREE_SHIPPING_OVER = 75;
export const SHIPPING_FEE = 9;

export function shippingFor(amountAfterDiscount: number) {
  return amountAfterDiscount >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
}

export function cartTotals(c: Cart) {
  const subtotal = c.cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const discount = c.coupon ? Math.round(subtotal * (c.coupon.discount / 100) * 100) / 100 : 0;
  const shipping = c.cartItems.length ? shippingFor(subtotal - discount) : 0;
  const total = Math.round((subtotal - discount + shipping) * 100) / 100;
  const count = c.cartItems.reduce((s, i) => s + i.quantity, 0);
  return { subtotal, discount, shipping, total, count };
}

/* ------------------------------------------------------------- wishlist */

export const wishlist = {
  async list() {
    await wait(90);
    const db = getDB();
    const ids = db.wishlists[ownerKey()] ?? [];
    return ids.map((id) => db.products.find((p) => p._id === id)).filter(Boolean) as Product[];
  },
  async add(productId: string) {
    await wait(90);
    const db = getDB();
    const key = ownerKey();
    const ids = db.wishlists[key] ?? [];
    if (!ids.includes(productId)) db.wishlists[key] = [...ids, productId];
    save();
    return { added: true };
  },
  async remove(productId: string) {
    await wait(90);
    const db = getDB();
    const key = ownerKey();
    db.wishlists[key] = (db.wishlists[key] ?? []).filter((id) => id !== productId);
    save();
    return { removed: true };
  },
  async has(productId: string) {
    return (getDB().wishlists[ownerKey()] ?? []).includes(productId);
  },
};

/* ------------------------------------------------------------ addresses */

export const addresses = {
  async list() {
    await wait(90);
    return getDB().addresses;
  },
  async add(body: Omit<Address, '_id'>) {
    await wait();
    if (!body.alias.trim() || !body.details.trim() || !body.city.trim() || !body.phone.trim())
      throw new ApiError(422, 'Fill in the alias, address, city and phone.');
    const address: Address = { ...body, _id: uid('adr') };
    getDB().addresses.push(address);
    save();
    return address;
  },
  async remove(id: string) {
    await wait(90);
    const db = getDB();
    db.addresses = db.addresses.filter((a) => a._id !== id);
    save();
    return { deleted: true };
  },
};

/* -------------------------------------------------------------- coupons */

export const coupons = {
  async list() {
    await wait(90);
    const db = getDB();
    return db.coupons.map((c) => ({ ...c, expired: +new Date(c.expire) < Date.now() }));
  },
};

/* --------------------------------------------------------------- orders */

export const orders = {
  async list() {
    await wait(140);
    const me = requireUser();
    const db = getDB();
    return db.orders
      .filter((o) => o.user === me._id)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  },
  async getOne(id: string) {
    await wait(120);
    const me = requireUser();
    const order = getDB().orders.find((o) => o._id === id);
    if (!order) throw new ApiError(404, 'Order not found.');
    if (order.user !== me._id && me.role === 'user') throw new ApiError(403, 'This order belongs to another account.');
    return order;
  },
  async create(addressId: string) {
    await wait(320);
    const me = requireUser();
    const db = getDB();
    const c = cartFor(me._id);
    if (!c.cartItems.length) throw new ApiError(400, 'Your cart is empty.');
    const address = db.addresses.find((a) => a._id === addressId);
    if (!address) throw new ApiError(422, 'Choose a delivery address.');
    const { subtotal, discount, shipping, total } = cartTotals(c);
    // Order numbers read like the seeded ones (ord_1045, ord_1046, …).
    const highest = db.orders.reduce((max, o) => {
      const n = Number(o._id.replace('ord_', ''));
      return Number.isFinite(n) && n > max ? n : max;
    }, 1000);
    const order: Order = {
      _id: `ord_${highest + 1}`,
      user: me._id,
      cartItems: c.cartItems.map((i) => {
        const product = productById(i.product)!;
        return {
          product: i.product,
          title: product.title,
          imageCover: product.imageCover,
          quantity: i.quantity,
          price: i.price,
          color: i.color,
        };
      }),
      shippingAddress: {
        details: address.details,
        city: address.city,
        postalCode: address.postalCode,
        phone: address.phone,
      },
      paymentMethodType: 'cash',
      isPaid: false,
      paidAt: null,
      isDelivered: false,
      deliveredAt: null,
      subtotal,
      discount,
      shipping,
      totalOrderPrice: total,
      coupon: c.coupon?.name ?? null,
      createdAt: now(),
    };
    db.orders.unshift(order);
    for (const item of c.cartItems) {
      const product = productById(item.product);
      if (product) {
        product.quantity = Math.max(0, product.quantity - item.quantity);
        product.sold += item.quantity;
      }
    }
    c.cartItems = [];
    c.coupon = null;
    save();
    return order;
  },
};

/* ------------------------------------------------------------------ site */

export const site = {
  async hero(): Promise<SiteHero> {
    await wait(80);
    return getDB().site;
  },
};

export const demo = {
  reset() {
    resetDB();
  },
  stats() {
    const db = getDB();
    return {
      products: db.products.length,
      categories: db.categories.length,
      subcategories: db.subcategories.length,
      brands: db.brands.length,
      reviews: db.reviews.length,
      orders: db.orders.length,
      coupons: db.coupons.length,
    };
  },
};
