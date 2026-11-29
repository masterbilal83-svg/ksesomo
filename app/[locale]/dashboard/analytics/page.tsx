import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import { aggregateAnalyticsRows, getAnalyticsCutoffDate } from '@/lib/analytics/summary-helpers';
import { DashboardShell } from '@/components/studio/DashboardShell';
import { AnalyticsDashboard } from '@/components/studio/AnalyticsDashboard';

export const dynamic = 'force-dynamic';

export default async function DashboardAnalyticsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const status = getIntegrationStatus();
  const user = await getAuthenticatedUser();
  const prisma = getPrisma();

  const cutoff = getAnalyticsCutoffDate(30);
  const rows =
    user && prisma
      ? await (async () => {
          const profile = await prisma.profile.findFirst({
            where: { userId: user.id },
            select: { id: true },
          });
          if (!profile) return [];
          return prisma.analyticsDaily.findMany({
            where: {
              profileId: profile.id,
              dayUtc: { gte: cutoff },
            },
            orderBy: { dayUtc: 'desc' },
            take: 300,
          });
        })()
      : [];

  const { totals, dailySeries } = aggregateAnalyticsRows(rows);

  return (
    <DashboardShell
      locale={typedLocale}
      dict={dict}
      activeNav="analytics"
      dbConfigured={status.databaseConfigured}
      userEmail={user?.email}
      userRole={user?.role}
    >
      <AnalyticsDashboard
        locale={typedLocale}
        dict={dict}
        initialRange="30d"
        initialTotals={totals}
        initialDailySeries={dailySeries}
        isAuthenticated={Boolean(user)}
      />
    </DashboardShell>
  );
}
