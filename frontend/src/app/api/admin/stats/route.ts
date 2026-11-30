import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const [u, c, lp, l, prog, rec, qz, b] = await Promise.all([
      query(`SELECT COUNT(*) as count FROM users`),
      query(`SELECT COUNT(*) as count FROM children`),
      query(`SELECT COUNT(*) as count FROM learning_paths`),
      query(`SELECT COUNT(*) as count FROM lessons`),
      query(`SELECT COUNT(*) as count FROM progress WHERE is_completed = true`),
      query(`SELECT COUNT(*) as count FROM recitation_attempts`),
      query(`SELECT COUNT(*) as count FROM quizzes`),
      query(`SELECT COUNT(*) as count FROM badges`),
    ]);

    return NextResponse.json({
      stats: {
        total_users: parseInt(u.rows[0].count),
        total_children: parseInt(c.rows[0].count),
        total_learning_paths: parseInt(lp.rows[0].count),
        total_lessons: parseInt(l.rows[0].count),
        total_completions: parseInt(prog.rows[0].count),
        total_recitations: parseInt(rec.rows[0].count),
        total_quizzes: parseInt(qz.rows[0].count),
        total_badges: parseInt(b.rows[0].count),
      },
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
