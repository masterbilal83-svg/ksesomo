import { isSupportedLocale, type Locale } from '@/lib/i18n/config';

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-5">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-zinc-100">
        {typedLocale === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
      </h1>
      <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
        {typedLocale === 'ar'
          ? 'يلتزم FRAMEKIT بجمع الحد الأدنى من البيانات اللازمة لتشغيل هويتك الرقمية. لا تُخزن عناوين IP الخام في التحليلات اليومية، ولا تُعرض بيانات التواصل الخاصة افتراضياً، وتتوفر أدوات تصدير البيانات وطلب الحذف في إعدادات الحساب.'
          : 'FRAMEKIT collects only the minimum data needed to operate your personal identity page. Daily analytics aggregate counts with rotating daily hashes rather than persisting raw IP addresses. Private email and contact details are never displayed publicly unless explicitly added and published by the page owner.'}
      </p>
    </main>
  );
}
