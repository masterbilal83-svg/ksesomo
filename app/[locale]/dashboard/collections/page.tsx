import Link from 'next/link';
import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import { DashboardShell } from '@/components/studio/DashboardShell';
import { CollectionsManager } from '@/components/studio/CollectionsManager';

export const dynamic = 'force-dynamic';

export default async function DashboardCollectionsPage({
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
          include: {
            collections: {
              orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
              include: { items: { orderBy: { sortOrder: 'asc' } } },
            },
          },
        })
      : null;

  return (
    <DashboardShell
      locale={typedLocale}
      dict={dict}
      activeNav="collections"
      dbConfigured={status.databaseConfigured}
      userEmail={user?.email}
      userRole={user?.role}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              {dict.studio.navCollections}
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400">
              {typedLocale === 'ar'
                ? 'نظّم الروابط المنسّقة، مشاريع المعرض، والموارد داخل مجموعات متسقة تظهر في صفحتك العامة.'
                : 'Organize curated links, portfolio highlights, and resource lists into structured collections on your public page.'}
            </p>
          </div>
          <Link
            href={`/${typedLocale}/u/${profile?.username ?? 'samira'}`}
            className="rounded-lg border border-slate-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 whitespace-nowrap"
          >
            {typedLocale === 'ar' ? 'عرض الصفحة العامة' : 'View public page'}
          </Link>
        </div>

        <CollectionsManager
          locale={typedLocale}
          dict={dict}
          initialCollections={profile?.collections ?? []}
          username={profile?.username ?? 'samira'}
          isAuthenticated={Boolean(user)}
          dbConfigured={status.databaseConfigured}
        />
      </div>
    </DashboardShell>
  );
}
