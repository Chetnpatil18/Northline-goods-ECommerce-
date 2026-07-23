import React from 'react';
import { User, ShieldCheck, Mail, Calendar, Key, LogOut, Package, Database } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileViewProps {
  user: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onGoToOrders: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onOpenAuth,
  onLogout,
  onGoToOrders,
}) => {
  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 my-8">
        <User className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">You are not signed in</h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Sign in or create a free account to track MongoDB orders and manage persistent settings.
        </p>
        <button
          onClick={onOpenAuth}
          className="w-full py-3 px-4 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm hover:bg-amber-400 shadow-md transition-colors"
        >
          Sign In / Create Account
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      {/* Profile Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 font-extrabold text-2xl flex items-center justify-center uppercase border border-amber-500/30">
            {user.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{user.name}</h1>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                {user.role || 'Customer'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3.5 h-3.5" />
              <span>{user.email}</span>
            </p>
          </div>
        </div>

        {/* Member Badges */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 flex items-center gap-1 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Authentication
            </span>
            <p className="font-bold text-slate-800 dark:text-slate-200">JWT Token Verified</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 flex items-center gap-1 text-[11px]">
              <Database className="w-3.5 h-3.5 text-amber-500" />
              Database Record
            </span>
            <p className="font-bold text-slate-800 dark:text-slate-200">MongoDB User Collection</p>
          </div>
        </div>

        {/* Action Shortcuts */}
        <div className="space-y-3 pt-2">
          <button
            onClick={onGoToOrders}
            className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-500" />
              <span>View Order History in MongoDB</span>
            </div>
            <span>→</span>
          </button>

          <button
            onClick={onLogout}
            className="w-full p-3.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center gap-2 text-xs font-bold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out from Active Session</span>
          </button>
        </div>
      </div>
    </div>
  );
};
