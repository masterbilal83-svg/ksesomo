import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUser, verifySameOriginCsrf } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import { generateOpaqueToken } from '@/lib/auth/crypto';
import { getPlanQuotas } from '@/lib/plans/entitlements';
import { validateCustomDomainHostname } from '@/lib/validation/security';

const DomainSchema = z.object({
  hostname: z.string().min(3).max(253),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });

  const domains = await prisma.customDomain.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ domains }, { status: 200 });
}

export async function POST(req: NextRequest) {
  if (!(await verifySameOriginCsrf(req))) {
    return NextResponse.json({ error: 'CSRF_ORIGIN_MISMATCH' }, { status: 403 });
  }
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const quotas = getPlanQuotas(user.planCode);
  if (!quotas.customDomainAllowed) {
    return NextResponse.json({ error: 'PRO_PLAN_REQUIRED' }, { status: 403 });
  }

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = DomainSchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 });

  const hostname = validateCustomDomainHostname(parsed.data.hostname);
  if (!hostname) {
    return NextResponse.json({ error: 'INVALID_HOSTNAME' }, { status: 400 });
  }

  const profile = await prisma.profile.findFirst({ where: { userId: user.id } });
  if (!profile) return NextResponse.json({ error: 'PROFILE_NOT_FOUND' }, { status: 404 });

  try {
    const domain = await prisma.customDomain.create({
      data: {
        userId: user.id,
        profileId: profile.id,
        hostname,
        verificationToken: `framekit-verify=${generateOpaqueToken(12)}`,
        status: 'PENDING_VERIFICATION',
      },
    });
    return NextResponse.json({ domain }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'DOMAIN_ALREADY_REGISTERED' }, { status: 409 });
  }
}
