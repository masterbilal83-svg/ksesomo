import { isSupportedLocale, type Locale } from '@/lib/i18n/config';

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-5">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-zinc-100">
        {typedLocale === 'ar' ? 'شروط الخدمة' : 'Terms of Service'}
      </h1>
      <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
        {typedLocale === 'ar'
          ? 'أنت تملك المحتوى الذي تنشره على FRAMEKIT وتتحمل مسؤولية صحة الروابط والملفات المرفوعة. يُحظر انتحال الشخصيات أو نشر الروابط الخبيثة أو استخدام الإحالات بشكل آلي.'
          : 'You retain ownership of the content you publish on FRAMEKIT and are responsible for ensuring your links and uploaded media comply with applicable law. Impersonation, executable uploads, deceptive links, and automated referral abuse are prohibited.'}
      </p>
    </main>
  );
}
