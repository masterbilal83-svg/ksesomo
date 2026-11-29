import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import { hashPassword, verifyPassword } from '@/lib/auth/crypto';
import {
  buildSessionCookieOptions,
  createServerSession,
  getAuthenticatedUser,
  revokeAllUserSessions,
  verifySameOriginCsrf,
} from '@/lib/auth/session';
import { checkRateLimit } from '@/lib/security/rate-limit';

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(10).max(128),
});

export async function POST(req: NextRequest) {
  if (!(await verifySameOriginCsrf(req))) {
    return NextResponse.json({ error: 'CSRF_ORIGIN_MISMATCH' }, { status: 403 });
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const rate = checkRateLimit(`pwd:${user.id}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'RATE_LIMIT_EXCEEDED' }, { status: 429 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = ChangePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, passwordHash: true },
  });
  if (!record) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const valid = await verifyPassword(parsed.data.currentPassword, record.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: 'INVALID_CURRENT_PASSWORD' }, { status: 401 });
  }

  const nextHash = await hashPassword(parsed.data.newPassword);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: nextHash },
  });

  // Revoke prior sessions and issue a fresh session cookie so active user stays signed in securely.
  await revokeAllUserSessions(user.id);
  const { rawToken, expiresAt } = await createServerSession(
    user.id,
    req.headers.get('user-agent')
  );

  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set({ ...buildSessionCookieOptions(expiresAt), value: rawToken });
  return response;
}
