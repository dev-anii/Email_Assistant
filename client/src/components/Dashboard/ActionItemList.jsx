import React from 'react';
import Link from 'next/link';
import { CheckSquare, Calendar, ArrowUpRight } from 'lucide-react';

export default function ActionItemList({ actionItems = [], deadlines = [] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Pending Action Items */}
      <div className="p-5 rounded-2xl bg-surface-200/60 border border-white/10 backdrop-blur-md flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                AI Extracted Action Items
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">{actionItems.length} Tasks</span>
          </div>

          {actionItems.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No pending action items extracted.</p>
          ) : (
            <div className="space-y-2">
              {actionItems.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-surface-100/50 border border-white/5 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-slate-200">{item.task}</p>
                    <p className="text-[10px] text-slate-400 truncate max-w-xs">
                      From: <span className="text-slate-300">{item.emailSubject}</span>
                    </p>
                  </div>
                  {item.threadId && (
                    <Link
                      href="/inbox"
                      className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white shrink-0"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Deadlines */}
      <div className="p-5 rounded-2xl bg-surface-200/60 border border-white/10 backdrop-blur-md flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-pink-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Upcoming AI Deadlines
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">{deadlines.length} Deadlines</span>
          </div>

          {deadlines.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No upcoming deadlines detected.</p>
          ) : (
            <div className="space-y-2">
              {deadlines.map((dl, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-pink-400 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-pink-200">
                        {typeof dl.date === 'string' ? dl.date : new Date(dl.date).toLocaleDateString()}
                      </p>
                      <p className="text-[10px] text-slate-300 truncate max-w-xs">{dl.emailSubject}</p>
                    </div>
                  </div>
                  {dl.threadId && (
                    <Link
                      href="/inbox"
                      className="p-1.5 rounded-lg hover:bg-white/10 text-pink-300 hover:text-white shrink-0"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
