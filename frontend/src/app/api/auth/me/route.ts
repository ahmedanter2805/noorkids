import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth_helper';

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ message: 'Unauthenticated' }, { status: 401 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      child: user.child,
      parent: user.parent,
    },
  });
}
