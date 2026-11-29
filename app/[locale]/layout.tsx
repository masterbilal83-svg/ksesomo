import { notFound } from 'next/navigation';
import { getDirection, isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const typedLocale: Locale = locale;
  const dir = getDirection(typedLocale);
  const dict = getDictionary(typedLocale);
  const user = await getAuthenticatedUser();

  return (
    <div dir={dir} lang={typedLocale} className="min-h-screen flex flex-col">
      <SiteHeader locale={typedLocale} dict={dict} isAuthenticated={Boolean(user)} />
      <div className="flex-1">{children}</div>
      <SiteFooter locale={typedLocale} dict={dict} />
    </div>
  );
}
