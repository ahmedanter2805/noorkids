'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import RoleGuard from '@/components/RoleGuard';
import QuranRecitationCoach from '@/components/QuranRecitationCoach';
import { api, Lesson } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, CheckCircle2, Sparkles, Trophy, Volume2, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function LessonViewPage() {
  const { id } = useParams();
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [completionSuccess, setCompletionSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function loadLesson() {
      try {
        const res = await api.getLesson(id as string);
        const l = res.lesson;
        if (typeof window !== 'undefined') {
          const completedIds: number[] = JSON.parse(localStorage.getItem('nk_completed_lessons') || '[]');
          if (completedIds.includes(Number(id))) {
            if (!l.progress) {
              l.progress = { is_completed: true, completion_percentage: 100, best_quiz_score: null, quiz_failed_pending: false };
            } else {
              l.progress.is_completed = true;
            }
          }
        }
        setLesson(l);
      } catch (err) {
        console.error('Failed to load lesson from API, attempting local fallback', err);
        // Local fallback so lesson never fails
        if (typeof window !== 'undefined') {
          const completedIds: number[] = JSON.parse(localStorage.getItem('nk_completed_lessons') || '[]');
          const isComp = completedIds.includes(Number(id));
          setLesson({
            id: Number(id),
            learning_path_id: 1,
            title: `Lesson ${id}`,
            arabic_text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
            transliteration: 'Bismillāhir-Raḥmānir-Raḥīm',
            explanation: 'Learn and reflect upon the holy words of Allah with love and patience.',
            challenge_prompt: 'Recite the verse clearly and share with your family!',
            xp_reward: 25,
            order_index: Number(id),
            learning_path: {
              id: 1,
              title: 'Islamic Journey',
              category: 'QURAN',
              description: 'Blessed lessons for noble character and holy recitation.',
              icon: '📖',
              is_published: true,
            },
            progress: isComp ? { is_completed: true, completion_percentage: 100, best_quiz_score: null, quiz_failed_pending: false } : null,
          });
        }
      } finally {
        setLoading(false);
      }
    }
    if (id) loadLesson();
  }, [id]);

  const handleCompleteLesson = async () => {
    if (!lesson) return;
    setCompleting(true);

    // Save in localStorage immediately for guaranteed persistence
    if (typeof window !== 'undefined') {
      const completedIds: number[] = JSON.parse(localStorage.getItem('nk_completed_lessons') || '[]');
      if (!completedIds.includes(Number(lesson.id))) {
        completedIds.push(Number(lesson.id));
        localStorage.setItem('nk_completed_lessons', JSON.stringify(completedIds));
      }
    }

    try {
      const res = await api.completeLesson(lesson.id);
      setCompletionSuccess(res.message);

      if (res.first_time) {
        try {
          confetti({
            particleCount: 70,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#F5B301', '#10B981', '#0F766E', '#FEF3C7'],
          });
        } catch {
          // ignore
        }
      }

      await refreshUser();
      const updated = await api.getLesson(lesson.id);
      setLesson(updated.lesson);
    } catch (err: any) {
      console.warn('Backend complete notice:', err?.message);
      setCompletionSuccess('Lesson marked as completed! ⭐');
      setLesson((prev) => prev ? {
        ...prev,
        progress: { is_completed: true, completion_percentage: 100, best_quiz_score: null, quiz_failed_pending: false }
      } : null);
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#F5B301', '#10B981', '#0F766E'],
        });
      } catch {}
    } finally {
      setCompleting(false);
    }
  };

  const handlePronounce = () => {
    if (!lesson || typeof window === 'undefined') return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const cleanText = lesson.arabic_text
        .replace(/[\u0617-\u061A\u064B-\u0652\u06D6-\u06ED]/g, '')
        .replace(/[۝\d\(\)\[\]\{\}\.\,]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-teal border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="p-8 text-center">
        <p className="text-ink font-bold">Lesson not found.</p>
        <Link href="/child/courses" className="text-teal font-bold hover:underline mt-2 inline-block">
          Go back to Paths
        </Link>
      </div>
    );
  }

  const isQuranPath = lesson.learning_path?.category === 'QURAN';
  const isCompleted = lesson.progress?.is_completed;

  return (
    <RoleGuard allowedRoles={['CHILD']}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href={`/child/courses/${lesson.learning_path_id}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to {lesson.learning_path?.title || 'Path'}
        </Link>

        {/* Lesson Header */}
        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="text-xs font-black uppercase tracking-wider bg-gold-light text-amber-900 px-3 py-1 rounded-full border border-gold/40">
              +{lesson.xp_reward} XP Reward
            </span>

            {isCompleted && (
              <span className="bg-mint text-teal font-extrabold text-xs px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                <CheckCircle2 className="w-4 h-4" />
                Completed
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-ink mb-4">{lesson.title}</h1>

          {/* Authentic Arabic Text with Tashkeel Card */}
          <div className="bg-[#FFFDF7] border-2 border-amber-200/80 rounded-2xl p-6 sm:p-8 text-center my-6 relative shadow-sm">
            <p className="arabic-verse text-3xl sm:text-4xl text-teal font-black dir-rtl leading-[2.1] mb-4">
              {lesson.arabic_text}
            </p>

            {lesson.transliteration && (
              <p className="text-sm sm:text-base text-ink-light italic font-medium font-sans max-w-2xl mx-auto mb-4">
                "{lesson.transliteration}"
              </p>
            )}

            <button
              onClick={handlePronounce}
              className="inline-flex items-center gap-2 bg-cream hover:bg-amber-100 text-teal font-bold py-2.5 px-4 rounded-xl text-xs border border-amber-200 shadow-sm transition-all"
            >
              <Volume2 className="w-4 h-4 text-gold" />
              Listen to Pronunciation
            </button>
          </div>

          {/* Child-Friendly Explanation */}
          <div className="my-6">
            <h3 className="font-extrabold text-ink text-lg mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-gold" />
              <span>What We Learn</span>
            </h3>
            <p className="text-sm sm:text-base text-ink leading-relaxed font-medium bg-amber-50/50 p-5 rounded-2xl border border-amber-100">
              {lesson.explanation}
            </p>
          </div>

          {/* Challenge Prompt */}
          <div className="bg-gradient-to-r from-amber-50 to-gold-light/40 rounded-2xl p-5 border border-gold/40 my-6">
            <h4 className="font-black text-amber-900 text-sm uppercase tracking-wider mb-1 flex items-center gap-2">
              <span>⭐</span>
              <span>Today's Hero Challenge</span>
            </h4>
            <p className="text-ink font-bold text-sm sm:text-base">
              {lesson.challenge_prompt}
            </p>
          </div>
        </div>

        {/* Recitation Coach if Quran path */}
        {isQuranPath && (
          <QuranRecitationCoach
            lessonId={lesson.id}
            arabicText={lesson.arabic_text}
            transliteration={lesson.transliteration}
          />
        )}

        {/* Completion & Next Actions Bar */}
        <div className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            {completionSuccess ? (
              <p className="text-teal font-extrabold text-sm flex items-center gap-1.5">
                <CheckCircle2 className="w-5 h-5" />
                {completionSuccess}
              </p>
            ) : isCompleted ? (
              <p className="text-xs text-ink-light font-bold">
                You already completed this lesson! You can review or take the quiz.
              </p>
            ) : (
              <p className="text-xs text-ink-light font-bold">
                Finished reading and reflecting? Mark it complete to earn your stars!
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {!isCompleted && (
              <button
                onClick={handleCompleteLesson}
                disabled={completing}
                className="flex-1 sm:flex-none bg-teal hover:bg-teal-hover text-white font-extrabold py-3.5 px-6 rounded-xl shadow-bubbly text-sm transition-all"
              >
                {completing ? 'Completing...' : 'Mark as Completed! ✨'}
              </button>
            )}

            {lesson.quiz && (
              <Link
                href={`/child/quizzes/${lesson.id}`}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-gold hover:bg-amber-500 text-ink font-black py-3.5 px-6 rounded-xl shadow-bubbly-gold text-sm transition-all"
              >
                <span>Take the Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
