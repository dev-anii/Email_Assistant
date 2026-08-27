import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/Common/ProtectedRoute';
import Navbar from '../components/AppShell/Navbar';
import MetricCards from '../components/Dashboard/MetricCards';
import ActionItemList from '../components/Dashboard/ActionItemList';
import { Sparkles, LayoutDashboard, Activity, RefreshCw, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const token = localStorage.getItem('emailai_token');

      const res = await axios.get(`${API_BASE}/api/analytics/dashboard`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true,
      });

      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background text-slate-100 flex flex-col">
        <Navbar />

        <div className="flex-1 max-w-7xl w-full mx-auto p-6 lg:p-10 space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <LayoutDashboard className="w-5 h-5 text-indigo-400" />
                <h1 className="text-2xl font-bold tracking-tight text-white">Executive Dashboard</h1>
              </div>
              <p className="text-xs text-slate-400">
                Operational health, AI intelligence metrics, and automated task prioritization.
              </p>
            </div>

            <button
              onClick={fetchDashboardData}
              disabled={isLoading}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 bg-surface-200 hover:bg-surface-300 border border-white/10 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {isLoading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-28 rounded-2xl bg-surface-200/50 skeleton-shimmer" />
                ))}
              </div>
              <div className="h-48 rounded-2xl bg-surface-200/50 skeleton-shimmer" />
            </div>
          ) : error ? (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          ) : data ? (
            <div className="space-y-8">
              {/* Metric Cards & Priority Heatmap */}
              <MetricCards
                metrics={data.metrics}
                priorityDistribution={data.priorityDistribution}
              />

              {/* Action Items & Deadlines */}
              <ActionItemList
                actionItems={data.pendingActionItems}
                deadlines={data.upcomingDeadlines}
              />

              {/* Recent Activity Mini-Feed */}
              <div className="p-6 rounded-2xl bg-surface-200/60 border border-white/10 backdrop-blur-md space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-purple-400" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                      Recent Operational Events
                    </h3>
                  </div>
                  <Link
                    href="/activity"
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold"
                  >
                    <span>View Full Audit Log</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="divide-y divide-white/5">
                  {(data.recentActivity || []).slice(0, 5).map((log) => (
                    <div key={log._id} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            log.status === 'success' ? 'bg-emerald-400' : 'bg-rose-400'
                          }`}
                        />
                        <span className="font-mono text-slate-300">{log.actionType}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {new Date(log.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </ProtectedRoute>
  );
}
