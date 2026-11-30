import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== 'PARENT' || !user.parent) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const childrenRes = await query(
      `SELECT c.*, u.full_name, u.email FROM children c
       JOIN users u ON u.id = c.user_id
       WHERE c.parent_profile_id = $1`,
      [user.parent.id]
    );

    const children = childrenRes.rows;

    for (const c of children) {
      const bCount = await query(`SELECT COUNT(*) as cnt FROM badge_child WHERE child_id = $1`, [c.id]);
      c.unlocked_badges_count = parseInt(bCount.rows[0]?.cnt || '0');
    }

    return NextResponse.json({
      parent: {
        id: user.parent.id,
        full_name: user.full_name,
        email: user.email,
        phone_number: user.parent.phone_number,
      },
      children,
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
