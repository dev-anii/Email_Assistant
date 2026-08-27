import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Sparkles,
  CheckSquare,
  Square,
  Calendar,
  RefreshCw,
  X,
  ChevronRight,
  Lightbulb,
} from 'lucide-react';
import { useEmailStore } from '../../store/emailStore';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function SummaryDrawer({ threadId, messages = [], onClose }) {
  const [summaryData, setSummaryData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { updateMessageStatus } = useEmailStore();

  const latestMessage = messages[messages.length - 1];
  const cachedAi = latestMessage?.aiMetadata;

  useEffect(() => {
    if (cachedAi?.summary) {
      setSummaryData({
        summary: cachedAi.summary,
        keyInsights: cachedAi.keyInsights || [],
        actionItems: cachedAi.actionItems || [],
        deadlines: cachedAi.deadlines || [],
        sentiment: cachedAi.sentiment || 'neutral',
        _provider: 'cached',
      });
    } else if (threadId && messages.length > 0) {
      generateSummary();
    }
  }, [threadId, cachedAi?.summary]);

  const generateSummary = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const token = localStorage.getItem('emailai_token');

      const res = await axios.post(
        `${API_BASE}/api/ai/summarize`,
        { threadId, messages },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        }
      );

      if (res.data.success) {
        setSummaryData(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleActionItem = (index) => {
    if (!summaryData?.actionItems) return;
    const updatedItems = [...summaryData.actionItems];
    updatedItems[index].completed = !updatedItems[index].completed;
    setSummaryData({ ...summaryData, actionItems: updatedItems });
  };

  return (
    <div className="w-80 lg:w-96 border-l border-white/10 bg-surface-100/95 backdrop-blur-xl flex flex-col h-full overflow-hidden shadow-2xl animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-surface-200/50">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Intelligence</h3>
            <p className="text-[10px] text-slate-400">
              Provider: <span className="text-indigo-400 capitalize">{summaryData?._provider || 'Cascade'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={generateSummary}
            disabled={isLoading}
            title="Re-analyze thread"
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {isLoading ? (
          <div className="space-y-4 py-8 text-center">
            <div className="w-10 h-10 rounded-full border-2 border-indigo-500/30 border-t-indigo-500 animate-spin mx-auto" />
            <p className="text-xs text-slate-400 font-medium animate-pulse">
              Synthesizing conversation, tasks & deadlines...
            </p>
          </div>
        ) : error ? (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
            {error}
          </div>
        ) : summaryData ? (
          <>
            {/* Executive Summary */}
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Executive Summary
              </span>
              <div className="p-3 rounded-xl bg-surface-200/70 border border-white/5 text-xs leading-relaxed text-slate-200">
                {summaryData.summary || 'No summary generated yet.'}
              </div>
            </div>

            {/* Key Insights */}
            {summaryData.keyInsights && summaryData.keyInsights.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Lightbulb className="w-3 h-3 text-amber-400" />
                  Key Insights
                </span>
                <ul className="space-y-1.5">
                  {summaryData.keyInsights.map((insight, idx) => (
                    <li
                      key={idx}
                      className="p-2.5 rounded-xl bg-surface-200/50 border border-white/5 text-xs text-slate-300 flex items-start gap-2"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400 mt-0.5 shrink-0" />
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Items */}
            {summaryData.actionItems && summaryData.actionItems.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <CheckSquare className="w-3 h-3 text-emerald-400" />
                  Actionable Tasks
                </span>
                <div className="space-y-1.5">
                  {summaryData.actionItems.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => toggleActionItem(idx)}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                        item.completed
                          ? 'bg-surface-300/30 border-white/5 opacity-60 line-through text-slate-500'
                          : 'bg-surface-200/70 border-white/10 hover:border-indigo-500/30 text-slate-200'
                      }`}
                    >
                      {item.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div className="text-xs">
                        <p className="font-medium">{item.task}</p>
                        {item.priority && (
                          <span
                            className={`inline-block text-[9px] uppercase font-bold px-1.5 py-0.2 rounded mt-1 ${
                              item.priority === 'high'
                                ? 'text-rose-400 bg-rose-500/10'
                                : 'text-slate-400 bg-slate-500/10'
                            }`}
                          >
                            {item.priority}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Deadlines */}
            {summaryData.deadlines && summaryData.deadlines.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 text-pink-400" />
                  Detected Deadlines
                </span>
                <div className="space-y-1.5">
                  {summaryData.deadlines.map((dl, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-pink-500/10 border border-pink-500/20 text-xs text-pink-200 flex items-center gap-2"
                    >
                      <Calendar className="w-3.5 h-3.5 text-pink-400" />
                      <span>{typeof dl === 'string' ? dl : new Date(dl).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
