import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const res = await query(`SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC`);
    const users = res.rows;

    for (const u of users) {
      if (u.role === 'CHILD') {
        const cRes = await query(`SELECT age, avatar, xp, level, streak FROM children WHERE user_id = $1 LIMIT 1`, [u.id]);
        u.child = cRes.rows[0] || null;
      } else if (u.role === 'PARENT') {
        const pRes = await query(`SELECT phone_number FROM parent_profiles WHERE user_id = $1 LIMIT 1`, [u.id]);
        u.parent_profile = pRes.rows[0] || null;
      }
    }

    return NextResponse.json({ users });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
