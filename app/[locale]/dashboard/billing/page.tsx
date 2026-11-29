import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import { DashboardShell } from '@/components/studio/DashboardShell';
import { PricingSection } from '@/components/billing/PricingSection';
import { formatMinorCurrency } from '@/lib/plans/entitlements';

export const dynamic = 'force-dynamic';

export default async function DashboardBillingPage({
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

  const billingEvents =
    user && prisma
      ? await prisma.billingEvent.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          take: 20,
        })
      : [];

  return (
    <DashboardShell
      locale={typedLocale}
      dict={dict}
      activeNav="billing"
      dbConfigured={status.databaseConfigured}
      userEmail={user?.email}
      userRole={user?.role}
    >
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
          {dict.studio.navBilling}
        </h1>

        <PricingSection
          locale={typedLocale}
          dict={dict}
          currentUserPlan={user?.planCode ?? null}
        />

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
            {typedLocale === 'ar' ? 'سجل الخطط والفوترة' : 'Plan & Entitlement History'}
          </h2>
          {billingEvents.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {typedLocale === 'ar' ? 'لا توجد أحداث فوترة مسجلة.' : 'No billing events recorded yet.'}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
              {billingEvents.map((ev) => (
                <li key={ev.id} className="py-2.5 flex items-center justify-between">
                  <span>{ev.eventType}</span>
                  <span className="font-tabular">
                    {formatMinorCurrency(ev.amountMinor, ev.currency, typedLocale)} ·{' '}
                    {ev.createdAt.toISOString().slice(0, 10)}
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
