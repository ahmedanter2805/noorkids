'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import RoleGuard from '@/components/RoleGuard';
import { api, LearningPath } from '@/lib/api';
import { ArrowLeft, BookOpen, Layers, CheckCircle2 } from 'lucide-react';

export default function AdminCoursesPage() {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPaths() {
      try {
        const res = await api.getPaths();
        setPaths(res.paths || []);
      } catch (err) {
        console.error('Failed to load paths', err);
      } finally {
        setLoading(false);
      }
    }
    loadPaths();
  }, []);

  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Admin Dashboard
        </Link>

        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-ink">Curriculum Structure</h1>
              <p className="text-xs sm:text-sm text-ink-light">
                5 Learning Paths • 20 Lessons • 100 Questions with Arabic Tashkeel & Tajweed
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {paths.map((p) => (
              <div
                key={p.id}
                className="bg-[#FFFDF7] rounded-2xl p-6 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <span className="text-4xl p-3 bg-white rounded-2xl border border-amber-200 shadow-sm">
                    {p.icon}
                  </span>
                  <div>
                    <span className="text-[10px] font-bold text-teal uppercase tracking-wider">
                      {p.category}
                    </span>
                    <h3 className="text-lg font-black text-ink">{p.title}</h3>
                    <p className="text-xs text-ink-light max-w-lg mt-0.5">{p.description}</p>
                  </div>
                </div>

                <div className="text-right sm:border-l sm:border-amber-200 sm:pl-6">
                  <span className="text-xs font-black text-teal bg-teal-50 px-3 py-1 rounded-full border border-teal/20">
                    {p.lessons_count || 4} Lessons
                  </span>
                  <div className="text-[11px] text-ink-light font-bold mt-1">Status: Published</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
