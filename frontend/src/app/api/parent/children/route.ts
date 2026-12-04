import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== 'PARENT' || !user.parent) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const { full_name, email, password, age, avatar } = await req.json();
    if (!full_name || !email || !password) {
      return NextResponse.json({ message: 'Name, email, and password are required' }, { status: 400 });
    }

    const existing = await query(`SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`, [email.trim()]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ message: 'Email is already registered' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRes = await query(
      `INSERT INTO users (full_name, email, password, role, created_at, updated_at)
       VALUES ($1, $2, $3, 'CHILD', NOW(), NOW()) RETURNING *`,
      [full_name.trim(), email.trim().toLowerCase(), hashedPassword]
    );
    const newUser = userRes.rows[0];

    const childRes = await query(
      `INSERT INTO children (user_id, parent_profile_id, age, avatar, xp, level, streak, photo_consent, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 0, 1, 1, false, NOW(), NOW()) RETURNING *`,
      [newUser.id, user.parent.id, Number(age) || 7, avatar || '👦']
    );

    return NextResponse.json({
      message: 'Child account created successfully!',
      child: {
        ...childRes.rows[0],
        full_name: newUser.full_name,
        email: newUser.email,
      },
    }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
