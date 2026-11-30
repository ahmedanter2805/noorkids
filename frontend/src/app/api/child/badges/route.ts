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
    const allBadgesRes = await query(`SELECT * FROM badges ORDER BY id ASC`);
    const allBadges = allBadgesRes.rows;

    const unlockedRes = await query(`SELECT badge_id FROM badge_child WHERE child_id = $1`, [child.id]);
    const unlockedIds = new Set(unlockedRes.rows.map((r: any) => r.badge_id));

    const badges = allBadges.map((b) => {
      const isUnlocked = unlockedIds.has(b.id);
      let currentValue = 0;
      if (isUnlocked) {
        currentValue = b.required_value;
      } else if (b.condition_type === 'XP') {
        currentValue = Math.min(child.xp || 0, b.required_value);
      }

      return {
        ...b,
        is_unlocked: isUnlocked,
        current_value: currentValue,
        progress_percentage: b.required_value > 0
          ? Math.min(100, Math.round((currentValue / b.required_value) * 100))
          : (isUnlocked ? 100 : 0),
      };
    });

    return NextResponse.json({ badges });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
