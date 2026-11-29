import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import { aggregateAnalyticsRows, parseAnalyticsRange } from '@/lib/analytics/summary-helpers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });
  }

  const { range, days } = parseAnalyticsRange(req.nextUrl.searchParams.get('range'));
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const profile = await prisma.profile.findFirst({
    where: { userId: user.id },
    select: { id: true },
  });

  if (!profile) {
    return NextResponse.json({ range, rows: [], dailySeries: [], totals: null }, { status: 200 });
  }

  const rows = await prisma.analyticsDaily.findMany({
    where: {
      profileId: profile.id,
      dayUtc: { gte: cutoff },
    },
    orderBy: { dayUtc: 'desc' },
    take: days * 10,
  });

  const { totals, dailySeries } = aggregateAnalyticsRows(rows);

  return NextResponse.json({ range, rows, dailySeries, totals }, { status: 200 });
}
