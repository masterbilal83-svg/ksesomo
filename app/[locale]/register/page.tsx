import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { AuthForm } from '@/components/auth/AuthForm';

export default async function RegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ username?: string; ref?: string }>;
}) {
  const { locale } = await params;
  const { username = '', ref = '' } = await searchParams;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const status = getIntegrationStatus();

  return (
    <main className="px-4 py-14">
      <AuthForm
        mode="register"
        locale={typedLocale}
        dict={dict}
        dbConfigured={status.databaseConfigured}
        initialUsername={username}
        referralCode={ref}
      />
    </main>
  );
}
