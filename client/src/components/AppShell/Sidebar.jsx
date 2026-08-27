import React from 'react';
import {
  Inbox,
  Star,
  Send,
  FileText,
  Trash2,
  Archive,
  Zap,
  Briefcase,
  UserCheck,
  Tag,
  AlertOctagon,
  ShieldCheck,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import { useEmailStore } from '../../store/emailStore';
import { useAuthStore } from '../../store/authStore';

export default function Sidebar() {
  const {
    activeFolder,
    setFolder,
    priorityFilter,
    setPriorityFilter,
    categoryFilter,
    setCategoryFilter,
    threads,
  } = useEmailStore();

  const { integration } = useAuthStore();

  const folders = [
    { id: 'INBOX', label: 'Inbox', icon: Inbox },
    { id: 'STARRED', label: 'Starred', icon: Star },
    { id: 'SENT', label: 'Sent', icon: Send },
    { id: 'DRAFTS', label: 'Drafts', icon: FileText },
    { id: 'ARCHIVE', label: 'Archive', icon: Archive },
    { id: 'TRASH', label: 'Trash', icon: Trash2 },
  ];

  const priorities = [
    { id: 'urgent', label: 'Urgent', color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' },
    { id: 'high', label: 'High Priority', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
    { id: 'medium', label: 'Medium', color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
    { id: 'low', label: 'Low', color: 'text-slate-400 bg-slate-500/10 border-slate-500/30' },
  ];

  const categories = [
    { id: 'work', label: 'Work', icon: Briefcase },
    { id: 'personal', label: 'Personal', icon: UserCheck },
    { id: 'promotions', label: 'Promotions', icon: Tag },
    { id: 'spam', label: 'Spam / Security', icon: AlertOctagon },
  ];

  const isConnected = integration?.status === 'connected';

  return (
    <aside className="w-64 border-r border-white/10 bg-surface-100/70 backdrop-blur-md flex flex-col justify-between p-3 select-none">
      <div className="space-y-6 overflow-y-auto pr-1">
        {/* Core Folders */}
        <div className="space-y-1">
          <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Mailboxes
          </div>
          {folders.map((f) => {
            const Icon = f.icon;
            const isActive = activeFolder === f.id;
            return (
              <button
                key={f.id}
                onClick={() => {
                  setCategoryFilter('');
                  setPriorityFilter('');
                  setFolder(f.id);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 font-semibold border border-indigo-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{f.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* AI Priority Filters */}
        <div className="space-y-1">
          <div className="px-3 py-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span className="flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-400" />
              AI Priority
            </span>
            {priorityFilter && (
              <button
                onClick={() => setPriorityFilter('')}
                className="text-[10px] text-indigo-400 hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          {priorities.map((p) => {
            const isActive = priorityFilter === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setPriorityFilter(isActive ? '' : p.id)}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs transition-all ${
                  isActive
                    ? `${p.color} border font-medium`
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <span className="capitalize">{p.label}</span>
                {isActive && <CheckCircle2 className="w-3 h-3" />}
              </button>
            );
          })}
        </div>

        {/* AI Categories */}
        <div className="space-y-1">
          <div className="px-3 py-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-purple-400" />
              AI Categories
            </span>
            {categoryFilter && (
              <button
                onClick={() => setCategoryFilter('')}
                className="text-[10px] text-indigo-400 hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          {categories.map((c) => {
            const Icon = c.icon;
            const isActive = categoryFilter === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setCategoryFilter(isActive ? '' : c.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-purple-600/20 text-purple-300 font-semibold border border-purple-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-purple-400' : 'text-slate-500'}`} />
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Integration Status Footer */}
      <div className="pt-3 border-t border-white/10">
        <div className="p-2.5 rounded-xl bg-surface-200/60 border border-white/5 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <div className="flex flex-col">
              <span className="text-[11px] font-medium text-slate-300">
                {isConnected ? 'Gmail Connected' : 'Demo / Standby'}
              </span>
              <span className="text-[10px] text-slate-500">AES-256 Vault Active</span>
            </div>
          </div>
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
        </div>
      </div>
    </aside>
  );
}
