import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { DashboardShell } from '@/components/studio/DashboardShell';
import { AccountSettingsPanel } from '@/components/studio/AccountSettingsPanel';

export const dynamic = 'force-dynamic';

export default async function DashboardSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const status = getIntegrationStatus();
  const user = await getAuthenticatedUser();

  return (
    <DashboardShell
      locale={typedLocale}
      dict={dict}
      activeNav="settings"
      dbConfigured={status.databaseConfigured}
      userEmail={user?.email}
      userRole={user?.role}
    >
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
          {dict.studio.navSettings}
        </h1>
        <AccountSettingsPanel
          locale={typedLocale}
          dict={dict}
          isAuthenticated={Boolean(user)}
        />
      </div>
    </DashboardShell>
  );
}
