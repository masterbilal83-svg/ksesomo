import { NextRequest, NextResponse } from 'next/server';
import {
  getAuthenticatedUser,
  revokeAllUserSessions,
  SESSION_COOKIE_NAME,
  verifySameOriginCsrf,
} from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  if (!(await verifySameOriginCsrf(req))) {
    return NextResponse.json({ error: 'CSRF_ORIGIN_MISMATCH' }, { status: 403 });
  }
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }
  await revokeAllUserSessions(user.id);
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    path: '/',
    maxAge: 0,
  });
  return response;
}
