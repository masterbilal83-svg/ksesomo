import { NextRequest, NextResponse } from 'next/server';
import {
  getAuthenticatedUser,
  revokeAllUserSessions,
  SESSION_COOKIE_NAME,
  verifySameOriginCsrf,
} from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  if (!(await verifySameOriginCsrf(req))) {
    return NextResponse.json({ error: 'CSRF_ORIGIN_MISMATCH' }, { status: 403 });
  }
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: {
        status: 'PENDING_DELETION',
        deletionRequestedAt: new Date(),
      },
    });
    await tx.profile.updateMany({
      where: { userId: user.id },
      data: { visibility: 'PRIVATE', exploreOptIn: false },
    });
  });

  await revokeAllUserSessions(user.id);
  const res = NextResponse.json({ ok: true, status: 'PENDING_DELETION' }, { status: 200 });
  res.cookies.set({ name: SESSION_COOKIE_NAME, value: '', path: '/', maxAge: 0 });
  return res;
}
