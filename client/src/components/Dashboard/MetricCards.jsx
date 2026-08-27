import React from 'react';
import { Mail, Sparkles, CheckSquare, Clock, Flame } from 'lucide-react';

export default function MetricCards({ metrics = {}, priorityDistribution = {} }) {
  const cards = [
    {
      title: 'Total Messages',
      value: metrics.totalEmails || 0,
      sub: 'Synchronized in cache',
      icon: Mail,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10 border-indigo-500/20',
    },
    {
      title: 'Unread Items',
      value: metrics.unreadCount || 0,
      sub: 'Action required',
      icon: Clock,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20',
    },
    {
      title: 'AI Tasks Extracted',
      value: metrics.pendingTasksCount || 0,
      sub: 'Actionable items',
      icon: CheckSquare,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
    },
    {
      title: 'AI Intelligence Ops',
      value: metrics.aiOperationsExecuted || 0,
      sub: 'Summaries & drafts',
      icon: Sparkles,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 4 Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div
              key={i}
              className="p-5 rounded-2xl bg-surface-200/60 border border-white/10 backdrop-blur-md flex flex-col justify-between hover:border-white/20 transition-all shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">{c.title}</span>
                <div className={`p-2 rounded-xl ${c.bg} border`}>
                  <Icon className={`w-4 h-4 ${c.color}`} />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold text-white tracking-tight">{c.value}</span>
                <p className="text-[11px] text-slate-400 mt-0.5">{c.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Priority Distribution Bar */}
      <div className="p-5 rounded-2xl bg-surface-200/60 border border-white/10 backdrop-blur-md">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-400" />
          Inbox Priority Heatmap
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
            <span className="text-[11px] font-bold text-rose-400 uppercase">Urgent</span>
            <p className="text-xl font-bold text-white mt-1">{priorityDistribution.urgent || 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <span className="text-[11px] font-bold text-amber-400 uppercase">High</span>
            <p className="text-xl font-bold text-white mt-1">{priorityDistribution.high || 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20">
            <span className="text-[11px] font-bold text-sky-400 uppercase">Medium</span>
            <p className="text-xl font-bold text-white mt-1">{priorityDistribution.medium || 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-500/10 border border-slate-500/20">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Low</span>
            <p className="text-xl font-bold text-white mt-1">{priorityDistribution.low || 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
