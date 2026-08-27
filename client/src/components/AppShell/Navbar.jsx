import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Sparkles, RefreshCw, PenSquare, LayoutDashboard, Mail, Activity, Settings } from 'lucide-react';
import UserMenu from './UserMenu';
import { useEmailStore } from '../../store/emailStore';

export default function Navbar() {
  const router = useRouter();
  const { isSyncing, triggerSync } = useEmailStore();

  const navItems = [
    { href: '/inbox', label: 'Inbox', icon: Mail },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/compose', label: 'AI Compose', icon: PenSquare },
    { href: '/activity', label: 'Audit Logs', icon: Activity },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header className="h-16 border-b border-white/10 bg-surface-100/90 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-6 flex items-center justify-between">
      {/* Brand & Logo */}
      <div className="flex items-center gap-6">
        <Link href="/inbox" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-surface-100 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-white">EmailAI</span>
              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">Intelligent Operations</p>
          </div>
        </Link>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 ml-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = router.pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : ''}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Sync Trigger */}
        <button
          onClick={triggerSync}
          disabled={isSyncing}
          title="Synchronize inbox with Gmail"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-surface-200/80 hover:bg-surface-300 border border-white/10 transition-all disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isSyncing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync'}</span>
        </button>

        {/* Quick Compose Button */}
        <Link
          href="/compose"
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02]"
        >
          <PenSquare className="w-3.5 h-3.5" />
          <span>Compose</span>
        </Link>

        {/* User Profile Menu */}
        <UserMenu />
      </div>
    </header>
  );
}
