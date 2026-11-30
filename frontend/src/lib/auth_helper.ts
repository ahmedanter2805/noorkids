import { query } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function getUserFromRequest(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.substring(7);

  // Check personal_access_tokens or user id token
  try {
    // If token is plain numeric id or encoded
    const tokenRes = await query(
      `SELECT tokenable_id as user_id FROM personal_access_tokens WHERE token = $1 OR id::text = $1 LIMIT 1`,
      [token]
    );
    let userId = tokenRes.rows[0]?.user_id;

    if (!userId && token.startsWith('user_')) {
      userId = parseInt(token.replace('user_', ''));
    }

    if (!userId) return null;

    const userRes = await query(`SELECT * FROM users WHERE id = $1 LIMIT 1`, [userId]);
    const user = userRes.rows[0];
    if (!user) return null;

    if (user.role === 'CHILD') {
      const childRes = await query(`SELECT * FROM children WHERE user_id = $1 LIMIT 1`, [user.id]);
      user.child = childRes.rows[0] || null;
    } else if (user.role === 'PARENT') {
      const parentRes = await query(`SELECT * FROM parent_profiles WHERE user_id = $1 LIMIT 1`, [user.id]);
      user.parent = parentRes.rows[0] || null;
    }

    return user;
  } catch (err) {
    console.error('Auth error', err);
    return null;
  }
}
