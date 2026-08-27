import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/Common/ProtectedRoute';
import Navbar from '../components/AppShell/Navbar';
import {
  Activity,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ActivityPage() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [actionFilter, setActionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchLogs = async (page = 1) => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('emailai_token');
      const res = await axios.get(`${API_BASE}/api/activity`, {
        params: { page, limit: 20, actionType: actionFilter, status: statusFilter },
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true,
      });

      if (res.data.success) {
        setLogs(res.data.data.logs);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      console.error('Failed to fetch activity logs', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, [actionFilter, statusFilter]);

  const actionTypes = [
    'AUTH_OAUTH',
    'SYNC_EMAILS',
    'AI_SUMMARIZE',
    'AI_REPLY',
    'AI_CLASSIFY',
    'AI_REWRITE',
    'SEND_EMAIL',
    'LABEL_UPDATE',
  ];

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background text-slate-100 flex flex-col">
        <Navbar />

        <div className="flex-1 max-w-7xl w-full mx-auto p-6 lg:p-10 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Activity className="w-5 h-5 text-indigo-400" />
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  Activity & Audit History
                </h1>
              </div>
              <p className="text-xs text-slate-400">
                Immutable audit trail of all AI prompt executions, OAuth refreshes, and outbound messages.
              </p>
            </div>

            <button
              onClick={() => fetchLogs(pagination.page)}
              disabled={isLoading}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 bg-surface-200 hover:bg-surface-300 border border-white/10 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-400' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {/* Filters Bar */}
          <div className="p-4 rounded-2xl bg-surface-200/60 border border-white/10 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Action:
              </span>
              <button
                onClick={() => setActionFilter('')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  actionFilter === ''
                    ? 'bg-indigo-600 text-white'
                    : 'bg-surface-300/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                All
              </button>
              {actionTypes.map((act) => (
                <button
                  key={act}
                  onClick={() => setActionFilter(act)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium font-mono transition-all ${
                    actionFilter === act
                      ? 'bg-indigo-600 text-white'
                      : 'bg-surface-300/60 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {act}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs px-3 py-1 rounded-xl glass-input text-slate-200"
              >
                <option value="">All Statuses</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </div>
          </div>

          {/* Audit Log Table */}
          <div className="rounded-3xl bg-surface-200/60 border border-white/10 backdrop-blur-md overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-100/60 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-white/10">
                  <tr>
                    <th className="p-4">Timestamp</th>
                    <th className="p-4">Action Type</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Duration</th>
                    <th className="p-4">Metadata Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        Loading audit logs...
                      </td>
                    </tr>
                  ) : logs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        No activity records found matching filters.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log._id} className="hover:bg-white/5 transition-colors">
                        <td className="p-4 font-mono text-slate-400 whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="p-4 font-mono font-bold text-indigo-300">
                          {log.actionType}
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              log.status === 'success'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : log.status === 'warning'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}
                          >
                            {log.status === 'success' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <AlertTriangle className="w-3 h-3" />
                            )}
                            {log.status}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-slate-400">
                          {log.durationMs ? `${log.durationMs}ms` : '—'}
                        </td>
                        <td className="p-4">
                          <pre className="text-[11px] font-mono text-slate-300 max-w-md truncate bg-surface-100/50 p-1.5 rounded-lg border border-white/5">
                            {JSON.stringify(log.metadata || {}, null, 0)}
                          </pre>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
