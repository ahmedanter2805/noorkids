'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import RoleGuard from '@/components/RoleGuard';
import SmartNextLesson from '@/components/SmartNextLesson';
import { api } from '@/lib/api';
import {
  ArrowLeft,
  Sparkles,
  Flame,
  Trophy,
  CheckCircle2,
  BookOpen,
  Calendar,
  Clock,
} from 'lucide-react';

export default function ParentChildDetailPage() {
  const { id } = useParams();
  const [childDetail, setChildDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadChild() {
      try {
        const res = await api.getChildDetail(id as string);
        setChildDetail(res);
      } catch (err) {
        console.error('Failed to load child detail', err);
      } finally {
        setLoading(false);
      }
    }
    if (id) loadChild();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-teal border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!childDetail) {
    return (
      <div className="p-8 text-center">
        <p className="text-ink font-bold">Child record not found.</p>
        <Link href="/parent/dashboard" className="text-teal font-bold hover:underline mt-2 inline-block">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const { child, path_progress, recent_progress, unlocked_badges, smart_next_lesson } = childDetail;

  return (
    <RoleGuard allowedRoles={['PARENT']}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/parent/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Family Dashboard
        </Link>

        {/* Child Profile Card */}
        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-cream border-2 border-gold/40 flex items-center justify-center text-4xl shadow-sm overflow-hidden">
              {child.photo_path && child.photo_consent ? (
                <img src={child.photo_path} alt={child.full_name} className="w-full h-full object-cover" />
              ) : (
                child.avatar || '👦'
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-gold-light border border-gold/40 text-amber-900 font-extrabold text-xs px-2.5 py-0.5 rounded-full">
                  Level {child.level} Learner
                </span>
                <span className="text-xs text-ink-light">Age {child.age}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-ink">{child.full_name}</h1>
              <p className="text-xs text-ink-light font-medium">{child.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-2xl text-center">
              <div className="text-lg font-black text-amber-600 flex items-center justify-center gap-1">
                <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span>{child.streak}d</span>
              </div>
              <span className="text-[10px] font-bold uppercase text-amber-800">Streak</span>
            </div>

            <div className="bg-gold-light border border-gold/40 px-5 py-2.5 rounded-2xl text-center">
              <div className="text-lg font-black text-amber-900 flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4 text-gold" />
                <span>{child.xp}</span>
              </div>
              <span className="text-[10px] font-bold uppercase text-amber-800">Total XP</span>
            </div>
          </div>
        </div>

        {/* Smart Next Recommendation */}
        <div className="mb-8">
          <SmartNextLesson recommendation={smart_next_lesson} />
        </div>

        {/* Path Progress Grid */}
        <div className="mb-10">
          <h2 className="text-xl sm:text-2xl font-black text-ink mb-4">
            Curriculum Mastery Across 5 Paths
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {path_progress?.map((p: any) => (
              <div
                key={p.path_id}
                className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl p-2.5 bg-cream rounded-xl border border-amber-200">
                      {p.icon}
                    </span>
                    <span className="text-xs font-black text-teal bg-teal-50 px-2.5 py-1 rounded-full border border-teal/20">
                      {p.progress_percentage}% Done
                    </span>
                  </div>

                  <h3 className="font-extrabold text-ink text-base mb-1">{p.title}</h3>
                  <p className="text-xs text-ink-light mb-4">
                    {p.completed_lessons} of {p.total_lessons} lessons completed
                  </p>
                </div>

                <div className="w-full bg-cream rounded-full h-2 overflow-hidden border border-amber-200/60">
                  <div
                    className="bg-teal h-full rounded-full transition-all duration-700"
                    style={{ width: `${p.progress_percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity Log */}
        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-8">
          <h3 className="text-lg font-black text-ink mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-teal" />
            <span>Recent Learning Activities</span>
          </h3>

          {recent_progress && recent_progress.length > 0 ? (
            <div className="divide-y divide-amber-100">
              {recent_progress.map((prog: any) => (
                <div key={prog.id} className="py-3.5 flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-teal shrink-0" />
                    <div>
                      <span className="font-bold text-ink">{prog.lesson?.title}</span>
                      <span className="text-ink-light text-xs ml-2">
                        ({prog.lesson?.learning_path?.title})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {prog.best_quiz_score !== null && (
                      <span className="bg-gold-light border border-gold/40 text-amber-900 font-extrabold text-xs px-2.5 py-0.5 rounded-full">
                        Quiz: {prog.best_quiz_score}%
                      </span>
                    )}
                    <span className="text-xs text-ink-light">
                      {new Date(prog.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-ink-light py-4 text-center">
              No activity recorded yet for this child account.
            </p>
          )}
        </div>
      </div>
    </RoleGuard>
  );
}
