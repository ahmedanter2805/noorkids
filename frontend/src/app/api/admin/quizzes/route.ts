import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const quizzesRes = await query(
      `SELECT q.id, q.title, q.passing_score, q.bonus_xp, q.lesson_id,
              l.title as lesson_title, lp.title as course_title, lp.category as course_category
       FROM quizzes q
       JOIN lessons l ON l.id = q.lesson_id
       JOIN learning_paths lp ON lp.id = l.learning_path_id
       ORDER BY q.id ASC`
    );

    const quizzes = [];
    for (const q of quizzesRes.rows) {
      const qRes = await query(
        `SELECT id, question_text, options, correct_answer, explanation FROM questions WHERE quiz_id = $1 ORDER BY id ASC`,
        [q.id]
      );
      quizzes.push({
        id: String(q.id),
        title: q.title,
        passingScore: q.passing_score,
        bonusXP: q.bonus_xp,
        lesson: {
          title: q.lesson_title,
          course: {
            title: q.course_title,
            category: q.course_category,
          },
        },
        questions: qRes.rows.map((row: any) => ({
          id: String(row.id),
          questionText: row.question_text,
          options: typeof row.options === 'string' ? JSON.parse(row.options) : row.options,
          correctAnswer: row.correct_answer,
          explanation: row.explanation || '',
        })),
      });
    }

    return NextResponse.json({ quizzes });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { quizId, questionText, options, correctAnswer, explanation } = await req.json();
    if (!quizId || !questionText || !options?.length || !correctAnswer) {
      return NextResponse.json({ message: 'Missing required question fields' }, { status: 400 });
    }

    const res = await query(
      `INSERT INTO questions (quiz_id, question_text, options, correct_answer, explanation, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW()) RETURNING *`,
      [quizId, questionText, JSON.stringify(options), correctAnswer, explanation || '']
    );

    return NextResponse.json({ question: res.rows[0], message: 'Question added successfully' }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
