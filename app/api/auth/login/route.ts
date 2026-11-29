import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import { verifyPassword } from '@/lib/auth/crypto';
import { buildSessionCookieOptions, createServerSession, verifySameOriginCsrf } from '@/lib/auth/session';
import { checkRateLimit } from '@/lib/security/rate-limit';

const LoginSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(1).max(128),
});

export async function POST(req: NextRequest) {
  if (!(await verifySameOriginCsrf(req))) {
    return NextResponse.json({ error: 'CSRF_ORIGIN_MISMATCH' }, { status: 403 });
  }

  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const rate = checkRateLimit(`login:${clientIp}`, 15, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'RATE_LIMIT_EXCEEDED' }, { status: 429 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json(
      {
        error: 'DATABASE_UNAVAILABLE',
        message: 'PostgreSQL (NETLIFY_DATABASE_URL or DATABASE_URL) must be configured for authentication.',
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 400 });
  }

  const emailNormalized = parsed.data.email.trim().toLowerCase();

  try {
    const user = await prisma.user.findUnique({
      where: { email: emailNormalized },
      include: { profiles: { select: { username: true }, take: 1 } },
    });

    if (!user || user.status === 'SUSPENDED') {
      return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
    }

    const { rawToken, expiresAt } = await createServerSession(
      user.id,
      req.headers.get('user-agent')
    );

    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          preferredLocale: user.preferredLocale,
          username: user.profiles[0]?.username ?? null,
        },
      },
      { status: 200 }
    );
    response.cookies.set({ ...buildSessionCookieOptions(expiresAt), value: rawToken });
    return response;
  } catch {
    return NextResponse.json({ error: 'LOGIN_FAILED' }, { status: 500 });
  }
}
