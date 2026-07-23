import React, { useState, useEffect } from 'react';
import { Settings, Database, Moon, Sun, DollarSign, Bell, MapPin, CheckCircle2, AlertCircle, Save, Globe } from 'lucide-react';
import { UserSettings, CurrencyCode, ThemeMode, UserProfile } from '../types';

interface SettingsViewProps {
  settings: UserSettings;
  user: UserProfile | null;
  onUpdateSettings: (newSettings: UserSettings) => void;
  isMongoConnected?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  user,
  onUpdateSettings,
  isMongoConnected = true,
}) => {
  const [formData, setFormData] = useState<UserSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (user?.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
      }

      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          userId: user?.id || formData.userId || 'default_user',
          theme: formData.theme,
          currency: formData.currency,
          emailNotifications: formData.emailNotifications,
          orderAlerts: formData.orderAlerts,
          compactView: formData.compactView,
          defaultCategory: formData.defaultCategory,
          savedAddress: formData.savedAddress,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to save settings');
      }

      onUpdateSettings(data.settings || formData);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error connecting to MongoDB settings service');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-6 h-6 text-amber-500" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">User Preferences & Storage</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure UI themes, currency formatting, and default shipping addresses stored in MongoDB.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold self-start sm:self-auto">
          <Database className="w-4 h-4" />
          <span>{isMongoConnected ? 'MongoDB Persistence Active' : 'Persistent Storage Active'}</span>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>User settings successfully saved and synced with MongoDB database!</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Appearance Settings */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-500" />
            <span>Theme & Display Preferences</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Dark Mode Switch */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Visual Theme Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, theme: 'dark' })}
                  className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all ${
                    formData.theme === 'dark'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark Mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, theme: 'light' })}
                  className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all ${
                    formData.theme === 'light'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light Mode</span>
                </button>
              </div>
            </div>

            {/* Currency Selector */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Preferred Store Currency
              </label>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-amber-500" />
                <select
                  value={formData.currency}
                  onChange={(e: any) => setFormData({ ...formData, currency: e.target.value as CurrencyCode })}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white px-3 py-1.5 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="USD">USD ($) - US Dollar</option>
                  <option value="EUR">EUR (€) - Euro</option>
                  <option value="GBP">GBP (£) - British Pound</option>
                  <option value="INR">INR (₹) - Indian Rupee</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-500" />
            <span>Order Notifications & Alerts</span>
          </h2>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 cursor-pointer">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-900 dark:text-white">Email Order Confirmations</p>
                <p className="text-[11px] text-slate-400">Receive instant receipts for orders placed through checkout.</p>
              </div>
              <input
                type="checkbox"
                checked={formData.emailNotifications}
                onChange={(e) => setFormData({ ...formData, emailNotifications: e.target.checked })}
                className="w-4 h-4 text-amber-500 accent-amber-500 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 cursor-pointer">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-900 dark:text-white">Fulfillment & Shipping Alerts</p>
                <p className="text-[11px] text-slate-400">Get notified when package tracking status updates in MongoDB.</p>
              </div>
              <input
                type="checkbox"
                checked={formData.orderAlerts}
                onChange={(e) => setFormData({ ...formData, orderAlerts: e.target.checked })}
                className="w-4 h-4 text-amber-500 accent-amber-500 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Default Shipping Address */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-500" />
            <span>Default Shipping Address (Saved in MongoDB)</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-slate-500 dark:text-slate-400 mb-1">Street Address</label>
              <input
                type="text"
                value={formData.savedAddress?.street || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    savedAddress: { ...formData.savedAddress, street: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-500 dark:text-slate-400 mb-1">City</label>
              <input
                type="text"
                value={formData.savedAddress?.city || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    savedAddress: { ...formData.savedAddress, city: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1">State</label>
                <input
                  type="text"
                  value={formData.savedAddress?.state || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      savedAddress: { ...formData.savedAddress, state: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium"
                />
              </div>
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1">ZIP Code</label>
                <input
                  type="text"
                  value={formData.savedAddress?.zip || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      savedAddress: { ...formData.savedAddress, zip: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Save CTA */}
        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 px-6 rounded-2xl bg-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-amber-400 shadow-xl shadow-amber-500/20 disabled:opacity-60 transition-all duration-200 cursor-pointer"
        >
          {saving ? (
            <span>Updating MongoDB Settings Document...</span>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save & Sync Settings in MongoDB</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
