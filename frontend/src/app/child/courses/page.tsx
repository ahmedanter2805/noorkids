'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import RoleGuard from '@/components/RoleGuard';
import { api, LearningPath } from '@/lib/api';
import { BookOpen, ArrowRight, ArrowLeft } from 'lucide-react';

export default function ChildCoursesPage() {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPaths() {
      try {
        const res = await api.getPaths();
        setPaths(res.paths || []);
      } catch (err) {
        console.error('Failed to load learning paths', err);
      } finally {
        setLoading(false);
      }
    }
    loadPaths();
  }, []);

  return (
    <RoleGuard allowedRoles={['CHILD']}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/child/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to My Island
            </Link>
            <h1 className="text-3xl font-black text-ink">Learning Paths</h1>
            <p className="text-xs sm:text-sm text-ink-light">Explore lessons, recite holy verses, and master quiz challenges</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paths.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 flex flex-col justify-between hover:shadow-card-gold transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-4xl p-3 bg-cream rounded-2xl border border-amber-200">
                    {p.icon}
                  </span>
                  <span className="text-xs font-black text-teal bg-teal-50 px-3 py-1 rounded-full border border-teal/20">
                    {p.progress_percentage || 0}% Complete
                  </span>
                </div>

                <h3 className="font-extrabold text-ink text-xl mb-2">{p.title}</h3>
                <p className="text-xs sm:text-sm text-ink-light leading-relaxed mb-6">
                  {p.description}
                </p>
              </div>

              <div>
                <div className="w-full bg-cream rounded-full h-2.5 overflow-hidden border border-amber-200/60 mb-3">
                  <div
                    className="bg-gradient-to-r from-teal to-gold h-full rounded-full transition-all duration-700"
                    style={{ width: `${p.progress_percentage || 0}%` }}
                  />
                </div>

                <div className="flex justify-between items-center mb-4 text-xs font-bold text-ink-light">
                  <span>{p.completed_lessons_count || 0} / {p.lessons_count || 4} Lessons Completed</span>
                </div>

                <Link
                  href={`/child/courses/${p.id}`}
                  className="w-full bg-teal hover:bg-teal-hover text-white font-extrabold py-3 px-4 rounded-xl text-center text-sm shadow-bubbly flex items-center justify-center gap-2 transition-all block"
                >
                  <span>Open Roadmap</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </RoleGuard>
  );
}
