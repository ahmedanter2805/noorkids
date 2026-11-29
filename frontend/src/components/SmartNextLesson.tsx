'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight, RotateCcw, CheckCircle2 } from 'lucide-react';

interface SmartNextLessonProps {
  recommendation: {
    lesson: {
      id: number;
      title: string;
      arabic_text?: string;
      xp_reward: number;
      learning_path_id: number;
    };
    path?: {
      id: number;
      title: string;
      category: string;
      icon: string;
    };
    reason: string;
    message: string;
  } | null;
}

export default function SmartNextLesson({ recommendation }: SmartNextLessonProps) {
  if (!recommendation || !recommendation.lesson) {
    return (
      <div className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-mint text-teal rounded-2xl flex items-center justify-center text-2xl font-bold">
            🎉
          </div>
          <div>
            <h3 className="font-extrabold text-ink text-base">All Caught Up!</h3>
            <p className="text-xs text-ink-light">Maa Shaa Allah! You have completed your active lessons.</p>
          </div>
        </div>
        <Link
          href="/child/courses"
          className="bg-cream hover:bg-amber-100 text-teal font-bold text-xs py-2.5 px-4 rounded-xl transition-all border border-amber-200"
        >
          Explore More Paths
        </Link>
      </div>
    );
  }

  const { lesson, path, reason, message } = recommendation;
  const isRetry = reason === 'retry_quiz' || reason === 'quiz_retry';

  return (
    <div className="bg-gradient-to-r from-amber-50 via-white to-amber-50/40 rounded-[20px] p-6 shadow-card-warm border-2 border-gold/40 relative overflow-hidden">
      {/* Corner badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-gold text-white flex items-center justify-center text-xs shadow-sm">
            {isRetry ? <RotateCcw className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
          </span>
          <span className="text-xs font-black tracking-wider uppercase text-amber-900">
            {isRetry ? 'Recommended Challenge' : 'Smart Next Adventure'}
          </span>
        </div>

        <span className="bg-gold-light border border-gold/40 text-amber-900 font-extrabold text-xs px-3 py-1 rounded-full shadow-sm">
          +{lesson.xp_reward || 20} XP
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg sm:text-xl font-black text-ink mb-1 flex items-center gap-2">
            <span>{path?.icon || '🌟'}</span>
            <span>{lesson.title}</span>
          </h3>
          <p className="text-xs sm:text-sm text-ink-light font-medium">
            {message}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isRetry ? (
            <Link
              href={`/child/quizzes/${lesson.id}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gold hover:bg-amber-500 text-ink font-black py-3 px-6 rounded-xl transition-all shadow-bubbly-gold text-sm whitespace-nowrap"
            >
              <span>Retry Quiz</span>
              <RotateCcw className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href={`/child/lessons/${lesson.id}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-teal hover:bg-teal-hover text-white font-extrabold py-3 px-6 rounded-xl transition-all shadow-bubbly text-sm whitespace-nowrap"
            >
              <span>Start Lesson</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
