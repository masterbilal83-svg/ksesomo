import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Layers, ShieldCheck, Smartphone } from 'lucide-react';
import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { buildAlternateUrls } from '@/lib/i18n/routing';
import { getAppUrl } from '@/lib/env';
import { TEMPLATE_FAMILIES } from '@/lib/templates/catalog';
import { UsernameClaimCheck } from '@/components/home/UsernameClaimCheck';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const appUrl = getAppUrl();
  const alternates = buildAlternateUrls(appUrl, '');

  return {
    title: `${dict.brand.name} — ${dict.brand.tagline}`,
    description: dict.home.heroSubtitle,
    alternates: {
      canonical: alternates[typedLocale],
      languages: alternates,
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);

  return (
    <main>
      {/* Hero Split */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 tracking-wide">
                {dict.home.heroEyebrow}
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 headline-balance leading-[1.12]">
                {dict.home.heroTitle}
              </h1>
              <p className="text-base text-slate-600 dark:text-zinc-300 leading-relaxed max-w-xl">
                {dict.home.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/${typedLocale}/dashboard/profile`}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap"
              >
                <span>{dict.home.heroPrimaryCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/${typedLocale}/u/samira`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-5 py-3 text-sm font-semibold text-slate-900 dark:text-zinc-100 transition-colors whitespace-nowrap"
              >
                <span>{dict.home.heroSecondaryCta}</span>
              </Link>
            </div>

            <div className="pt-2">
              <UsernameClaimCheck locale={typedLocale} dict={dict} />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden bg-slate-100 dark:bg-zinc-900">
              <img
                src="/images/framekit_hero_studio.jpg"
                alt="FRAMEKIT personal web studio preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Clean Horizontal Capabilities Summary Bar */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <Smartphone className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                {typedLocale === 'ar' ? 'تصميم ثنائي اللغة' : 'Bilingual RTL & LTR'}
              </p>
              <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                {typedLocale === 'ar'
                  ? 'يحافظ مبدّل اللغة على نفس الصفحة والملف.'
                  : 'Arabic RTL and English LTR preserve every profile route.'}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                {typedLocale === 'ar' ? '١٥ وحدة وصفحات Drops' : '15 Blocks & Drops'}
              </p>
              <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                {typedLocale === 'ar'
                  ? 'روابط، معارض، بطاقة vCard، وصفحات إطلاق مستقلة.'
                  : 'Links, visual galleries, vCard export, and standalone campaign pages.'}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                {typedLocale === 'ar' ? 'خصوصية واضحة وبيانات PostgreSQL' : 'Privacy-Aware & PostgreSQL'}
              </p>
              <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                {typedLocale === 'ar'
                  ? 'ضوابط نشر صريحة وتحليلات بدون تتبع متطفل.'
                  : 'Explicit draft/public states with non-invasive aggregate metrics.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Asymmetric Grid */}
      <section className="border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 headline-balance">
              {dict.home.capabilitiesHeading}
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              {dict.home.capabilitiesSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dict.capabilities.map((cap) => (
              <div
                key={cap.index}
                className="rounded-xl border border-slate-200 dark:border-zinc-800 p-6 space-y-2 bg-slate-50/50 dark:bg-zinc-900/50"
              >
                <p className="text-xs font-semibold font-tabular text-indigo-600 dark:text-indigo-400">
                  {cap.index}
                </p>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-zinc-100">
                  {cap.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {cap.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8 Starter Template Families */}
      <section id="templates" className="border-t border-slate-200 dark:border-zinc-800 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 headline-balance">
                {dict.home.templatesHeading}
              </h2>
              <p className="text-sm text-slate-600 dark:text-zinc-400">
                {dict.home.templatesSubheading}
              </p>
            </div>
            <Link
              href={`/${typedLocale}/explore`}
              className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
            >
              {dict.nav.explore}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TEMPLATE_FAMILIES.map((tpl) => (
              <Link
                key={tpl.slug}
                href={`/${typedLocale}/dashboard/profile?template=${tpl.slug}`}
                className="group rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden hover:border-indigo-500 transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-zinc-800">
                  <img
                    src={tpl.previewImage}
                    alt={typedLocale === 'ar' ? tpl.nameAr : tpl.nameEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                  />
                </div>
                <div className="p-4 space-y-1 flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
                    <span>{tpl.category}</span>
                    <span>{tpl.minPlanCode}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                    {typedLocale === 'ar' ? tpl.nameAr : tpl.nameEn}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400">
                    {typedLocale === 'ar' ? tpl.audienceAr : tpl.audienceEn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Audiences & Drops Spotlight */}
      <section className="border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 headline-balance">
              {dict.home.dropsSpotlightHeading}
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              {dict.home.dropsSpotlightSubheading}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/${typedLocale}/u/samira/drops/summer-project`}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2.5 text-xs font-semibold hover:opacity-90"
              >
                <span>{dict.profile.openDrop}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                href={`/${typedLocale}/dashboard/profile`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-zinc-700 px-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-800"
              >
                <span>{dict.home.ctaBandAction}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {dict.audiences.map((aud, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 dark:border-zinc-800 p-4 space-y-1 bg-slate-50/40 dark:bg-zinc-900/40"
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  {aud.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {aud.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Conversion Band */}
      <section className="border-t border-slate-200 dark:border-zinc-800 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 headline-balance">
            {dict.home.ctaBandHeading}
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-xl mx-auto">
            {dict.home.ctaBandSubheading}
          </p>
          <div className="pt-2">
            <Link
              href={`/${typedLocale}/dashboard/profile`}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-6 py-3 text-sm font-semibold text-white transition-colors"
            >
              <span>{dict.home.ctaBandAction}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
