import Link from 'next/link';
import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import { DashboardShell } from '@/components/studio/DashboardShell';

export const dynamic = 'force-dynamic';

export default async function DashboardOverviewPage({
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
          include: { _count: { select: { blocks: true, collections: true, drops: true } } },
        })
      : null;

  return (
    <DashboardShell
      locale={typedLocale}
      dict={dict}
      activeNav="overview"
      dbConfigured={status.databaseConfigured}
      userEmail={user?.email}
      userRole={user?.role}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              {dict.studio.navOverview}
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400">
              {user
                ? `${user.planCode} plan · ${user.email}`
                : dict.studio.guestBanner}
            </p>
          </div>
          <Link
            href={`/${typedLocale}/dashboard/profile`}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
          >
            {dict.studio.navProfile}
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-1">
            <p className="text-xs text-slate-500 dark:text-zinc-400">{dict.studio.visibilityLabel}</p>
            <p className="text-lg font-bold text-slate-900 dark:text-zinc-100">
              {profile ? profile.visibility : 'DRAFT (Local)'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-1">
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {typedLocale === 'ar' ? 'الوحدات النشطة' : 'Modular Blocks'}
            </p>
            <p className="text-lg font-bold font-tabular text-slate-900 dark:text-zinc-100">
              {profile ? profile._count.blocks : '0'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-1">
            <p className="text-xs text-slate-500 dark:text-zinc-400">{dict.studio.navCollections}</p>
            <p className="text-lg font-bold font-tabular text-slate-900 dark:text-zinc-100">
              {profile ? profile._count.collections : '0'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-1">
            <p className="text-xs text-slate-500 dark:text-zinc-400">{dict.studio.navDrops}</p>
            <p className="text-lg font-bold font-tabular text-slate-900 dark:text-zinc-100">
              {profile ? profile._count.drops : '0'}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
            {typedLocale === 'ar' ? 'جاهزية البيئة والتكاملات' : 'Environment & Integration Readiness'}
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex justify-between border-b border-slate-100 dark:border-zinc-800 py-2">
              <dt className="text-slate-600 dark:text-zinc-400">Netlify Database (PostgreSQL)</dt>
              <dd className="font-semibold">{status.databaseConfigured ? 'Configured' : 'Setup Required'}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 dark:border-zinc-800 py-2">
              <dt className="text-slate-600 dark:text-zinc-400">Netlify Blobs (Media)</dt>
              <dd className="font-semibold">{status.blobsConfigured ? 'Active' : 'Local Dev Only'}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 dark:border-zinc-800 py-2">
              <dt className="text-slate-600 dark:text-zinc-400">Session Secret</dt>
              <dd className="font-semibold">{status.sessionSecretConfigured ? 'Configured' : 'Missing'}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 dark:border-zinc-800 py-2">
              <dt className="text-slate-600 dark:text-zinc-400">Email & Payments</dt>
              <dd className="font-semibold">Not Enabled in Launch</dd>
            </div>
          </dl>
        </div>
      </div>
    </DashboardShell>
  );
}
