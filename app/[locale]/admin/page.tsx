import Link from 'next/link';
import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { checkDatabaseHealth, getPrisma } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { DashboardShell } from '@/components/studio/DashboardShell';

export const dynamic = 'force-dynamic';

export default async function AdminConsolePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const status = getIntegrationStatus();
  const user = await getAuthenticatedUser();
  const dbHealth = await checkDatabaseHealth();
  const prisma = getPrisma();

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MODERATOR')) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 space-y-4">
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 space-y-3">
          <h1 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
            {dict.studio.navAdmin}
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            {typedLocale === 'ar'
              ? 'يتطلب الوصول إلى وحدة الإدارة تسجيل الدخول بحساب يحمل صلاحية ADMIN أو MODERATOR في قاعدة بيانات PostgreSQL.'
              : 'Administrator access is enforced server-side via authenticated PostgreSQL role assignment (ADMIN or MODERATOR).'}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Database status: {dbHealth.status} · Missing required env:{' '}
            {status.missingRequiredVars.length > 0 ? status.missingRequiredVars.join(', ') : 'None'}
          </p>
          <Link
            href={`/${typedLocale}/login`}
            className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
          >
            {dict.auth.loginButton}
          </Link>
        </div>
      </main>
    );
  }

  const [usersCount, publishedCount, dropsCount, activeSubs, reports, auditLogs] = prisma
    ? await Promise.all([
        prisma.user.count(),
        prisma.profile.count({ where: { visibility: 'PUBLIC' } }),
        prisma.drop.count(),
        prisma.subscription.count({ where: { status: 'ACTIVE' } }),
        prisma.supportReport.findMany({
          orderBy: { createdAt: 'desc' },
          take: 15,
          include: { profile: { select: { username: true } } },
        }),
        prisma.adminAuditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 15 }),
      ])
    : [0, 0, 0, 0, [], []];

  return (
    <DashboardShell
      locale={typedLocale}
      dict={dict}
      activeNav="admin"
      dbConfigured={status.databaseConfigured}
      userEmail={user.email}
      userRole={user.role}
    >
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
          {dict.studio.navAdmin}
        </h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Accounts', value: usersCount },
            { label: 'Published Profiles', value: publishedCount },
            { label: 'Drops', value: dropsCount },
            { label: 'Active Subscriptions', value: activeSubs },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-1"
            >
              <p className="text-xs text-slate-500 dark:text-zinc-400">{m.label}</p>
              <p className="text-2xl font-bold font-tabular">{m.value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <h2 className="text-sm font-semibold">Moderation & Support Reports</h2>
          {reports.length === 0 ? (
            <p className="text-xs text-slate-500">No open reports.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
              {reports.map((r) => (
                <li key={r.id} className="py-2.5 flex justify-between gap-4">
                  <span>
                    @{r.profile?.username || 'unknown'} · {r.reason}
                  </span>
                  <span className="font-semibold">{r.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <h2 className="text-sm font-semibold">Audit Log</h2>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-slate-500">No audit log entries recorded.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
              {auditLogs.map((log) => (
                <li key={log.id} className="py-2 flex justify-between">
                  <span>{log.action}</span>
                  <span className="font-tabular text-slate-500">
                    {log.createdAt.toISOString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
