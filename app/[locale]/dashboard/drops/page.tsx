import Link from 'next/link';
import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import { DashboardShell } from '@/components/studio/DashboardShell';
import { DropsManager } from '@/components/studio/DropsManager';

export const dynamic = 'force-dynamic';

export default async function DashboardDropsPage({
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

  const profile =
    user && prisma
      ? await prisma.profile.findFirst({
          where: { userId: user.id },
          include: { drops: { orderBy: { createdAt: 'desc' } } },
        })
      : null;

  return (
    <DashboardShell
      locale={typedLocale}
      dict={dict}
      activeNav="drops"
      dbConfigured={status.databaseConfigured}
      userEmail={user?.email}
      userRole={user?.role}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              {dict.studio.navDrops}
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400">
              {dict.home.dropsSpotlightSubheading}
            </p>
          </div>
          <Link
            href={`/${typedLocale}/u/samira/drops/summer-project`}
            className="rounded-lg border border-slate-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200"
          >
            {dict.profile.openDrop} (Demo)
          </Link>
        </div>

        <DropsManager
          locale={typedLocale}
          dict={dict}
          initialDrops={profile?.drops ?? []}
          username={profile?.username ?? 'samira'}
          isAuthenticated={Boolean(user)}
          dbConfigured={status.databaseConfigured}
        />
      </div>
    </DashboardShell>
  );
}
