import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth_helper';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== 'PARENT' || !user.parent) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('photo') as File | null;
    const consent = formData.get('photo_consent') === '1' || formData.get('photo_consent') === 'true';

    if (!file || !consent) {
      return NextResponse.json({ message: 'Photo file and parental consent are required' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = file.type || 'image/jpeg';
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const updated = await query(
      `UPDATE children SET photo_path = $1, photo_consent = true, updated_at = NOW()
       WHERE id = $2 AND parent_profile_id = $3 RETURNING *`,
      [dataUrl, params.id, user.parent.id]
    );

    if (updated.rows.length === 0) {
      return NextResponse.json({ message: 'Child not found' }, { status: 404 });
    }

    return NextResponse.json({
      message: 'Child photo uploaded successfully with parental consent!',
      photo_path: dataUrl,
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== 'PARENT' || !user.parent) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    await query(
      `UPDATE children SET photo_path = NULL, photo_consent = false, updated_at = NOW()
       WHERE id = $1 AND parent_profile_id = $2`,
      [params.id, user.parent.id]
    );

    return NextResponse.json({ message: 'Child photo removed successfully' });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
