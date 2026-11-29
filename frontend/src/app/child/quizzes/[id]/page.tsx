'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import RoleGuard from '@/components/RoleGuard';
import { api, Quiz } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Trophy, CheckCircle2, RotateCcw, ArrowRight, ArrowLeft, Sparkles, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function QuizPlayPage() {
  const { id } = useParams();
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<any>(null);

  useEffect(() => {
    async function loadQuiz() {
      try {
        const res = await api.getQuiz(id as string);
        setQuiz(res.quiz);
      } catch (err) {
        console.error('Failed to load quiz', err);
      } finally {
        setLoading(false);
      }
    }
    if (id) loadQuiz();
  }, [id]);

  const handleSelectOption = (questionId: number, option: string) => {
    if (submissionResult) return; // locked after submission
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quiz || !quiz.questions) return;

    // Check all questions answered
    const unanswered = quiz.questions.filter((q) => !selectedAnswers[q.id]);
    if (unanswered.length > 0) {
      alert(`Please answer all ${quiz.questions.length} questions before submitting!`);
      return;
    }

    setIsSubmitting(true);
    try {
      const answersPayload = quiz.questions.map((q) => ({
        question_id: q.id,
        answer: selectedAnswers[q.id],
      }));

      const result = await api.submitQuiz(quiz.id, answersPayload);
      setSubmissionResult(result);
      await refreshUser();

      if (result.passed) {
        try {
          confetti({
            particleCount: 80,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#F5B301', '#10B981', '#0F766E', '#FEF3C7'],
          });
        } catch {
          // ignore
        }
      }
    } catch (err) {
      console.error('Failed to submit quiz', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    setSubmissionResult(null);
    setSelectedAnswers({});
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-teal border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!quiz || !quiz.questions) {
    return (
      <div className="p-8 text-center">
        <p className="text-ink font-bold">Quiz not found.</p>
        <Link href="/child/courses" className="text-teal font-bold hover:underline mt-2 inline-block">
          Go back to Paths
        </Link>
      </div>
    );
  }

  return (
    <RoleGuard allowedRoles={['CHILD']}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href={`/child/lessons/${quiz.lesson_id}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:underline mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Lesson
        </Link>

        {/* Quiz Header */}
        <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-card-warm border border-amber-100 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-8 h-8 rounded-full bg-gold-light text-gold flex items-center justify-center text-sm font-bold">
                🏆
              </span>
              <span className="text-xs font-black uppercase tracking-wider text-amber-900">
                Interactive Quiz Challenge
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-ink">{quiz.title}</h1>
            <p className="text-xs sm:text-sm text-ink-light mt-1">
              {quiz.questions.length} questions • Passing score: {quiz.passing_score}% • Bonus: +{quiz.bonus_xp} XP
            </p>
          </div>

          {submissionResult && (
            <div className="text-center sm:text-right bg-cream p-4 rounded-2xl border border-amber-200">
              <div className="text-3xl font-black text-teal">{submissionResult.score}%</div>
              <div className="text-xs font-bold text-ink-light">Your Score</div>
            </div>
          )}
        </div>

        {/* Results Banner (NO HARSH RED!) */}
        {submissionResult && (
          <div
            className={`p-6 rounded-[20px] mb-8 text-center border-2 ${
              submissionResult.passed
                ? 'bg-mint/40 border-teal text-teal'
                : 'bg-gold-light/60 border-gold text-amber-950'
            }`}
          >
            <div className="text-4xl mb-2">{submissionResult.passed ? '🎉' : '⭐'}</div>
            <h2 className="text-2xl font-black mb-1">
              {submissionResult.passed
                ? 'Maa Shaa Allah! You Passed!'
                : 'Great Effort! You are Almost There!'}
            </h2>
            <p className="text-xs sm:text-sm font-semibold max-w-md mx-auto mb-4">
              {submissionResult.passed
                ? `You answered ${submissionResult.correct_count} of ${submissionResult.total_questions} questions correctly and earned +${submissionResult.xp_earned} XP!`
                : `You scored ${submissionResult.score}%. Don't give up! Review the gentle hints below and give it another try to earn your stars!`}
            </p>

            <div className="flex items-center justify-center gap-3">
              {!submissionResult.passed && (
                <button
                  onClick={handleRetry}
                  className="bg-gold hover:bg-amber-500 text-ink font-black py-3 px-6 rounded-xl shadow-bubbly-gold text-xs flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Try Quiz Again</span>
                </button>
              )}
              <Link
                href="/child/dashboard"
                className="bg-teal hover:bg-teal-hover text-white font-extrabold py-3 px-6 rounded-xl shadow-bubbly text-xs flex items-center gap-2"
              >
                <span>Return to My Island</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Questions Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {quiz.questions.map((q, qIndex) => {
            const questionResult = submissionResult?.question_results?.find(
              (r: any) => r.question_id === q.id
            );

            return (
              <div
                key={q.id}
                className="bg-white rounded-[20px] p-6 shadow-card-warm border border-amber-100"
              >
                <div className="flex items-start gap-3 mb-4">
                  <span className="w-7 h-7 rounded-full bg-cream text-teal border border-amber-200 flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                    {qIndex + 1}
                  </span>
                  <h3 className="font-extrabold text-ink text-base sm:text-lg leading-snug">
                    {q.question_text}
                  </h3>
                </div>

                {/* 4 Choices */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selectedAnswers[q.id] === opt;
                    const isCorrectAnswer = questionResult && questionResult.correct_answer === opt;
                    const isWrongAnswer = questionResult && isSelected && !questionResult.is_correct;

                    let btnStyle = 'bg-[#FFFDF7] border-amber-200 text-ink hover:bg-cream';
                    if (isSelected && !submissionResult) {
                      btnStyle = 'bg-teal text-white border-teal shadow-bubbly';
                    } else if (isCorrectAnswer) {
                      btnStyle = 'bg-mint border-teal text-teal font-black shadow-sm';
                    } else if (isWrongAnswer) {
                      // CRITICAL RULE: Warm gold with gentle styling, NO HARSH RED
                      btnStyle = 'bg-gold-light border-gold text-amber-900 font-bold';
                    }

                    return (
                      <button
                        type="button"
                        key={optIdx}
                        onClick={() => handleSelectOption(q.id, opt)}
                        disabled={!!submissionResult}
                        className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-all ${btnStyle}`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{opt}</span>
                          {isCorrectAnswer && <CheckCircle2 className="w-4 h-4 text-teal" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Card after submission */}
                {questionResult && (
                  <div className="mt-3 p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-ink-light flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-ink">Explanation: </span>
                      {questionResult.explanation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {!submissionResult && (
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-teal hover:bg-teal-hover text-white font-black py-4 px-6 rounded-2xl shadow-bubbly text-base transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? 'Checking Answers...' : 'Submit Quiz & Check Stars! ⭐'}
              </button>
            </div>
          )}
        </form>
      </div>
    </RoleGuard>
  );
}
