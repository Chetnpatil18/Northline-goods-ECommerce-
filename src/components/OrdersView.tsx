import React, { useState, useEffect } from 'react';
import { Package, Truck, CheckCircle2, Clock, RefreshCw, ShoppingBag, ExternalLink } from 'lucide-react';
import { Order, CurrencyCode, UserProfile } from '../types';
import { formatCurrency } from '../utils/format';

interface OrdersViewProps {
  user: UserProfile | null;
  currency: CurrencyCode;
  onGoToStorefront: () => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  user,
  currency,
  onGoToStorefront,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const headers: Record<string, string> = {};
      if (user?.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
      }

      const url = user?.id ? `/api/orders?userId=${user.id}` : '/api/orders';
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error('Could not fetch orders');
      const data = await res.json();
      setOrders(data || []);
    } catch (err: any) {
      console.warn('Orders fetch error:', err);
      setError('Could not connect to MongoDB orders database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6 text-amber-500" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Order History & Tracking</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time fulfillment records retrieved from MongoDB for {user ? user.name : 'guest session'}.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Records</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="animate-pulse bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 h-40" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 p-8 space-y-4">
          <Package className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto" />
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Order History Found</h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
              You haven't placed any orders yet. Visit the storefront to discover handcrafted goods.
            </p>
          </div>
          <button
            onClick={onGoToStorefront}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs shadow-md hover:bg-amber-400 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Explore Storefront</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order, idx) => {
            const orderId = order._id || order.id || `ord_${idx}`;
            const dateStr = order.createdAt ? new Date(order.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }) : 'Recently';

            return (
              <div
                key={orderId}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Order Meta Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                        ID: #{orderId.slice(-8).toUpperCase()}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold uppercase tracking-wider text-[10px]">
                        MongoDB Recorded
                      </span>
                    </div>
                    <p className="text-slate-400">Placed on {dateStr}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-slate-400 block">Total Amount Paid</span>
                    <span className="text-lg font-black text-amber-600 dark:text-amber-400 font-mono">
                      {formatCurrency(order.total, currency)}
                    </span>
                  </div>
                </div>

                {/* Progress Bar Status */}
                <div className="space-y-2 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                      <Clock className="w-4 h-4" />
                      <span>Status: {order.status || 'Processing'}</span>
                    </span>
                    <span className="text-slate-400">Estimated Delivery: 2-3 Business Days</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full w-2/5 rounded-full" />
                  </div>
                </div>

                {/* Purchased Items List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Order Items</h4>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {order.items.map((item, itemIdx) => (
                      <div key={itemIdx} className="py-2.5 flex items-center justify-between text-xs sm:text-sm">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-900 dark:text-white">{item.name}</p>
                          <p className="text-slate-400 text-xs">
                            Quantity: {item.quantity} × {formatCurrency(item.price, currency)}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {formatCurrency(item.price * item.quantity, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Customer Address Details */}
                <div className="pt-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Shipping to: </span>
                    <span>
                      {order.customer.name} — {order.customer.street}, {order.customer.city}, {order.customer.state} {order.customer.zip}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
