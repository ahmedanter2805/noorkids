import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    const childId = user?.child?.id;

    const pathsRes = await query(`SELECT * FROM learning_paths WHERE is_published = true ORDER BY id ASC`);
    const paths = pathsRes.rows;

    for (const p of paths) {
      const lessonsRes = await query(`SELECT id FROM lessons WHERE learning_path_id = $1`, [p.id]);
      p.lessons_count = lessonsRes.rows.length;

      if (childId) {
        const completedRes = await query(
          `SELECT COUNT(*) as count FROM progress WHERE child_id = $1 AND lesson_id = ANY($2::bigint[]) AND is_completed = true`,
          [childId, lessonsRes.rows.map((r: any) => r.id)]
        );
        p.completed_lessons_count = parseInt(completedRes.rows[0]?.count || '0');
        p.progress_percentage = p.lessons_count > 0 ? Math.round((p.completed_lessons_count / p.lessons_count) * 100) : 0;
      } else {
        p.completed_lessons_count = 0;
        p.progress_percentage = 0;
      }
    }

    return NextResponse.json({ paths });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ message: err.message || 'Error fetching paths' }, { status: 500 });
  }
}
