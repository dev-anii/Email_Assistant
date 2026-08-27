import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProtectedRoute from '../components/Common/ProtectedRoute';
import Navbar from '../components/AppShell/Navbar';
import {
  Settings,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Save,
  Link2Off,
  Bot,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function SettingsPage() {
  const { user, updatePreferences } = useAuthStore();
  const [integrationStatus, setIntegrationStatus] = useState(null);
  const [defaultTone, setDefaultTone] = useState(user?.preferences?.defaultTone || 'professional');
  const [aiProvider, setAiProvider] = useState(user?.preferences?.aiProvider || 'auto');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  useEffect(() => {
    fetchIntegrationStatus();
  }, []);

  const fetchIntegrationStatus = async () => {
    try {
      const token = localStorage.getItem('emailai_token');
      const res = await axios.get(`${API_BASE}/api/integrations/status`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true,
      });
      if (res.data.success) {
        setIntegrationStatus(res.data.data);
      }
    } catch (e) {
      console.error('Error fetching integration status', e);
    }
  };

  const handleSavePreferences = async () => {
    await updatePreferences({ defaultTone, aiProvider });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect your Google Gmail integration?')) return;
    try {
      setIsDisconnecting(true);
      const token = localStorage.getItem('emailai_token');
      await axios.post(
        `${API_BASE}/api/integrations/disconnect`,
        {},
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        }
      );
      fetchIntegrationStatus();
    } catch (e) {
      alert('Failed to disconnect: ' + e.message);
    } finally {
      setIsDisconnecting(false);
    }
  };

  const isConnected = integrationStatus?.status === 'connected';

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background text-slate-100 flex flex-col">
        <Navbar />

        <div className="flex-1 max-w-4xl w-full mx-auto p-6 lg:p-10 space-y-8">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Settings className="w-5 h-5 text-indigo-400" />
              <h1 className="text-2xl font-bold tracking-tight text-white">System Settings</h1>
            </div>
            <p className="text-xs text-slate-400">
              Manage Google OAuth 2.0 connection, AI provider orchestration, and agentic tone preferences.
            </p>
          </div>

          {/* Section 1: Google OAuth & Gmail Integration */}
          <div className="p-6 rounded-3xl bg-surface-200/60 border border-white/10 backdrop-blur-md space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-500 to-amber-500 flex items-center justify-center font-bold text-white shadow-lg">
                  G
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Google Gmail Integration</h3>
                  <p className="text-xs text-slate-400">
                    {integrationStatus?.emailAddress || user?.email || 'Connected Account'}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  isConnected
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}
              >
                {isConnected ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                <span className="capitalize">{integrationStatus?.status || 'Active'}</span>
              </span>
            </div>

            {/* Scope Coverage */}
            <div className="space-y-3">
              <span className="text-xs font-semibold text-slate-300">Authorized OAuth Scopes:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {[
                  'https://www.googleapis.com/auth/gmail.readonly',
                  'https://www.googleapis.com/auth/gmail.modify',
                  'https://www.googleapis.com/auth/gmail.send',
                  'https://www.googleapis.com/auth/userinfo.email',
                ].map((scope) => (
                  <div
                    key={scope}
                    className="p-2.5 rounded-xl bg-surface-100/60 border border-white/5 flex items-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-mono text-[11px] text-slate-300 truncate">{scope.split('/').pop()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Disconnect button */}
            {isConnected && (
              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleDisconnect}
                  disabled={isDisconnecting}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all disabled:opacity-50"
                >
                  <Link2Off className="w-3.5 h-3.5" />
                  <span>{isDisconnecting ? 'Disconnecting...' : 'Disconnect Gmail'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Section 2: AI Provider & Agent Preferences */}
          <div className="p-6 rounded-3xl bg-surface-200/60 border border-white/10 backdrop-blur-md space-y-6 shadow-xl">
            <div className="flex items-center gap-2 border-b border-white/10 pb-4">
              <Bot className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">AI Engine & Tone Preferences</h3>
            </div>

            {/* Provider Selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">AI Routing Strategy:</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'auto', title: 'Smart Auto Cascade', sub: 'OpenRouter -> Gemini -> Fallback' },
                  { id: 'openrouter', title: 'OpenRouter Primary', sub: 'GPT-4o, Claude 3.5, Llama 3' },
                  { id: 'gemini', title: 'Google Gemini', sub: 'gemini-2.0-flash' },
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setAiProvider(item.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      aiProvider === item.id
                        ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md'
                        : 'bg-surface-100/50 border-white/5 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-200">{item.title}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{item.sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Default Reply Tone */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Default Reply Tone:</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'professional', label: 'Professional', emoji: '💼' },
                  { id: 'friendly', label: 'Friendly', emoji: '🤝' },
                  { id: 'formal', label: 'Formal', emoji: '📜' },
                  { id: 'concise', label: 'Concise', emoji: '⚡' },
                ].map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => setDefaultTone(t.id)}
                    className={`p-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                      defaultTone === t.id
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-surface-100/50 text-slate-400 hover:text-slate-200 border border-white/5'
                    }`}
                  >
                    <span>{t.emoji}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              {savedSuccess ? (
                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4" /> Preferences saved!
                </span>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={handleSavePreferences}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/25 transition-all hover:scale-[1.01]"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Preferences</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
