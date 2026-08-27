import React from 'react';
import { Flame, AlertTriangle, Clock, Tag, Briefcase, User } from 'lucide-react';

export function PriorityBadge({ priority = 'medium', className = '' }) {
  const configs = {
    urgent: {
      label: 'Urgent',
      icon: Flame,
      style: 'text-rose-400 bg-rose-500/15 border-rose-500/30 shadow-sm shadow-rose-500/10',
    },
    high: {
      label: 'High',
      icon: AlertTriangle,
      style: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    },
    medium: {
      label: 'Medium',
      icon: Clock,
      style: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
    },
    low: {
      label: 'Low',
      icon: Tag,
      style: 'text-slate-400 bg-slate-500/15 border-slate-500/30',
    },
  };

  const current = configs[priority.toLowerCase()] || configs.medium;
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${current.style} ${className}`}
    >
      <Icon className="w-3 h-3" />
      <span>{current.label}</span>
    </span>
  );
}

export function CategoryBadge({ category = 'work', className = '' }) {
  const configs = {
    work: { label: 'Work', icon: Briefcase, style: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/20' },
    personal: { label: 'Personal', icon: User, style: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20' },
    promotions: { label: 'Promo', icon: Tag, style: 'text-purple-300 bg-purple-500/10 border-purple-500/20' },
    spam: { label: 'Spam Risk', icon: AlertTriangle, style: 'text-red-400 bg-red-500/10 border-red-500/20' },
  };

  const current = configs[category.toLowerCase()] || configs.work;
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium border ${current.style} ${className}`}
    >
      <Icon className="w-2.5 h-2.5" />
      <span>{current.label}</span>
    </span>
  );
}
