'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Sparkles, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, demoLogin, loading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-6 bg-[#FFF8E7]">
      <div className="bg-white rounded-[20px] shadow-card-warm p-6 sm:p-10 max-w-md w-full border border-amber-100">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-cream text-teal rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3 shadow-sm border border-amber-200">
            🌙
          </div>
          <h1 className="text-2xl font-black text-ink">Welcome Back</h1>
          <p className="text-xs sm:text-sm text-ink-light mt-1">
            Sign in to continue your NoorKids adventure
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-gold text-amber-900 text-xs font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-light absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#FFFDF7] border border-amber-200 rounded-xl pl-10 pr-4 py-3 text-sm text-ink font-medium focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-light absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#FFFDF7] border border-amber-200 rounded-xl pl-10 pr-4 py-3 text-sm text-ink font-medium focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || loading}
            className="w-full bg-teal hover:bg-teal-hover text-white font-extrabold py-3.5 px-4 rounded-xl shadow-bubbly transition-all text-sm flex items-center justify-center gap-2 mt-2"
          >
            {submitting ? 'Signing In...' : 'Sign In to NoorKids'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Fast Login */}
        <div className="mt-8 pt-6 border-t border-amber-100">
          <p className="text-center text-xs font-bold text-ink-light uppercase tracking-wider mb-3">
            Quick Demo Login (One-Click)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => demoLogin('CHILD_OMAR')}
              className="p-2.5 bg-cream hover:bg-amber-100 text-ink rounded-xl border border-amber-200 text-xs font-bold text-left transition-all"
            >
              <div className="font-extrabold">👦 Omar (Lvl 3)</div>
              <div className="text-[10px] text-teal">235 XP Child</div>
            </button>
            <button
              onClick={() => demoLogin('CHILD_SARA')}
              className="p-2.5 bg-cream hover:bg-amber-100 text-ink rounded-xl border border-amber-200 text-xs font-bold text-left transition-all"
            >
              <div className="font-extrabold">👧 Sara (Lvl 1)</div>
              <div className="text-[10px] text-amber-700">40 XP Child</div>
            </button>
            <button
              onClick={() => demoLogin('PARENT')}
              className="p-2.5 bg-cream hover:bg-amber-100 text-teal rounded-xl border border-teal/20 text-xs font-bold text-left transition-all"
            >
              <div className="font-extrabold">👨‍👩‍👧 Parent</div>
              <div className="text-[10px] text-ink-light">Family Dashboard</div>
            </button>
            <button
              onClick={() => demoLogin('ADMIN')}
              className="p-2.5 bg-cream hover:bg-amber-100 text-slate-800 rounded-xl border border-slate-300 text-xs font-bold text-left transition-all"
            >
              <div className="font-extrabold">👑 Admin</div>
              <div className="text-[10px] text-ink-light">Curriculum Control</div>
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-ink-light mt-6">
          Don't have an account yet?{' '}
          <Link href="/register" className="text-teal font-bold hover:underline">
            Sign Up Free
          </Link>
        </p>
      </div>
    </div>
  );
}
