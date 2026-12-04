import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const badgesRes = await query(`SELECT * FROM badges ORDER BY id ASC`);
    const badges = [];

    for (const b of badgesRes.rows) {
      const cntRes = await query(`SELECT COUNT(*) as cnt FROM badge_child WHERE badge_id = $1`, [b.id]);
      badges.push({
        id: String(b.id),
        name: b.name,
        description: b.description,
        icon: b.icon,
        requiredXP: b.required_value || 0,
        categoryCondition: b.condition_type || null,
        _count: {
          children: parseInt(cntRes.rows[0]?.cnt || '0'),
        },
      });
    }

    return NextResponse.json({ badges });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, description, icon, requiredXP, categoryCondition } = await req.json();
    if (!name || !description) {
      return NextResponse.json({ message: 'Name and description are required' }, { status: 400 });
    }

    const res = await query(
      `INSERT INTO badges (name, description, icon, required_value, condition_type, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW()) RETURNING *`,
      [name, description, icon || 'Award', Number(requiredXP) || 50, categoryCondition || 'XP']
    );

    return NextResponse.json({ badge: res.rows[0], message: 'Badge created successfully' }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
