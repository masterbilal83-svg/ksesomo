import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import { getAuthenticatedUser, verifySameOriginCsrf } from '@/lib/auth/session';
import { sanitizePlainText } from '@/lib/validation/security';
import { checkRateLimit } from '@/lib/security/rate-limit';

const ReportSchema = z.object({
  username: z.string().min(3).max(30),
  dropSlug: z.string().max(80).optional(),
  reason: z.enum(['spam', 'impersonation', 'harassment', 'unsafe_link', 'other']),
  details: z.string().max(1000).optional().default(''),
});

export async function POST(req: NextRequest) {
  if (!(await verifySameOriginCsrf(req))) {
    return NextResponse.json({ error: 'CSRF_ORIGIN_MISMATCH' }, { status: 403 });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const rate = checkRateLimit(`report:${ip}`, 5, 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'RATE_LIMIT_EXCEEDED' }, { status: 429 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = ReportSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json(
      {
        error: 'DATABASE_UNAVAILABLE',
        message: 'Report submission requires a connected PostgreSQL database.',
      },
      { status: 503 }
    );
  }

  const user = await getAuthenticatedUser();
  const profile = await prisma.profile.findUnique({
    where: { usernameNormalized: parsed.data.username.trim().toLowerCase() },
    select: { id: true },
  });

  let dropId: string | null = null;
  if (profile && parsed.data.dropSlug) {
    const drop = await prisma.drop.findUnique({
      where: { profileId_slug: { profileId: profile.id, slug: parsed.data.dropSlug } },
      select: { id: true },
    });
    dropId = drop?.id ?? null;
  }

  const report = await prisma.supportReport.create({
    data: {
      profileId: profile?.id ?? null,
      dropId,
      submitterUserId: user?.id ?? null,
      reason: parsed.data.reason,
      details: sanitizePlainText(parsed.data.details, 1000),
    },
  });

  return NextResponse.json({ ok: true, reportId: report.id }, { status: 201 });
}
