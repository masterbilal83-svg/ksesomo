import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import { hashPassword } from '@/lib/auth/crypto';
import { buildSessionCookieOptions, createServerSession, verifySameOriginCsrf } from '@/lib/auth/session';
import { validateUsername } from '@/lib/validation/username';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { createDefaultProfileDraft } from '@/lib/templates/catalog';

const RegisterSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(10).max(128),
  username: z.string().min(3).max(30),
  preferredLocale: z.enum(['en', 'ar']).default('en'),
  isMinorProtected: z.boolean().optional().default(false),
  referralCode: z.string().max(32).optional(),
});

export async function POST(req: NextRequest) {
  if (!(await verifySameOriginCsrf(req))) {
    return NextResponse.json({ error: 'CSRF_ORIGIN_MISMATCH' }, { status: 403 });
  }

  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const rate = checkRateLimit(`register:${clientIp}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'RATE_LIMIT_EXCEEDED' }, { status: 429 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json(
      {
        error: 'DATABASE_UNAVAILABLE',
        message: 'PostgreSQL (NETLIFY_DATABASE_URL or DATABASE_URL) must be configured before registering accounts.',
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

  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const usernameCheck = validateUsername(parsed.data.username);
  if (!usernameCheck.valid) {
    return NextResponse.json(
      { error: 'INVALID_USERNAME', code: usernameCheck.errorCode },
      { status: 400 }
    );
  }

  const emailNormalized = parsed.data.email.trim().toLowerCase();

  try {
    const existingEmail = await prisma.user.findUnique({ where: { email: emailNormalized } });
    if (existingEmail) {
      return NextResponse.json({ error: 'EMAIL_ALREADY_REGISTERED' }, { status: 409 });
    }

    const existingUsername = await prisma.profile.findUnique({
      where: { usernameNormalized: usernameCheck.normalized },
    });
    if (existingUsername) {
      return NextResponse.json({ error: 'USERNAME_TAKEN' }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const starterDraft = createDefaultProfileDraft('minimal-personal');

    const createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: emailNormalized,
          passwordHash,
          preferredLocale: parsed.data.preferredLocale,
          isMinorProtected: parsed.data.isMinorProtected,
        },
      });

      const profile = await tx.profile.create({
        data: {
          userId: user.id,
          username: usernameCheck.normalized,
          usernameNormalized: usernameCheck.normalized,
          templateSlug: 'minimal-personal',
          visibility: 'PRIVATE',
          exploreOptIn: false,
          themeOverridesJson: JSON.parse(JSON.stringify(starterDraft.tokens)),
        },
      });

      await tx.profileLocalization.createMany({
        data: [
          {
            profileId: profile.id,
            locale: 'en',
            displayName: usernameCheck.normalized,
            headline: '',
            bio: '',
          },
          {
            profileId: profile.id,
            locale: 'ar',
            displayName: usernameCheck.normalized,
            headline: '',
            bio: '',
          },
        ],
      });

      if (parsed.data.referralCode) {
        const refCode = await tx.referralCode.findUnique({
          where: { code: parsed.data.referralCode.trim().toUpperCase() },
        });
        if (refCode && refCode.isActive && refCode.userId !== user.id) {
          await tx.referralAttribution.create({
            data: {
              referralCodeId: refCode.id,
              referrerUserId: refCode.userId,
              referredUserId: user.id,
            },
          });
        }
      }

      return user;
    });

    const { rawToken, expiresAt } = await createServerSession(
      createdUser.id,
      req.headers.get('user-agent')
    );

    const response = NextResponse.json(
      {
        user: {
          id: createdUser.id,
          email: createdUser.email,
          role: createdUser.role,
          preferredLocale: createdUser.preferredLocale,
          username: usernameCheck.normalized,
        },
      },
      { status: 201 }
    );
    response.cookies.set({ ...buildSessionCookieOptions(expiresAt), value: rawToken });
    return response;
  } catch {
    return NextResponse.json({ error: 'REGISTRATION_FAILED' }, { status: 500 });
  }
}
