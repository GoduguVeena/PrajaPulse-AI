import React from 'react';
import { useApp } from '../context/AppContext';
import { LogOut, RefreshCw, Layers, Shield, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout, refreshData, loading } = useApp();

  if (!user) return null;

  const getRoleBadge = (role) => {
    switch (role) {
      case 'mp':
        return {
          text: 'Member of Parliament',
          classes: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
        };
      case 'official':
        return {
          text: 'District Collector',
          classes: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
        };
      default:
        return {
          text: 'Citizen Responder',
          classes: 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
        };
    }
  };

  const badge = getRoleBadge(user.role);

  return (
    <nav className="sticky top-0 z-50 w-full glass-panel border-b border-slate-800 px-6 py-4 flex items-center justify-between">
      {/* Brand logo */}
      <div className="flex items-center space-x-3">
        <div className="bg-gradient-to-tr from-violet-600 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
          <Layers className="h-6 w-6 text-white" />
        </div>
        <div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            PrajaPulse <span className="text-indigo-400">AI</span>
          </span>
          <span className="block text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
            Constituency Intelligence Platform
          </span>
        </div>
      </div>

      {/* Profile & Controls */}
      <div className="flex items-center space-x-4">
        {/* Role badge */}
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${badge.classes} flex items-center space-x-1.5`}>
          <Shield className="h-3.5 w-3.5" />
          <span>{badge.text}</span>
        </div>

        {/* User profile */}
        <div className="hidden md:flex items-center space-x-2 text-right">
          <div className="text-sm font-semibold text-slate-200">{user.name}</div>
          <div className="text-xs text-slate-400">Nandyal constituency</div>
        </div>

        {/* Sync/Refresh button */}
        <button
          onClick={refreshData}
          disabled={loading}
          className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/50 transition-colors"
          title="Synchronize Data"
        >
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
        </button>

        {/* Logout button */}
        <button
          onClick={logout}
          className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-rose-400 hover:text-white rounded-lg hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </nav>
  );
}
