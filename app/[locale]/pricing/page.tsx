import type { Metadata } from 'next';
import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { buildAlternateUrls } from '@/lib/i18n/routing';
import { getAppUrl } from '@/lib/env';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { PricingSection } from '@/components/billing/PricingSection';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const alternates = buildAlternateUrls(getAppUrl(), '/pricing');

  return {
    title: `${dict.pricing.heading} — ${dict.brand.name}`,
    description: dict.pricing.subheading,
    alternates: { canonical: alternates[typedLocale], languages: alternates },
  };
}

export default async function PricingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ plan?: string }>;
}) {
  const { locale } = await params;
  const { plan } = await searchParams;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const user = await getAuthenticatedUser();

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-8">
      <div className="max-w-2xl space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
          {dict.pricing.heading}
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">{dict.pricing.subheading}</p>
      </div>

      <PricingSection
        locale={typedLocale}
        dict={dict}
        selectedPlan={plan}
        currentUserPlan={user?.planCode ?? null}
      />
    </main>
  );
}
