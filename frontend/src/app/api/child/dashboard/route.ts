import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== 'CHILD' || !user.child) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const child = user.child;

    // Badges
    const badgesRes = await query(
      `SELECT b.*, bc.unlocked_at FROM badges b
       JOIN badge_child bc ON bc.badge_id = b.id
       WHERE bc.child_id = $1`,
      [child.id]
    );

    // Smart Next Recommendation
    // 1: Failed quiz pending
    const failedRes = await query(
      `SELECT p.*, l.id as lesson_id, l.title as lesson_title, l.xp_reward, lp.title as path_title, lp.icon as path_icon
       FROM progress p
       JOIN lessons l ON l.id = p.lesson_id
       JOIN learning_paths lp ON lp.id = l.learning_path_id
       WHERE p.child_id = $1 AND p.quiz_failed_pending = true LIMIT 1`,
      [child.id]
    );

    let smartNext = null;
    if (failedRes.rows.length > 0) {
      const f = failedRes.rows[0];
      smartNext = {
        lesson: { id: f.lesson_id, title: f.lesson_title, xp_reward: f.xp_reward },
        path: { title: f.path_title, icon: f.path_icon },
        reason: 'quiz_retry',
        message: 'You were so close on this quiz! Give it another try to earn your stars! ⭐',
      };
    } else {
      // Find first incomplete lesson
      const incRes = await query(
        `SELECT l.id, l.title, l.xp_reward, lp.title as path_title, lp.icon as path_icon
         FROM lessons l
         JOIN learning_paths lp ON lp.id = l.learning_path_id
         LEFT JOIN progress p ON p.lesson_id = l.id AND p.child_id = $1 AND p.is_completed = true
         WHERE p.id IS NULL AND lp.is_published = true
         ORDER BY lp.id ASC, l.order_index ASC LIMIT 1`,
        [child.id]
      );
      if (incRes.rows.length > 0) {
        const inc = incRes.rows[0];
        smartNext = {
          lesson: { id: inc.id, title: inc.title, xp_reward: inc.xp_reward },
          path: { title: inc.path_title, icon: inc.path_icon },
          reason: 'next_lesson',
          message: `Continue your sacred journey in ${inc.path_title}! ✨`,
        };
      }
    }

    return NextResponse.json({
      child: {
        id: child.id,
        full_name: user.full_name,
        age: child.age,
        avatar: child.avatar,
        photo_path: child.photo_path,
        photo_consent: child.photo_consent,
        xp: child.xp,
        level: child.level,
        streak: child.streak,
      },
      smart_next_lesson: smartNext,
      unlocked_badges: badgesRes.rows,
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
