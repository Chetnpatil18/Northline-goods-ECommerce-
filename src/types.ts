export type ThemeMode = 'dark' | 'light';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role?: string;
  token?: string;
}

export interface UserSettings {
  userId: string;
  theme: ThemeMode;
  currency: CurrencyCode;
  emailNotifications: boolean;
  orderAlerts: boolean;
  compactView: boolean;
  defaultCategory: string;
  savedAddress: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  updatedAt?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  description: string;
  image: string;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface ShippingAddress {
  name: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface Order {
  _id?: string;
  id?: string;
  customer: ShippingAddress;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  userId?: string;
  createdAt: string;
}
