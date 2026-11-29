import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { AuthForm } from '@/components/auth/AuthForm';

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const status = getIntegrationStatus();

  return (
    <main className="px-4 py-14">
      <AuthForm
        mode="login"
        locale={typedLocale}
        dict={dict}
        dbConfigured={status.databaseConfigured}
      />
    </main>
  );
}
