'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import DemoSwitcher from '@/components/DemoSwitcher';
import { Sparkles, Flame, LogOut, User, BookOpen, Trophy, Shield, Home } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuth();

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'CHILD') return '/child/dashboard';
    if (user.role === 'PARENT') return '/parent/dashboard';
    return '/admin/dashboard';
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFF8E7]/90 backdrop-blur-md border-b border-amber-200/60 shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href={getDashboardLink()} className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-2xl bg-teal flex items-center justify-center text-white shadow-bubbly group-hover:scale-105 transition-transform">
            <span className="text-xl">🌙</span>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl tracking-tight text-teal leading-none">
              Noor<span className="text-gold">Kids</span>
            </span>
            <span className="text-[10px] text-ink-light font-semibold tracking-wider uppercase">
              Islamic Learning
            </span>
          </div>
        </Link>

        {/* Center / Role Nav Links */}
        {user && (
          <nav className="hidden md:flex items-center gap-1 bg-white/70 border border-amber-100 px-3 py-1.5 rounded-full shadow-sm text-sm font-semibold">
            {user.role === 'CHILD' && (
              <>
                <Link
                  href="/child/dashboard"
                  className="px-3 py-1 rounded-full text-ink hover:text-teal transition-colors"
                >
                  My Island
                </Link>
                <Link
                  href="/child/courses"
                  className="px-3 py-1 rounded-full text-ink hover:text-teal transition-colors"
                >
                  Learning Paths
                </Link>
                <Link
                  href="/child/badges"
                  className="px-3 py-1 rounded-full text-ink hover:text-teal transition-colors"
                >
                  Trophies
                </Link>
                <Link
                  href="/child/chat"
                  className="px-3 py-1 rounded-full text-ink hover:text-teal transition-colors"
                >
                  NoorBot
                </Link>
              </>
            )}

            {user.role === 'PARENT' && (
              <>
                <Link
                  href="/parent/dashboard"
                  className="px-3 py-1 rounded-full text-ink hover:text-teal transition-colors"
                >
                  Family Dashboard
                </Link>
              </>
            )}

            {user.role === 'ADMIN' && (
              <>
                <Link
                  href="/admin/dashboard"
                  className="px-3 py-1 rounded-full text-ink hover:text-teal transition-colors"
                >
                  Overview
                </Link>
                <Link
                  href="/admin/users"
                  className="px-3 py-1 rounded-full text-ink hover:text-teal transition-colors"
                >
                  Users
                </Link>
                <Link
                  href="/admin/courses"
                  className="px-3 py-1 rounded-full text-ink hover:text-teal transition-colors"
                >
                  Curriculum
                </Link>
              </>
            )}
          </nav>
        )}

        {/* Right Section */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Demo Switcher */}
          <DemoSwitcher />

          {user ? (
            <>
              {/* Role differentiation via a small header pill only */}
              {user.role === 'CHILD' && (
                <div className="flex items-center gap-2">
                  {/* Streak & XP */}
                  <div className="hidden sm:flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full text-xs font-extrabold text-amber-800">
                    <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>{user.child?.streak || 1}d</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-gold-light border border-gold/40 px-3 py-1 rounded-full text-xs font-black text-amber-900 shadow-sm">
                    <Sparkles className="w-3.5 h-3.5 text-gold" />
                    <span>{user.child?.xp || 0} XP</span>
                  </div>
                  {/* Child Role Pill */}
                  <span className="bg-gold text-white text-[11px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Child
                  </span>
                </div>
              )}

              {user.role === 'PARENT' && (
                <span className="bg-teal text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  Parent
                </span>
              )}

              {user.role === 'ADMIN' && (
                <span className="bg-slate-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  Admin
                </span>
              )}

              {/* User avatar / Logout */}
              <button
                onClick={logout}
                className="p-2 text-ink-light hover:text-teal hover:bg-cream rounded-xl transition-all"
                title="Log Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="text-xs sm:text-sm font-bold text-teal hover:underline px-3 py-2"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="bg-teal hover:bg-teal-hover text-white text-xs sm:text-sm font-bold py-2 px-4 rounded-xl shadow-bubbly transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
