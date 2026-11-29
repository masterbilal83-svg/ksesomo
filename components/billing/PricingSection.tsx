import Link from 'next/link';
import { Check } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import { formatMinorCurrency, PLAN_CATALOG, type PlanCode } from '@/lib/plans/entitlements';

interface PricingSectionProps {
  locale: Locale;
  dict: Dictionary;
  selectedPlan?: string;
  currentUserPlan?: PlanCode | null;
}

export function PricingSection({
  locale,
  dict,
  selectedPlan,
  currentUserPlan,
}: PricingSectionProps) {
  const plans = [PLAN_CATALOG.FREE, PLAN_CATALOG.PLUS, PLAN_CATALOG.PRO];

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 text-xs text-slate-600 dark:text-zinc-300 space-y-1">
        <p className="font-semibold text-slate-900 dark:text-zinc-100">
          {dict.pricing.monthlyLabel}
        </p>
        <p>{dict.pricing.launchNotice}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan) => {
          const isHighlighted =
            selectedPlan?.toUpperCase() === plan.code ||
            (!selectedPlan && plan.code === 'FREE');
          const isCurrent = currentUserPlan === plan.code || (!currentUserPlan && plan.code === 'FREE');

          const features =
            plan.code === 'FREE'
              ? [
                  locale === 'ar' ? 'صفحة هوية منشورة واحدة' : '1 published profile',
                  locale === 'ar' ? 'حتى ٨ وحدات معيارية ومجموعات' : 'Up to 8 modular blocks & collections',
                  locale === 'ar' ? 'حتى صفحتي Drop' : 'Up to 2 Drops',
                  locale === 'ar' ? '٢٥ ميجابايت مساحة وسائط عبر Netlify Blobs' : '25 MB media storage via Netlify Blobs',
                  locale === 'ar' ? 'تصدير QR بصيغتي SVG وPNG' : 'SVG & PNG QR exports',
                ]
              : plan.code === 'PLUS'
                ? [
                    locale === 'ar' ? 'حتى صفحتي هوية' : 'Up to 2 profile pages',
                    locale === 'ar' ? 'حتى ٢٤ وحدة معيارية' : 'Up to 24 modular blocks',
                    locale === 'ar' ? 'حتى ١٥ صفحة Drop' : 'Up to 15 Drops',
                    locale === 'ar' ? '٢٥٠ ميجابايت مساحة وسائط' : '250 MB media storage',
                    locale === 'ar' ? 'إزالة علامة FRAMEKIT' : 'Remove FRAMEKIT footer attribution',
                  ]
                : [
                    locale === 'ar' ? 'حتى ٥ صفحات هوية' : 'Up to 5 profile variants',
                    locale === 'ar' ? 'حتى ٦٠ وحدة و٦٠ Drop' : 'Up to 60 blocks & 60 Drops',
                    locale === 'ar' ? '١ جيجابايت مساحة وسائط' : '1 GB media storage',
                    locale === 'ar' ? 'ربط نطاق مخصص' : 'Custom domain connection',
                    locale === 'ar' ? 'جميع القوالب التحريرية' : 'All editorial & storefront themes',
                  ];

          return (
            <div
              key={plan.code}
              className={`rounded-2xl border p-6 flex flex-col justify-between gap-6 bg-white dark:bg-zinc-900 ${
                isHighlighted
                  ? 'border-indigo-600 dark:border-indigo-500'
                  : 'border-slate-200 dark:border-zinc-800'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                    {locale === 'ar' ? plan.nameAr : plan.nameEn}
                  </h2>
                  {isCurrent && (
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {dict.pricing.currentPlan}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1.5 font-tabular">
                  <span className="text-3xl font-bold text-slate-900 dark:text-zinc-100">
                    {formatMinorCurrency(plan.priceMinor, plan.currency, locale)}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-zinc-400">
                    {dict.pricing.perMonth}
                  </span>
                </div>

                <ul className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800">
                  {features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-zinc-300">
                      <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.code === 'FREE' ? (
                <Link
                  href={`/${locale}/dashboard/profile`}
                  className="inline-flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
                >
                  {dict.pricing.freeAction}
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  title={dict.pricing.billingDisabledNote}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-slate-500 dark:text-zinc-400 cursor-not-allowed"
                >
                  {dict.pricing.futureTierAction}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
