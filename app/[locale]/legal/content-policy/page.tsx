import { isSupportedLocale, type Locale } from '@/lib/i18n/config';

export default async function ContentPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-5">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-zinc-100">
        {typedLocale === 'ar' ? 'سياسة المحتوى والسلامة' : 'Content & Safety Policy'}
      </h1>
      <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
        {typedLocale === 'ar'
          ? 'يمكن الإبلاغ عن أي صفحة عامة أو Drop مخالفة عبر زر الإبلاغ المخصص، وتتم مراجعة البلاغات من قِبل فريق الإشراف مع الاحتفاظ بسجل تدقيق.'
          : 'Any public profile or Drop can be reported directly from its page header. Reports enter the server-side moderation queue where moderators and administrators can unpublish offending pages and record an audit log.'}
      </p>
    </main>
  );
}
