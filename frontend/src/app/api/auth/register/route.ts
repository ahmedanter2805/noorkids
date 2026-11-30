import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  try {
    const { full_name, email, password, role, age, phone_number } = await req.json();

    const existing = await query(`SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`, [email]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ message: 'Email already registered' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRes = await query(
      `INSERT INTO users (full_name, email, password, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW()) RETURNING *`,
      [full_name, email.toLowerCase(), hashedPassword, role || 'CHILD']
    );
    const user = userRes.rows[0];

    let childData = null;
    let parentData = null;

    if (user.role === 'CHILD') {
      const cRes = await query(
        `INSERT INTO children (user_id, age, avatar, xp, level, streak, photo_consent, created_at, updated_at)
         VALUES ($1, $2, '👦', 0, 1, 1, false, NOW(), NOW()) RETURNING *`,
        [user.id, age || 8]
      );
      childData = cRes.rows[0];
    } else if (user.role === 'PARENT') {
      const pRes = await query(
        `INSERT INTO parent_profiles (user_id, phone_number, created_at, updated_at)
         VALUES ($1, $2, NOW(), NOW()) RETURNING *`,
        [user.id, phone_number || null]
      );
      parentData = pRes.rows[0];
    }

    const token = `user_${user.id}_${Date.now()}`;

    return NextResponse.json({
      message: 'Account registered successfully',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        child: childData,
        parent: parentData,
      },
    }, { status: 201 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ message: err.message || 'Server error' }, { status: 500 });
  }
}
