import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Storefront } from './components/Storefront';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrdersView } from './components/OrdersView';
import { SettingsView } from './components/SettingsView';
import { ProfileView } from './components/ProfileView';
import { AuthModal } from './components/AuthModal';
import { UserProfile, UserSettings, Product, CartItem, Order } from './types';
import { CheckCircle2, ShoppingBag, ArrowRight } from 'lucide-react';

const DEFAULT_SETTINGS: UserSettings = {
  userId: 'default_user',
  theme: 'dark',
  currency: 'USD',
  emailNotifications: true,
  orderAlerts: true,
  compactView: false,
  defaultCategory: 'All',
  savedAddress: {
    street: '124 Market Street, Suite 400',
    city: 'San Francisco',
    state: 'CA',
    zip: '94105',
  },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'storefront' | 'orders' | 'settings' | 'profile'>('storefront');

  // User Auth State
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('northline_user_v1');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // User Settings State
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem('northline_settings_v1');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  });

  // Products Catalog State
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('northline_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // UI Overlays
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isMongoConnected, setIsMongoConnected] = useState(true);

  // Apply Theme to Document HTML element
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('northline_settings_v1', JSON.stringify(settings));
    } catch (e) {
      // Ignore
    }
  }, [settings.theme, settings]);

  // Save Cart to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('northline_cart_v1', JSON.stringify(cart));
    } catch (e) {
      // Ignore
    }
  }, [cart]);

  // Save User Session
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('northline_user_v1', JSON.stringify(user));
      } else {
        localStorage.removeItem('northline_user_v1');
      }
    } catch (e) {
      // Ignore
    }
  }, [user]);

  // Fetch Mongo Status & Settings on Mount
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/status');
        if (res.ok) {
          const data = await res.json();
          setIsMongoConnected(data.mongoConnected !== false);
        }
      } catch (e) {
        setIsMongoConnected(false);
      }
    };

    const fetchUserSettings = async () => {
      try {
        const headers: Record<string, string> = {};
        if (user?.token) {
          headers['Authorization'] = `Bearer ${user.token}`;
        }
        const url = user?.id ? `/api/settings?userId=${user.id}` : '/api/settings';
        const res = await fetch(url, { headers });
        if (res.ok) {
          const loaded = await res.json();
          if (loaded) {
            setSettings((prev) => ({ ...prev, ...loaded }));
          }
        }
      } catch (e) {
        // Fallback to local
      }
    };

    checkStatus();
    fetchUserSettings();
  }, [user?.id]);

  // Fetch Products
  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error('Failed to fetch products');
      let data = await res.json();

      if (!data || data.length === 0) {
        const seedRes = await fetch('/api/products/seed', { method: 'POST' });
        if (seedRes.ok) {
          const seedData = await seedRes.json();
          data = seedData.products || [];
        }
      }
      setProducts(data || []);
    } catch (err) {
      console.warn('Products load error:', err);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Cart operations
  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex((item) => item.product.id === product.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        const newQty = Math.min(product.stock, updated[existingIdx].quantity + quantity);
        updated[existingIdx] = { ...updated[existingIdx], quantity: newQty };
        return updated;
      }
      return [...prev, { product, quantity: Math.min(product.stock, quantity) }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: Math.min(item.product.stock, newQty) } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleToggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleOrderCompleted = (order: Order) => {
    setCart([]);
    setCheckoutOpen(false);
    setCompletedOrder(order);
    fetchProducts(); // Refresh stock
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-main)] flex flex-col font-sans transition-colors duration-200">
      {/* Top Sticky Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onOpenCart={() => setCartOpen(true)}
        user={user}
        settings={settings}
        onToggleTheme={handleToggleTheme}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={() => setUser(null)}
        isMongoConnected={isMongoConnected}
      />

      {/* Main Screen Content View */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {activeTab === 'storefront' && (
          <Storefront
            products={products}
            loading={loadingProducts}
            currency={settings.currency}
            onAddToCart={handleAddToCart}
            onQuickView={(p) => setQuickViewProduct(p)}
            onSeedProducts={fetchProducts}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersView
            user={user}
            currency={settings.currency}
            onGoToStorefront={() => setActiveTab('storefront')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            user={user}
            onUpdateSettings={(newSettings) => setSettings(newSettings)}
            isMongoConnected={isMongoConnected}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            user={user}
            onOpenAuth={() => setAuthOpen(true)}
            onLogout={() => setUser(null)}
            onGoToOrders={() => setActiveTab('orders')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 dark:text-slate-200">Northline Goods</span>
            <span>— Fullstack E-Commerce Store with MongoDB Storage</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setActiveTab('storefront')} className="hover:underline">Catalog</button>
            <button onClick={() => setActiveTab('orders')} className="hover:underline">Orders</button>
            <button onClick={() => setActiveTab('settings')} className="hover:underline">MongoDB Settings</button>
          </div>
        </div>
      </footer>

      {/* Slide-over Shopping Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        currency={settings.currency}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* Quick View Product Modal */}
      <ProductModal
        product={quickViewProduct}
        currency={settings.currency}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        currency={settings.currency}
        user={user}
        settings={settings}
        onOrderCompleted={handleOrderCompleted}
      />

      {/* User Authentication Modal */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
      />

      {/* Order Completed Success Modal */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">Order Placed Successfully!</h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Your order recorded in MongoDB database with reference ID:
              <br />
              <strong className="font-mono text-amber-500 font-bold">
                #{ (completedOrder._id || completedOrder.id || '').slice(-8).toUpperCase() }
              </strong>
            </p>

            <div className="pt-2 space-y-2">
              <button
                onClick={() => {
                  setCompletedOrder(null);
                  setActiveTab('orders');
                }}
                className="w-full py-3 px-4 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-amber-400 shadow-md"
              >
                <span>View My Orders</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCompletedOrder(null)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
