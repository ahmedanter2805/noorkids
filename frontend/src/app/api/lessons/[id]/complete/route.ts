import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== 'CHILD' || !user.child) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const child = user.child;
    const lessonRes = await query(`SELECT * FROM lessons WHERE id = $1 LIMIT 1`, [params.id]);
    const lesson = lessonRes.rows[0];
    if (!lesson) return NextResponse.json({ message: 'Lesson not found' }, { status: 404 });

    const existingProg = await query(
      `SELECT * FROM progress WHERE child_id = $1 AND lesson_id = $2 LIMIT 1`,
      [child.id, lesson.id]
    );

    const isFirstTime = !existingProg.rows[0]?.is_completed;

    if (existingProg.rows.length === 0) {
      await query(
        `INSERT INTO progress (child_id, lesson_id, is_completed, completion_percentage, quiz_failed_pending, created_at, updated_at)
         VALUES ($1, $2, true, 100, false, NOW(), NOW())`,
        [child.id, lesson.id]
      );
    } else {
      await query(
        `UPDATE progress SET is_completed = true, completion_percentage = 100, updated_at = NOW()
         WHERE child_id = $1 AND lesson_id = $2`,
        [child.id, lesson.id]
      );
    }

    let xpEarned = 0;
    if (isFirstTime) {
      xpEarned = lesson.xp_reward || 20;
      const newXp = (child.xp || 0) + xpEarned;
      const newLevel = Math.floor(newXp / 100) + 1;
      await query(`UPDATE children SET xp = $1, level = $2, updated_at = NOW() WHERE id = $3`, [newXp, newLevel, child.id]);
      child.xp = newXp;
      child.level = newLevel;

      // Check XP Badges
      const badgesRes = await query(`SELECT * FROM badges WHERE condition_type = 'XP' AND required_value <= $1`, [newXp]);
      for (const b of badgesRes.rows) {
        await query(
          `INSERT INTO badge_child (child_id, badge_id, unlocked_at, created_at, updated_at)
           VALUES ($1, $2, NOW(), NOW(), NOW()) ON CONFLICT (child_id, badge_id) DO NOTHING`,
          [child.id, b.id]
        );
      }
    }

    return NextResponse.json({
      message: 'Lesson completed successfully! Mabrook! 🎉',
      first_time: isFirstTime,
      xp_awarded: xpEarned,
      progress: { is_completed: true, completion_percentage: 100 },
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
