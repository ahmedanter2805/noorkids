import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromRequest(req);
    const childId = user?.child?.id;

    const pathRes = await query(`SELECT * FROM learning_paths WHERE id = $1 LIMIT 1`, [params.id]);
    const path = pathRes.rows[0];
    if (!path) return NextResponse.json({ message: 'Path not found' }, { status: 404 });

    const lessonsRes = await query(
      `SELECT * FROM lessons WHERE learning_path_id = $1 ORDER BY order_index ASC`,
      [path.id]
    );
    const lessons = lessonsRes.rows;

    let completedCount = 0;

    for (const l of lessons) {
      const quizRes = await query(`SELECT id, title, passing_score, bonus_xp FROM quizzes WHERE lesson_id = $1 LIMIT 1`, [l.id]);
      l.quiz = quizRes.rows[0] || null;

      if (childId) {
        const progRes = await query(
          `SELECT * FROM progress WHERE child_id = $1 AND lesson_id = $2 LIMIT 1`,
          [childId, l.id]
        );
        l.progress = progRes.rows[0] || null;
        if (l.progress?.is_completed) completedCount++;
      } else {
        l.progress = null;
      }
    }

    path.lessons = lessons;
    path.lessons_count = lessons.length;
    path.completed_lessons_count = completedCount;
    path.progress_percentage = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

    return NextResponse.json({ path });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
