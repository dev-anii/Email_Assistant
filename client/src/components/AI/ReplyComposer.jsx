import React, { useState } from 'react';
import axios from 'axios';
import {
  Sparkles,
  Send,
  Wand2,
  CheckCircle,
  X,
  AlertCircle,
} from 'lucide-react';
import { useEmailStore } from '../../store/emailStore';
import { useAuthStore } from '../../store/authStore';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ReplyComposer({ threadId, messages = [], originalSubject = '', replyTo = '', onClose }) {
  const { user } = useAuthStore();
  const { sendEmail } = useEmailStore();

  const [tone, setTone] = useState(user?.preferences?.defaultTone || 'professional');
  const [prompt, setPrompt] = useState('');
  const [subject, setSubject] = useState(
    originalSubject.toLowerCase().startsWith('re:') ? originalSubject : `Re: ${originalSubject}`
  );
  const [bodyText, setBodyText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const tones = [
    { id: 'professional', label: 'Professional', emoji: '💼' },
    { id: 'friendly', label: 'Friendly', emoji: '🤝' },
    { id: 'formal', label: 'Formal', emoji: '📜' },
    { id: 'concise', label: 'Concise', emoji: '⚡' },
  ];

  const handleGenerateDraft = async () => {
    try {
      setIsGenerating(true);
      setStatusMessage(null);
      const token = localStorage.getItem('emailai_token');

      const res = await axios.post(
        `${API_BASE}/api/ai/reply`,
        {
          threadId,
          messages,
          prompt,
          tone,
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        }
      );

      if (res.data.success) {
        const { subject: draftSubj, bodyText: draftBody } = res.data.data;
        if (draftSubj) setSubject(draftSubj);
        if (draftBody) setBodyText(draftBody);
        setStatusMessage({ type: 'success', text: `Draft generated via AI (${tone} tone)` });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.error?.message || 'Failed to generate AI draft',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!bodyText.trim()) {
      setStatusMessage({ type: 'error', text: 'Reply body cannot be empty.' });
      return;
    }

    try {
      setIsSending(true);
      const latestMsg = messages[messages.length - 1];
      const recipient = replyTo || latestMsg?.from?.address;

      const res = await sendEmail({
        to: recipient,
        subject,
        bodyText,
        threadId,
        inReplyTo: latestMsg?.messageId,
      });

      if (res.success) {
        setStatusMessage({ type: 'success', text: 'Email dispatched successfully!' });
        setTimeout(() => {
          if (onClose) onClose();
        }, 800);
      } else {
        setStatusMessage({ type: 'error', text: res.error || 'Failed to send email' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="border border-white/15 bg-surface-200/90 backdrop-blur-xl rounded-2xl p-4 space-y-4 shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            AI Contextual Reply Assistant
          </span>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Tone Selection Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[11px] font-medium text-slate-400 mr-1">Tone:</span>
        {tones.map((t) => (
          <button
            key={t.id}
            onClick={() => setTone(t.id)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              tone === t.id
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-white/20'
                : 'bg-surface-300/60 text-slate-300 hover:bg-surface-300 border border-white/5'
            }`}
          >
            <span>{t.emoji}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* User Intent Prompt Field */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Instruct the AI (e.g. 'Accept the proposal, request meeting on Thursday at 2pm')..."
            className="w-full text-xs px-3.5 py-2.5 rounded-xl glass-input placeholder:text-slate-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !isGenerating) handleGenerateDraft();
            }}
          />
        </div>
        <button
          onClick={handleGenerateDraft}
          disabled={isGenerating}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all disabled:opacity-50 shrink-0 shadow-lg shadow-indigo-600/20"
        >
          <Wand2 className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
          <span>{isGenerating ? 'Drafting...' : 'Generate AI Draft'}</span>
        </button>
      </div>

      {/* Draft Subject & Editable Area */}
      <div className="space-y-2">
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          className="w-full text-xs px-3 py-2 rounded-lg glass-input text-slate-200 font-medium"
        />
        <textarea
          rows={6}
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
          placeholder="AI drafted reply will appear here for you to review and edit before sending..."
          className="w-full text-xs p-3 rounded-xl glass-input font-sans leading-relaxed text-slate-200 placeholder:text-slate-500 resize-y"
        />
      </div>

      {/* Status Messages */}
      {statusMessage && (
        <div
          className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
            statusMessage.type === 'error'
              ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
              : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
          }`}
        >
          {statusMessage.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Bottom Dispatch Controls */}
      <div className="flex items-center justify-between pt-2 border-t border-white/10">
        <div className="text-[11px] text-slate-400">
          Replying to: <span className="text-slate-200 font-mono">{replyTo || 'Thread'}</span>
        </div>

        <div className="flex items-center gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
          )}

          <button
            onClick={handleSend}
            disabled={isSending || !bodyText.trim()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/20 transition-all disabled:opacity-50 hover:scale-[1.01]"
          >
            <Send className={`w-3.5 h-3.5 ${isSending ? 'animate-bounce' : ''}`} />
            <span>{isSending ? 'Sending...' : 'Send Reply'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
