import { NextRequest, NextResponse } from 'next/server';
import {
  revokeCurrentSession,
  SESSION_COOKIE_NAME,
  verifySameOriginCsrf,
} from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  if (!(await verifySameOriginCsrf(req))) {
    return NextResponse.json({ error: 'CSRF_ORIGIN_MISMATCH' }, { status: 403 });
  }

  await revokeCurrentSession();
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
