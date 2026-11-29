'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import RoleGuard from '@/components/RoleGuard';
import { api } from '@/lib/api';
import {
  Users,
  BookOpen,
  Award,
  CheckCircle2,
  Mic,
  TrendingUp,
  Shield,
  Layers,
  ArrowRight,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.getAdminStats();
        setStats(res.stats);
      } catch (err) {
        console.error('Failed to load admin stats', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const kpis = [
    {
      label: 'Total Registered Users',
      val: stats?.total_users || 0,
      icon: Users,
      bg: 'bg-teal-50',
      text: 'text-teal',
    },
    {
      label: 'Active Child Learners',
      val: stats?.total_children || 0,
      icon: TrendingUp,
      bg: 'bg-gold-light',
      text: 'text-amber-900',
    },
    {
      label: 'Learning Paths',
      val: stats?.total_learning_paths || 5,
      icon: Layers,
      bg: 'bg-sky-50',
      text: 'text-sky-700',
    },
    {
      label: 'Total Lessons Seeded',
      val: stats?.total_lessons || 20,
      icon: BookOpen,
      bg: 'bg-amber-50',
      text: 'text-amber-800',
    },
    {
      label: 'Lesson Completions',
      val: stats?.total_completions || 0,
      icon: CheckCircle2,
      bg: 'bg-mint-50',
      text: 'text-teal',
    },
    {
      label: 'Recitation Attempts',
      val: stats?.total_recitations || 0,
      icon: Mic,
      bg: 'bg-rose-50',
      text: 'text-rose-700',
    },
  ];

  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Admin Header */}
        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 text-white flex items-center justify-center text-3xl shadow-sm">
              👑
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-slate-800 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Admin System Portal
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-ink">Platform Overview</h1>
              <p className="text-xs sm:text-sm text-ink-light">
                NoorKids v3 Decoupled Next.js + Laravel 11 + Supabase PostgreSQL
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/users"
              className="bg-cream hover:bg-amber-100 text-ink font-bold py-3 px-5 rounded-xl border border-amber-200 text-xs transition-all"
            >
              Manage Users
            </Link>
            <Link
              href="/admin/courses"
              className="bg-teal hover:bg-teal-hover text-white font-extrabold py-3 px-5 rounded-xl shadow-bubbly text-xs transition-all"
            >
              Curriculum Manager
            </Link>
          </div>
        </div>

        {/* KPIs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 flex items-center justify-between"
              >
                <div>
                  <span className="text-xs font-bold text-ink-light uppercase tracking-wider block mb-1">
                    {kpi.label}
                  </span>
                  <span className="text-3xl font-black text-ink">{kpi.val}</span>
                </div>

                <div className={`w-12 h-12 rounded-2xl ${kpi.bg} ${kpi.text} flex items-center justify-center shadow-sm`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Nav Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/admin/users"
            className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 hover:shadow-card-gold transition-all flex items-center justify-between group"
          >
            <div>
              <h3 className="font-extrabold text-ink text-lg mb-1 group-hover:text-teal transition-colors">
                User Management Directory
              </h3>
              <p className="text-xs text-ink-light">
                View all registered Child, Parent, and Admin accounts and their live activity.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-teal" />
          </Link>

          <Link
            href="/admin/courses"
            className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 hover:shadow-card-gold transition-all flex items-center justify-between group"
          >
            <div>
              <h3 className="font-extrabold text-ink text-lg mb-1 group-hover:text-teal transition-colors">
                20-Lesson Curriculum Explorer
              </h3>
              <p className="text-xs text-ink-light">
                Review the 5 Learning Paths, 20 Lessons, and 100 Multiple-Choice Questions.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-teal" />
          </Link>
        </div>
      </div>
    </RoleGuard>
  );
}
