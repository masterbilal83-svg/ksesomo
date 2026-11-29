import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getAppUrl, getIntegrationStatus } from '@/lib/env';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import { DashboardShell } from '@/components/studio/DashboardShell';

export const dynamic = 'force-dynamic';

export default async function DashboardReferralsPage({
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
  const appUrl = getAppUrl();

  const referralData =
    user && prisma
      ? await prisma.referralCode.findFirst({
          where: { userId: user.id, isActive: true },
          include: {
            attributions: { orderBy: { createdAt: 'desc' }, take: 20 },
          },
        })
      : null;

  return (
    <DashboardShell
      locale={typedLocale}
      dict={dict}
      activeNav="referrals"
      dbConfigured={status.databaseConfigured}
      userEmail={user?.email}
      userRole={user?.role}
    >
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
            {dict.studio.navReferrals}
          </h1>
          <p className="text-xs text-slate-600 dark:text-zinc-400">
            {typedLocale === 'ar'
              ? 'مكافآت الإحالة هي مزايا منتجات وقوالب وليست مبالغ نقدية، وتُمنح بعد تحقق المستخدم المدعو ونشر صفحته.'
              : 'Referral rewards grant product/theme entitlements (never cash) after the referred account verifies ownership and publishes a real page.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
            {typedLocale === 'ar' ? 'رابط الإحالة الخاص بك' : 'Your Referral Link'}
          </p>
          <p className="text-sm font-tabular text-slate-900 dark:text-zinc-100">
            {referralData
              ? `${appUrl}/${typedLocale}/register?ref=${referralData.code}`
              : typedLocale === 'ar'
                ? 'سجّل الدخول مع قاعدة بيانات PostgreSQL لتوليد رابط إحالة فريد.'
                : 'Sign in with PostgreSQL configured to generate your referral link.'}
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}
