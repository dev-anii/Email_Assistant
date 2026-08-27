import React, { useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import ProtectedRoute from '../components/Common/ProtectedRoute';
import Navbar from '../components/AppShell/Navbar';
import {
  Sparkles,
  Send,
  Wand2,
  AlertCircle,
  CheckCircle2,
  PenSquare,
  ArrowLeft,
} from 'lucide-react';
import { useEmailStore } from '../store/emailStore';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ComposePage() {
  const router = useRouter();
  const { sendEmail } = useEmailStore();

  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [subject, setSubject] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [tone, setTone] = useState('professional');
  const [instruction, setInstruction] = useState('');

  const [isRewriting, setIsRewriting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [notification, setNotification] = useState(null);

  const tones = [
    { id: 'professional', label: 'Professional', emoji: '💼' },
    { id: 'friendly', label: 'Friendly', emoji: '🤝' },
    { id: 'formal', label: 'Formal', emoji: '📜' },
    { id: 'concise', label: 'Concise', emoji: '⚡' },
  ];

  const handleAiRewrite = async () => {
    if (!bodyText.trim()) {
      setNotification({ type: 'error', message: 'Please write some draft text first to refine.' });
      return;
    }

    try {
      setIsRewriting(true);
      setNotification(null);
      const token = localStorage.getItem('emailai_token');

      const res = await axios.post(
        `${API_BASE}/api/ai/rewrite`,
        {
          text: bodyText,
          instruction: instruction || `Refine for high clarity and ${tone} tone`,
          tone,
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        }
      );

      if (res.data.success && res.data.data.rewrittenText) {
        setBodyText(res.data.data.rewrittenText);
        setNotification({
          type: 'success',
          message: `Draft successfully enhanced with AI (${tone} tone)!`,
        });
      }
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.response?.data?.error?.message || 'AI rewrite failed',
      });
    } finally {
      setIsRewriting(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!to.trim()) {
      setNotification({ type: 'error', message: 'Recipient (To) address is required.' });
      return;
    }
    if (!bodyText.trim()) {
      setNotification({ type: 'error', message: 'Message body cannot be empty.' });
      return;
    }

    try {
      setIsSending(true);
      setNotification(null);

      const res = await sendEmail({
        to,
        cc: cc ? cc.split(',').map((s) => s.trim()) : undefined,
        subject: subject || '(No Subject)',
        bodyText,
      });

      if (res.success) {
        setNotification({ type: 'success', message: 'Email dispatched successfully!' });
        setTimeout(() => {
          router.push('/inbox');
        }, 1000);
      } else {
        setNotification({ type: 'error', message: res.error || 'Failed to dispatch email' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: err.message });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background text-slate-100 flex flex-col">
        <Navbar />

        <div className="flex-1 max-w-4xl w-full mx-auto p-6 lg:p-10 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.back()}
                className="p-2 rounded-xl bg-surface-200 hover:bg-surface-300 border border-white/10 text-slate-400 hover:text-white transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                  <PenSquare className="w-5 h-5 text-indigo-400" />
                  Compose Email with AI Assist
                </h1>
                <p className="text-xs text-slate-400">
                  Write, refine with Large Language Models, and dispatch via Gmail REST API.
                </p>
              </div>
            </div>
          </div>

          {/* Alert Notification */}
          {notification && (
            <div
              className={`p-3.5 rounded-2xl text-xs flex items-center gap-2.5 animate-in fade-in ${
                notification.type === 'error'
                  ? 'bg-rose-500/10 border border-rose-500/20 text-rose-300'
                  : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300'
              }`}
            >
              {notification.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{notification.message}</span>
            </div>
          )}

          {/* Composer Card */}
          <form
            onSubmit={handleSend}
            className="p-6 rounded-3xl bg-surface-200/60 border border-white/10 backdrop-blur-md space-y-5 shadow-2xl"
          >
            {/* Recipient Fields */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <label className="w-16 text-xs font-semibold text-slate-400">To:</label>
                <input
                  type="email"
                  required
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="recipient@example.com"
                  className="flex-1 text-xs px-3.5 py-2 rounded-xl glass-input placeholder:text-slate-500"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="w-16 text-xs font-semibold text-slate-400">Cc:</label>
                <input
                  type="text"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  placeholder="colleague@example.com (optional)"
                  className="flex-1 text-xs px-3.5 py-2 rounded-xl glass-input placeholder:text-slate-500"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="w-16 text-xs font-semibold text-slate-400">Subject:</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject line"
                  className="flex-1 text-xs px-3.5 py-2 rounded-xl glass-input placeholder:text-slate-500 font-medium"
                />
              </div>
            </div>

            {/* AI Enhancement Toolbar */}
            <div className="p-4 rounded-2xl bg-surface-100/70 border border-white/10 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  AI Enhancement Engine
                </span>

                {/* Tone Selectors */}
                <div className="flex items-center gap-1.5">
                  {tones.map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setTone(t.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        tone === t.id
                          ? 'bg-indigo-600 text-white font-bold shadow-sm'
                          : 'bg-surface-300/60 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>{t.emoji} {t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value)}
                  placeholder="Optional prompt (e.g. 'Make it more persuasive', 'Fix grammar and tone')..."
                  className="flex-1 text-xs px-3 py-2 rounded-xl glass-input placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={handleAiRewrite}
                  disabled={isRewriting || !bodyText.trim()}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all disabled:opacity-50 shadow-md shadow-indigo-600/20 shrink-0"
                >
                  <Wand2 className={`w-3.5 h-3.5 ${isRewriting ? 'animate-spin' : ''}`} />
                  <span>{isRewriting ? 'Polishing...' : 'Polish with AI'}</span>
                </button>
              </div>
            </div>

            {/* Email Body Area */}
            <div className="space-y-2">
              <textarea
                rows={10}
                required
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                placeholder="Write your email content here, or paste raw bullet points and click 'Polish with AI' above..."
                className="w-full text-xs p-4 rounded-2xl glass-input leading-relaxed font-sans text-slate-200 placeholder:text-slate-500 resize-y"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => router.push('/inbox')}
                className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              >
                Discard
              </button>

              <button
                type="submit"
                disabled={isSending}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-50 hover:scale-[1.01]"
              >
                <Send className={`w-3.5 h-3.5 ${isSending ? 'animate-bounce' : ''}`} />
                <span>{isSending ? 'Dispatching...' : 'Send Message'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}
