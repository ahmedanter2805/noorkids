import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== 'CHILD' || !user.child) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const { answers } = await req.json();
    const child = user.child;

    const quizRes = await query(`SELECT * FROM quizzes WHERE id = $1 OR lesson_id = $1 LIMIT 1`, [params.id]);
    const quiz = quizRes.rows[0];
    if (!quiz) return NextResponse.json({ message: 'Quiz not found' }, { status: 404 });

    const qRes = await query(`SELECT * FROM questions WHERE quiz_id = $1`, [quiz.id]);
    const questions = qRes.rows;

    let correctCount = 0;
    const submittedMap = new Map((answers || []).map((a: any) => [a.question_id, a.answer]));

    const results = questions.map((q) => {
      const userAns = submittedMap.get(q.id);
      const isCorrect = userAns === q.correct_answer;
      if (isCorrect) correctCount++;
      return {
        question_id: q.id,
        question_text: q.question_text,
        user_answer: userAns,
        correct_answer: q.correct_answer,
        is_correct: isCorrect,
        explanation: q.explanation,
      };
    });

    const score = Math.round((correctCount / questions.length) * 100);
    const passed = score >= quiz.passing_score;

    // Update Progress
    await query(
      `INSERT INTO progress (child_id, lesson_id, is_completed, completion_percentage, best_quiz_score, quiz_failed_pending, created_at, updated_at)
       VALUES ($1, $2, false, 0, $3, $4, NOW(), NOW())
       ON CONFLICT (child_id, lesson_id)
       DO UPDATE SET best_quiz_score = GREATEST(COALESCE(progress.best_quiz_score, 0), $3),
                     quiz_failed_pending = $4,
                     updated_at = NOW()`,
      [child.id, quiz.lesson_id, score, !passed]
    );

    let xpEarned = 0;
    if (passed) {
      xpEarned = quiz.bonus_xp || 30;
      const newXp = (child.xp || 0) + xpEarned;
      const newLevel = Math.floor(newXp / 100) + 1;
      await query(`UPDATE children SET xp = $1, level = $2, updated_at = NOW() WHERE id = $3`, [newXp, newLevel, child.id]);
    }

    return NextResponse.json({
      score,
      correct_count: correctCount,
      total_questions: questions.length,
      passed,
      passing_score: quiz.passing_score,
      xp_earned: xpEarned,
      question_results: results,
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
