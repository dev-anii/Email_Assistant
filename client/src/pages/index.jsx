import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Sparkles,
  Mail,
  ArrowRight,
  Zap,
  Bot,
  Lock,
  Send,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function LandingPage() {
  const router = useRouter();
  const { loginDemo, isAuthenticated } = useAuthStore();
  const [selectedTone, setSelectedTone] = useState('professional');
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const demoResponses = {
    professional:
      'Thank you for the detailed proposal. We have reviewed the terms and agree with the outlined timeline. Let us schedule a kickoff meeting next Tuesday.',
    friendly:
      'Thanks so much for putting this together! Everything looks fantastic and our team is super excited to get started. Let’s catch up next week!',
    formal:
      'We acknowledge receipt of the revised agreement. The terms have been evaluated and approved by our executive committee. Please provide final execution documents.',
    concise:
      'Terms approved. Kickoff scheduled for next Tuesday. Proceed with deployment.',
  };

  const handleQuickDemo = async () => {
    setIsDemoLoading(true);
    const res = await loginDemo();
    if (res?.success) {
      router.push('/inbox');
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col justify-between relative overflow-hidden">
      {/* Background Decorative Mesh Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-mesh pointer-events-none opacity-70" />
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navbar */}
      <header className="h-20 border-b border-white/10 px-6 lg:px-12 flex items-center justify-between relative z-10 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/30">
            <div className="w-full h-full bg-surface-100 rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-white">EmailAI</span>
            <span className="ml-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Operations
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <Link
              href="/inbox"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/30 transition-all"
            >
              <span>Go to Inbox</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <button
                onClick={handleQuickDemo}
                disabled={isDemoLoading}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
              >
                <span>{isDemoLoading ? 'Launching...' : 'Try Live Demo'}</span>
              </button>
              <Link
                href="/login"
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/30 transition-all"
              >
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-6 lg:px-12 py-16 flex flex-col items-center text-center relative z-10">
        {/* Top Tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-6 shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Intelligent Email Operations</span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.1]">
          Supercharge your inbox with{' '}
          <span className="ai-gradient-text">Agentic Email Intelligence</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed">
          Connect your Google Gmail in seconds. Automatically synthesize multi-party threads, extract deadlines and tasks, triage urgent emails, and draft context-aware replies with tone control.
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <Link
            href="/login"
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-95 shadow-xl shadow-indigo-500/25 transition-all hover:scale-105"
          >
            <Mail className="w-4 h-4" />
            <span>Connect with Google OAuth</span>
          </Link>

          <button
            onClick={handleQuickDemo}
            disabled={isDemoLoading}
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl text-sm font-semibold text-slate-200 bg-surface-200/80 hover:bg-surface-300 border border-white/10 transition-all shadow-lg"
          >
            <Zap className="w-4 h-4 text-amber-400" />
            <span>{isDemoLoading ? 'Loading Environment...' : 'Explore Demo Mode'}</span>
          </button>
        </div>

        {/* Live Interactive Preview */}
        <div className="mt-16 w-full max-w-5xl rounded-3xl bg-surface-100/80 border border-white/10 p-4 sm:p-6 shadow-2xl backdrop-blur-xl text-left">
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs font-mono text-slate-500 ml-2">EmailAI Workspace Preview</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                AES-256 Encrypted
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Email Thread Preview */}
            <div className="lg:col-span-7 space-y-4">
              <div className="p-4 rounded-2xl bg-surface-200/60 border border-white/5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">Elena Rostova (Nexus Tech)</span>
                  <span className="text-slate-500">2 hours ago</span>
                </div>
                <h4 className="text-sm font-semibold text-indigo-300">
                  Contract Renewal & Tier Upgrade: Enterprise 2025
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  "Hi Alex, attached is the revised Master Services Agreement with the 15% discount. Could you review terms with your procurement team by Friday?"
                </p>
              </div>

              {/* AI Summary Card */}
              <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 space-y-2">
                <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  AI Thread Synthesis
                </div>
                <p className="text-xs text-indigo-100">
                  Elena delivered the updated MSA with a 15% volume discount and 24/7 SLA. Requires internal review before Friday.
                </p>
                <div className="pt-2 flex items-center gap-2">
                  <span className="text-[10px] bg-rose-500/15 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30 font-semibold">
                    Urgent Priority
                  </span>
                  <span className="text-[10px] bg-pink-500/15 text-pink-300 px-2 py-0.5 rounded border border-pink-500/30 font-semibold">
                    Deadline: Friday
                  </span>
                </div>
              </div>
            </div>

            {/* Right: AI Reply Composer Demo */}
            <div className="lg:col-span-5 p-4 rounded-2xl bg-surface-200/80 border border-white/10 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Smart Tone Replies
                  </span>
                </div>

                {/* Tone Selectors */}
                <div className="grid grid-cols-2 gap-1.5">
                  {['professional', 'friendly', 'formal', 'concise'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedTone(t)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                        selectedTone === t
                          ? 'bg-indigo-600 text-white font-bold shadow-sm'
                          : 'bg-surface-300/50 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {/* Response Preview */}
                <div className="p-3 rounded-xl bg-surface-100 border border-white/5 text-xs text-slate-200 leading-relaxed font-mono">
                  {demoResponses[selectedTone]}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex justify-end">
                <button
                  onClick={handleQuickDemo}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-all shadow-md shadow-emerald-600/20"
                >
                  <Send className="w-3 h-3" />
                  <span>Dispatch Reply</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
          <div className="p-6 rounded-3xl bg-surface-200/50 border border-white/10 space-y-3 hover:border-indigo-500/30 transition-all">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Multi-Tier AI Cascade</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Routes queries seamlessly to OpenRouter, automatically fails over to Google Gemini upon rate limits, and uses deterministic local rules as ultimate fallback.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-surface-200/50 border border-white/10 space-y-3 hover:border-indigo-500/30 transition-all">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">AES-256-GCM Vault</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              All Gmail OAuth refresh and access tokens are encrypted at rest with hardware-grade AES-256-GCM. Expired tokens auto-refresh without user disruption.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-surface-200/50 border border-white/10 space-y-3 hover:border-indigo-500/30 transition-all">
            <div className="w-10 h-10 rounded-2xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Real-Time Observability</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Socket.IO feeds live email updates and background AI processing statuses straight to your dashboard with immutable audit logging.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 px-6 lg:px-12 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 relative z-10">
        <p>© 2025 EmailAI Assistant. Full-Stack Intelligent Operations.</p>
        <div className="flex items-center gap-4 mt-2 sm:mt-0">
          <Link href="/login" className="hover:text-slate-300">Sign In</Link>
          <Link href="/dashboard" className="hover:text-slate-300">Dashboard</Link>
          <Link href="/settings" className="hover:text-slate-300">Settings</Link>
        </div>
      </footer>
    </div>
  );
}
