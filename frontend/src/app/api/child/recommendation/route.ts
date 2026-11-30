import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== 'CHILD') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // Get the child record
    const childRes = await query(`SELECT * FROM children WHERE user_id = $1 LIMIT 1`, [user.id]);
    const child = childRes.rows[0];
    if (!child) return NextResponse.json({ message: 'Child not found' }, { status: 404 });

    // 1. First priority: lesson with quiz_failed_pending = true
    const failedRes = await query(
      `SELECT p.*, l.title as lesson_title, l.id as lesson_id, lp.title as path_title, lp.id as path_id
       FROM progress p
       JOIN lessons l ON p.lesson_id = l.id
       JOIN learning_paths lp ON l.learning_path_id = lp.id
       WHERE p.child_id = $1 AND p.quiz_failed_pending = true
       ORDER BY p.updated_at DESC LIMIT 1`,
      [child.id]
    );

    if (failedRes.rows.length > 0) {
      const row = failedRes.rows[0];
      return NextResponse.json({
        lesson_id: row.lesson_id,
        lesson_title: row.lesson_title,
        path_id: row.path_id,
        path_title: row.path_title,
        reason: 'You were so close last time! Try the quiz again — you can do it! 🌟',
        type: 'retry_quiz',
      });
    }

    // 2. Second priority: next unfinished lesson in lowest-completion path
    const nextRes = await query(
      `SELECT l.id as lesson_id, l.title as lesson_title, lp.id as path_id, lp.title as path_title,
              COALESCE(p.completion_percentage, 0) as completion
       FROM lessons l
       JOIN learning_paths lp ON l.learning_path_id = lp.id
       LEFT JOIN progress p ON p.lesson_id = l.id AND p.child_id = $1
       WHERE lp.is_published = true AND (p.is_completed IS NULL OR p.is_completed = false)
       ORDER BY completion ASC, l.order_index ASC
       LIMIT 1`,
      [child.id]
    );

    if (nextRes.rows.length > 0) {
      const row = nextRes.rows[0];
      return NextResponse.json({
        lesson_id: row.lesson_id,
        lesson_title: row.lesson_title,
        path_id: row.path_id,
        path_title: row.path_title,
        reason: `Keep going! "${row.path_title}" is waiting for you. 📖`,
        type: 'next_lesson',
      });
    }

    return NextResponse.json({ message: 'All lessons completed! You are amazing! 🏆' }, { status: 200 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ message: err.message || 'Server error' }, { status: 500 });
  }
}
