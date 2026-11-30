'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import RoleGuard from '@/components/RoleGuard';
import { api, LearningPath, Lesson } from '@/lib/api';
import { ArrowLeft, CheckCircle2, Play, Sparkles, Trophy, RotateCcw } from 'lucide-react';

export default function PathDetailPage() {
  const { id } = useParams();
  const [path, setPath] = useState<LearningPath | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPath() {
      try {
        const res = await api.getPath(id as string);
        const p = res.path;
        if (p && typeof window !== 'undefined') {
          const completedIds: number[] = JSON.parse(localStorage.getItem('nk_completed_lessons') || '[]');
          if (p.lessons) {
            let compCount = 0;
            p.lessons.forEach((l) => {
              if (completedIds.includes(Number(l.id))) {
                if (!l.progress) {
                  l.progress = { is_completed: true, completion_percentage: 100, best_quiz_score: null, quiz_failed_pending: false };
                } else {
                  l.progress.is_completed = true;
                }
              }
              if (l.progress?.is_completed) compCount++;
            });
            p.completed_lessons_count = Math.max(p.completed_lessons_count || 0, compCount);
            p.progress_percentage = p.lessons.length > 0 ? Math.round((compCount / p.lessons.length) * 100) : 0;
          }
        }
        setPath(p);
      } catch (err) {
        console.error('Failed to load path', err);
      } finally {
        setLoading(false);
      }
    }
    if (id) loadPath();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-teal border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!path) {
    return (
      <div className="p-8 text-center">
        <p className="text-ink font-bold">Learning path not found.</p>
        <Link href="/child/courses" className="text-teal font-bold hover:underline mt-2 inline-block">
          Go back to Paths
        </Link>
      </div>
    );
  }

  return (
    <RoleGuard allowedRoles={['CHILD']}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/child/courses"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to All Paths
        </Link>

        {/* Path Header */}
        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <span className="text-5xl p-4 bg-cream rounded-2xl border border-amber-200">
              {path.icon}
            </span>
            <div>
              <span className="text-xs font-bold text-teal uppercase tracking-wider">
                {path.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-ink">{path.title}</h1>
              <p className="text-xs sm:text-sm text-ink-light mt-1 max-w-lg leading-relaxed">
                {path.description}
              </p>
            </div>
          </div>

          <div className="text-right sm:border-l sm:border-amber-100 sm:pl-6">
            <div className="text-2xl font-black text-teal">{path.progress_percentage || 0}%</div>
            <div className="text-xs text-ink-light font-bold">Roadmap Progress</div>
          </div>
        </div>

        {/* Lessons List Roadmap */}
        <div className="space-y-4">
          <h2 className="text-xl font-black text-ink mb-2">Lesson Roadmap</h2>

          {path.lessons?.map((lesson, idx) => {
            const isCompleted = lesson.progress?.is_completed;
            const retryQuiz = lesson.progress?.quiz_failed_pending;

            return (
              <div
                key={lesson.id}
                className="bg-white rounded-[20px] p-5 sm:p-6 shadow-card-warm border border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-card-gold transition-all"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${
                      isCompleted
                        ? 'bg-mint text-teal shadow-sm'
                        : 'bg-cream text-ink border border-amber-200'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-6 h-6 text-teal" /> : idx + 1}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider bg-gold-light text-amber-900 px-2.5 py-0.5 rounded-full border border-gold/40">
                        +{lesson.xp_reward} XP
                      </span>
                      {retryQuiz && (
                        <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <RotateCcw className="w-3 h-3" /> Retry Quiz
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-ink text-base sm:text-lg">{lesson.title}</h3>
                    <p className="arabic-verse text-xs sm:text-sm text-teal font-extrabold dir-rtl line-clamp-1">
                      {lesson.arabic_text}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:self-center">
                  <Link
                    href={`/child/lessons/${lesson.id}`}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-teal hover:bg-teal-hover text-white font-bold py-2.5 px-5 rounded-xl shadow-bubbly text-xs transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>{isCompleted ? 'Review' : 'Start'}</span>
                  </Link>

                  {lesson.quiz && (
                    <Link
                      href={`/child/quizzes/${lesson.id}`}
                      className="inline-flex items-center justify-center gap-1.5 bg-cream hover:bg-amber-100 text-teal font-bold py-2.5 px-4 rounded-xl border border-amber-200 text-xs transition-all"
                    >
                      <Trophy className="w-3.5 h-3.5 text-gold" />
                      <span>Quiz</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </RoleGuard>
  );
}
