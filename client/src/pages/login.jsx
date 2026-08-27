import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import axios from 'axios';
import {
  Sparkles,
  ShieldCheck,
  Zap,
  AlertCircle,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function LoginPage() {
  const router = useRouter();
  const { loginDemo, setAuthToken, isAuthenticated } = useAuthStore();

  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Check query params for OAuth return or errors
  useEffect(() => {
    if (router.query.token) {
      setAuthToken(router.query.token);
      router.replace('/inbox');
    }
    if (router.query.error) {
      setErrorMessage(decodeURIComponent(router.query.error));
    }
  }, [router.query, setAuthToken, router]);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/inbox');
    }
  }, [isAuthenticated, router]);

  const handleStartGoogleOAuth = async () => {
    try {
      setIsLoadingGoogle(true);
      setErrorMessage(null);

      const res = await axios.get(`${API_BASE}/api/auth/google/start`, { withCredentials: true });
      if (res.data.success && res.data.data.url) {
        window.location.href = res.data.data.url;
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.error?.message ||
          'Could not initialize Google OAuth. Please check that GOOGLE_CLIENT_ID is set in server/.env, or use Demo Login below.'
      );
      setIsLoadingGoogle(false);
    }
  };

  const handleDemoLogin = async () => {
    try {
      setIsLoadingDemo(true);
      setErrorMessage(null);
      const res = await loginDemo();
      if (res?.success) {
        router.push('/inbox');
      } else {
        setErrorMessage(res?.error || 'Failed to start demo session');
        setIsLoadingDemo(false);
      }
    } catch (err) {
      setErrorMessage(err.message);
      setIsLoadingDemo(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Glow Backdrops */}
      <div className="absolute top-1/4 -left-32 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md rounded-3xl bg-surface-100/90 border border-white/10 p-8 shadow-2xl backdrop-blur-xl relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-surface-100 rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <span className="font-bold text-xl tracking-tight text-white">EmailAI</span>
          </Link>
          <h2 className="text-lg font-bold text-white pt-2">Sign in to EmailAI Operations</h2>
          <p className="text-xs text-slate-400">
            Secure, encrypted access to your Gmail intelligence dashboard.
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="leading-relaxed">{errorMessage}</div>
          </div>
        )}

        {/* Login Options */}
        <div className="space-y-3 pt-2">
          {/* Google OAuth Button */}
          <button
            onClick={handleStartGoogleOAuth}
            disabled={isLoadingGoogle || isLoadingDemo}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 transition-all shadow-lg hover:scale-[1.01] disabled:opacity-50"
          >
            {/* Google SVG Icon */}
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.4l3.7 2.9C6.5 7.4 9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
              />
              <path
                fill="#FBBC05"
                d="M5.6 14.7c-.2-.7-.4-1.5-.4-2.3 0-.8.2-1.6.4-2.3L1.9 7.2C.7 9.6 0 12.2 0 15s.7 5.4 1.9 7.8l3.7-2.9z"
              />
              <path
                fill="#34A853"
                d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2-6.4-4.8L1.9 16.4C3.7 20.3 7.5 23 12 23z"
              />
            </svg>
            <span>{isLoadingGoogle ? 'Connecting to Google...' : 'Continue with Google OAuth'}</span>
          </button>

          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-white/10 w-full" />
            <span className="bg-surface-100 px-3 text-[10px] uppercase font-bold text-slate-500 absolute">
              or instant evaluation
            </span>
          </div>

          {/* Quick Demo Login */}
          <button
            onClick={handleDemoLogin}
            disabled={isLoadingGoogle || isLoadingDemo}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.01] disabled:opacity-50"
          >
            <Zap className="w-4 h-4 text-amber-400" />
            <span>{isLoadingDemo ? 'Launching Demo...' : 'Instant Demo Account (1-Click)'}</span>
          </button>
        </div>

        {/* Security Disclaimers */}
        <div className="pt-4 border-t border-white/10 space-y-2 text-[11px] text-slate-400">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="font-semibold">Security & Scope Guarantees:</span>
          </div>
          <p className="leading-relaxed">
            We request minimal necessary Gmail scopes (<code className="text-indigo-300">gmail.readonly</code>, <code className="text-indigo-300">gmail.modify</code>, <code className="text-indigo-300">gmail.send</code>). Tokens are encrypted with AES-256-GCM and never shared.
          </p>
        </div>
      </div>
    </div>
  );
}
