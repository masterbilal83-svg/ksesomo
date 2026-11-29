import { cookies, headers } from 'next/headers';
import { NextRequest } from 'next/server';
import { getPrisma } from '../db';
import { generateOpaqueToken, hashToken } from './crypto';
import type { PlanCode } from '../plans/entitlements';

export const SESSION_COOKIE_NAME = 'framekit_session';
const SESSION_TTL_DAYS = 14;

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'USER' | 'MODERATOR' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED' | 'PENDING_DELETION';
  preferredLocale: 'en' | 'ar';
  planCode: PlanCode;
  isMinorProtected: boolean;
}

export async function createServerSession(
  userId: string,
  userAgent?: string | null,
  ipHash?: string | null
): Promise<{ rawToken: string; expiresAt: Date }> {
  const prisma = getPrisma();
  if (!prisma) {
    throw new Error('DATABASE_UNAVAILABLE');
  }

  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.userSession.create({
    data: {
      userId,
      tokenHash,
      userAgent: userAgent ? userAgent.slice(0, 500) : null,
      ipHash: ipHash || null,
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

export function buildSessionCookieOptions(expiresAt: Date) {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax' as const,
    path: '/',
    expires: expiresAt,
  };
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const prisma = getPrisma();
  if (!prisma) return null;

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  let tokenHash: string;
  try {
    tokenHash = hashToken(rawToken);
  } catch {
    return null;
  }

  const session = await prisma.userSession.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          subscriptions: {
            where: { status: 'ACTIVE' },
            include: { plan: true },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      },
    },
  });

  if (!session || session.revokedAt || session.expiresAt <= new Date()) {
    return null;
  }

  if (session.user.status === 'SUSPENDED') {
    return null;
  }

  const activePlan = session.user.subscriptions[0]?.plan.code;
  const planCode: PlanCode =
    activePlan === 'PRO' ? 'PRO' : activePlan === 'PLUS' ? 'PLUS' : 'FREE';

  return {
    id: session.user.id,
    email: session.user.email,
    role: session.user.role,
    status: session.user.status,
    preferredLocale: session.user.preferredLocale === 'ar' ? 'ar' : 'en',
    planCode,
    isMinorProtected: session.user.isMinorProtected,
  };
}

export async function revokeCurrentSession(): Promise<void> {
  const prisma = getPrisma();
  if (!prisma) return;
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return;
  const tokenHash = hashToken(rawToken);
  await prisma.userSession.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  const prisma = getPrisma();
  if (!prisma) return;
  await prisma.userSession.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/**
 * Verifies same-origin for cookie-authenticated state-changing requests.
 */
export async function verifySameOriginCsrf(req?: NextRequest): Promise<boolean> {
  const hdrs = req ? req.headers : await headers();
  const origin = hdrs.get('origin');
  const host = hdrs.get('x-forwarded-host') || hdrs.get('host');
  if (!origin) {
    return hdrs.get('sec-fetch-site') === 'same-origin';
  }
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}
