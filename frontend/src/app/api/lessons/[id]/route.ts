import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromRequest(req);
    const childId = user?.child?.id;

    const lessonRes = await query(`SELECT * FROM lessons WHERE id = $1 LIMIT 1`, [params.id]);
    const lesson = lessonRes.rows[0];
    if (!lesson) return NextResponse.json({ message: 'Lesson not found' }, { status: 404 });

    const pathRes = await query(`SELECT * FROM learning_paths WHERE id = $1 LIMIT 1`, [lesson.learning_path_id]);
    lesson.learning_path = pathRes.rows[0] || null;

    const quizRes = await query(`SELECT id, title, passing_score, bonus_xp FROM quizzes WHERE lesson_id = $1 LIMIT 1`, [lesson.id]);
    lesson.quiz = quizRes.rows[0] || null;

    if (childId) {
      const progRes = await query(`SELECT * FROM progress WHERE child_id = $1 AND lesson_id = $2 LIMIT 1`, [childId, lesson.id]);
      lesson.progress = progRes.rows[0] || null;
    } else {
      lesson.progress = null;
    }

    return NextResponse.json({ lesson });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
