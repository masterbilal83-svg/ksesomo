import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUser, verifySameOriginCsrf } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }
  if (user.role !== 'ADMIN' && user.role !== 'MODERATOR') {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });
  }

  const [usersCount, profilesCount, publishedCount, dropsCount, activeSubsCount, openReports, auditLogs] =
    await Promise.all([
      prisma.user.count(),
      prisma.profile.count(),
      prisma.profile.count({ where: { visibility: 'PUBLIC' } }),
      prisma.drop.count(),
      prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      prisma.supportReport.findMany({
        orderBy: { createdAt: 'desc' },
        take: 25,
        include: { profile: { select: { username: true } } },
      }),
      prisma.adminAuditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 25,
      }),
    ]);

  return NextResponse.json(
    {
      metrics: {
        usersCount,
        profilesCount,
        publishedCount,
        dropsCount,
        activeSubsCount,
      },
      openReports,
      auditLogs,
    },
    { status: 200 }
  );
}

const ActionSchema = z.object({
  reportId: z.string().uuid(),
  status: z.enum(['UNDER_REVIEW', 'ACTION_TAKEN', 'DISMISSED']),
  unpublishProfile: z.boolean().optional().default(false),
  resolutionNote: z.string().max(500).optional().default(''),
});

export async function POST(req: NextRequest) {
  if (!(await verifySameOriginCsrf(req))) {
    return NextResponse.json({ error: 'CSRF_ORIGIN_MISMATCH' }, { status: 403 });
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }
  if (user.role !== 'ADMIN' && user.role !== 'MODERATOR') {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = ActionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 });
  }

  await prisma.$transaction(async (tx) => {
    const report = await tx.supportReport.update({
      where: { id: parsed.data.reportId },
      data: {
        status: parsed.data.status,
        resolutionNote: parsed.data.resolutionNote,
      },
    });

    if (parsed.data.unpublishProfile && report.profileId) {
      await tx.profile.update({
        where: { id: report.profileId },
        data: { visibility: 'PRIVATE', exploreOptIn: false },
      });
    }

    await tx.adminAuditLog.create({
      data: {
        actorUserId: user.id,
        action: parsed.data.unpublishProfile ? 'TAKEDOWN_PROFILE' : 'TRIAGE_REPORT',
        targetType: 'support_report',
        targetId: report.id,
        metadataJson: { status: parsed.data.status },
      },
    });
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
