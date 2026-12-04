import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const quizRes = await query(`SELECT * FROM quizzes WHERE id = $1 OR lesson_id = $1 LIMIT 1`, [params.id]);
    const quiz = quizRes.rows[0];
    if (!quiz) return NextResponse.json({ message: 'Quiz not found' }, { status: 404 });

    const qRes = await query(`SELECT id, quiz_id, question_text, options FROM questions WHERE quiz_id = $1 ORDER BY id ASC`, [quiz.id]);
    quiz.questions = qRes.rows.map((row: any) => ({
      ...row,
      options: typeof row.options === 'string' ? JSON.parse(row.options) : row.options,
    }));

    return NextResponse.json({ quiz });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
