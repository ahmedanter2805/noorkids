import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== 'PARENT' || !user.parent) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const cRes = await query(
      `SELECT c.*, u.full_name, u.email FROM children c
       JOIN users u ON u.id = c.user_id
       WHERE c.id = $1 AND c.parent_profile_id = $2 LIMIT 1`,
      [params.id, user.parent.id]
    );
    const child = cRes.rows[0];
    if (!child) return NextResponse.json({ message: 'Child not found' }, { status: 404 });

    const pathsRes = await query(`SELECT * FROM learning_paths WHERE is_published = true`);
    const paths = pathsRes.rows;
    const pathProgress = [];

    for (const p of paths) {
      const totalLessons = await query(`SELECT id FROM lessons WHERE learning_path_id = $1`, [p.id]);
      const completed = await query(
        `SELECT COUNT(*) as cnt FROM progress WHERE child_id = $1 AND lesson_id = ANY($2::bigint[]) AND is_completed = true`,
        [child.id, totalLessons.rows.map((r: any) => r.id)]
      );
      const total = totalLessons.rows.length;
      const comp = parseInt(completed.rows[0]?.cnt || '0');
      pathProgress.push({
        path_id: p.id,
        title: p.title,
        icon: p.icon,
        total_lessons: total,
        completed_lessons: comp,
        progress_percentage: total > 0 ? Math.round((comp / total) * 100) : 0,
      });
    }

    const recProgRes = await query(
      `SELECT p.*, l.title as lesson_title, lp.title as path_title
       FROM progress p
       JOIN lessons l ON l.id = p.lesson_id
       JOIN learning_paths lp ON lp.id = l.learning_path_id
       WHERE p.child_id = $1 ORDER BY p.updated_at DESC LIMIT 10`,
      [child.id]
    );

    const unlockedBadgesRes = await query(
      `SELECT b.*, bc.unlocked_at FROM badges b
       JOIN badge_child bc ON bc.badge_id = b.id
       WHERE bc.child_id = $1 ORDER BY bc.unlocked_at DESC`,
      [child.id]
    );

    return NextResponse.json({
      child,
      path_progress: pathProgress,
      recent_progress: recProgRes.rows.map((r: any) => ({
        ...r,
        lesson: { title: r.lesson_title, learning_path: { title: r.path_title } },
      })),
      unlocked_badges: unlockedBadgesRes.rows,
      smart_next_lesson: null,
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
