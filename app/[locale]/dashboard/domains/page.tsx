import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import { DashboardShell } from '@/components/studio/DashboardShell';
import { DomainsManager } from '@/components/studio/DomainsManager';

export const dynamic = 'force-dynamic';

export default async function DashboardDomainsPage({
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

  const domains =
    user && prisma
      ? await prisma.customDomain.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
        })
      : [];

  return (
    <DashboardShell
      locale={typedLocale}
      dict={dict}
      activeNav="domains"
      dbConfigured={status.databaseConfigured}
      userEmail={user?.email}
      userRole={user?.role}
    >
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
          {dict.studio.navDomains}
        </h1>
        <DomainsManager
          locale={typedLocale}
          dict={dict}
          initialDomains={domains}
          isAuthenticated={Boolean(user)}
          dbConfigured={status.databaseConfigured}
        />
      </div>
    </DashboardShell>
  );
}
