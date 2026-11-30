'use client';

import React from 'react';
import Link from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ShieldAlert, ArrowLeft, Home, Sparkles } from 'lucide-react';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: ('CHILD' | 'PARENT' | 'ADMIN')[];
}

export default function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6">
        <div className="w-14 h-14 border-4 border-teal border-t-gold rounded-full animate-spin mb-4" />
        <p className="text-ink font-semibold">Loading NoorKids with blessings...</p>
      </div>
    );
  }

  if (!user) {
    // Immediate localStorage fallback to prevent redirect flash during page navigation
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('nk_user');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && allowedRoles.includes(parsed.role)) {
            return <>{children}</>;
          }
        }
      } catch {
        // ignore
      }
    }

    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="bg-white rounded-[20px] shadow-card-warm p-8 max-w-md w-full text-center border border-amber-100">
          <div className="w-16 h-16 bg-gold-light text-gold rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
            ✨
          </div>
          <h2 className="text-2xl font-bold text-ink mb-2">Welcome to NoorKids</h2>
          <p className="text-ink-light mb-6">Please log in to start your joyful Islamic learning adventure!</p>
          <button
            onClick={() => router.push('/login')}
            className="w-full bg-teal hover:bg-teal-hover text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-bubbly"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    const getDashboardPath = () => {
      if (user.role === 'CHILD') return '/child/dashboard';
      if (user.role === 'PARENT') return '/parent/dashboard';
      return '/admin/dashboard';
    };

    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="bg-white rounded-[20px] shadow-card-warm p-8 max-w-md w-full text-center border border-amber-100 relative overflow-hidden">
          {/* Subtle corner star */}
          <div className="absolute top-2 right-2 text-gold opacity-30 text-3xl select-none">
            ⭐
          </div>
          <div className="w-16 h-16 bg-amber-50 text-gold rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8 text-gold" />
          </div>
          <h2 className="text-2xl font-bold text-ink mb-2">This Page is for Another Role</h2>
          <p className="text-ink-light text-sm mb-6 leading-relaxed">
            You are currently signed in as <span className="font-bold text-teal">{user.full_name}</span> ({user.role}).
            This section is designed specifically for {allowedRoles.join(' or ')} accounts.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => router.push(getDashboardPath())}
              className="w-full bg-teal hover:bg-teal-hover text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-bubbly flex items-center justify-center gap-2"
            >
              <Home className="w-5 h-5" />
              Go Back to My Dashboard
            </button>
            <button
              onClick={() => router.back()}
              className="w-full bg-cream hover:bg-amber-100 text-ink font-semibold py-2.5 px-4 rounded-xl transition-all text-sm flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
