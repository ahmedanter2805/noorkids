import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== 'CHILD' || !user.child) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const { lesson_id, score, transcript } = await req.json();
    const child = user.child;

    const attemptRes = await query(
      `INSERT INTO recitation_attempts (child_id, lesson_id, score, transcript, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW()) RETURNING *`,
      [child.id, lesson_id, score, transcript || null]
    );

    const xpEarned = Math.round((score / 100) * 30);
    const newXp = (child.xp || 0) + xpEarned;
    const newLevel = Math.floor(newXp / 100) + 1;
    await query(`UPDATE children SET xp = $1, level = $2, updated_at = NOW() WHERE id = $3`, [newXp, newLevel, child.id]);

    if (score >= 60) {
      const bRes = await query(`SELECT id FROM badges WHERE name = 'Young Reciter' LIMIT 1`);
      if (bRes.rows.length > 0) {
        await query(
          `INSERT INTO badge_child (child_id, badge_id, unlocked_at, created_at, updated_at)
           VALUES ($1, $2, NOW(), NOW(), NOW()) ON CONFLICT (child_id, badge_id) DO NOTHING`,
          [child.id, bRes.rows[0].id]
        );
      }
    }

    return NextResponse.json({
      message: 'Recitation attempt recorded! Maa Shaa Allah! 🌟',
      attempt: attemptRes.rows[0],
      xp_earned: xpEarned,
    }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
