import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { LogOut, Settings, User, Shield, ChevronDown } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export default function UserMenu() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const { user, logout } = useAuthStore();

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const displayName = user?.name || 'Operator';
  const displayEmail = user?.email || 'operator@emailai.local';
  const avatarUrl = user?.avatarUrl;

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-all"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-8 h-8 rounded-lg object-cover ring-1 ring-indigo-500/40"
          />
        ) : (
          <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-xs font-bold text-indigo-300">
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="hidden lg:flex flex-col text-left">
          <span className="text-xs font-semibold text-slate-200 leading-tight">{displayName}</span>
          <span className="text-[10px] text-slate-400 leading-tight">{displayEmail}</span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden lg:block" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-surface-200 border border-white/10 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-3 py-2 border-b border-white/10 mb-1">
            <p className="text-xs font-semibold text-white">{displayName}</p>
            <p className="text-[11px] text-slate-400 truncate">{displayEmail}</p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {user?.role || 'OPERATOR'}
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              setIsOpen(false);
              router.push('/settings');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"
          >
            <Settings className="w-4 h-4 text-slate-400" />
            <span>Account & Settings</span>
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
