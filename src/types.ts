// Types mirror the E-Shop API payloads in the Postman collection.
export type ID = string;

export type Role = 'user' | 'manager' | 'admin';

export interface User {
  _id: ID;
  name: string;
  email: string;
  phone: string;
  role: Role;
  active: boolean;
  createdAt: string;
}

export interface Category {
  _id: ID;
  name: string;
  slug: string;
  image: string;
  order: number;
}

export interface Subcategory {
  _id: ID;
  name: string;
  slug: string;
  category: ID;
}

export interface Brand {
  _id: ID;
  name: string;
  slug: string;
  image?: string;
}

export interface Spec {
  label: string;
  value: string;
}

export interface Product {
  _id: ID;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  sold: number;
  price: number;
  priceAfterDiscount?: number;
  colors: string[];
  imageCover: string;
  images: string[];
  category: ID;
  subcategory: ID;
  brand: ID;
  ratingsAverage: number;
  ratingsQuantity: number;
  specs: Spec[];
  createdAt: string;
}

export interface Review {
  _id: ID;
  title: string;
  ratings: number;
  product: ID;
  user: { _id: ID; name: string };
  createdAt: string;
}

export interface CartItem {
  _id: ID;
  product: ID;
  quantity: number;
  color?: string;
  price: number;
}

export interface AppliedCoupon {
  name: string;
  discount: number;
}

export interface Cart {
  _id: ID;
  cartItems: CartItem[];
  coupon: AppliedCoupon | null;
}

export interface Address {
  _id: ID;
  alias: string;
  details: string;
  phone: string;
  city: string;
  postalCode: string;
}

export interface Coupon {
  _id: ID;
  name: string;
  expire: string;
  discount: number;
}

export interface OrderItem {
  product: ID;
  title: string;
  imageCover: string;
  quantity: number;
  price: number;
  color?: string;
}

export interface Order {
  _id: ID;
  user: ID;
  cartItems: OrderItem[];
  shippingAddress: Omit<Address, '_id' | 'alias'>;
  paymentMethodType: 'cash';
  isPaid: boolean;
  paidAt?: string | null;
  isDelivered: boolean;
  deliveredAt?: string | null;
  totalOrderPrice: number;
  subtotal: number;
  discount: number;
  shipping: number;
  coupon?: string | null;
  createdAt: string;
}

export interface SiteHero {
  logo: { wordmark: string; tagline: string };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaLabel: string;
    ctaHref: string;
    image: string;
    badge: string;
  };
  strip: { name: string; slug: string; image: string }[];
}

export type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'popular';

export interface ProductQuery {
  keyword?: string;
  category?: string;
  subcategory?: string;
  brand?: string[];
  priceGte?: number;
  priceLte?: number;
  minRating?: number;
  inStock?: boolean;
  onOffer?: boolean;
  sort?: SortKey;
  page?: number;
  limit?: number;
}

export interface Facet {
  value: string;
  label: string;
  count: number;
}

export interface ProductListResult {
  data: Product[];
  pagination: { page: number; limit: number; total: number; pages: number };
  appliedFilters: Record<string, unknown>;
  facets: { categories: Facet[]; brands: Facet[]; price: { min: number; max: number } };
}
