import Link from 'next/link';
import { getDictionary } from '@/lib/i18n';

export default function LocaleNotFound() {
  const dict = getDictionary('en');
  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center space-y-4">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">
        {dict.common.notFoundTitle}
      </h1>
      <p className="text-sm text-slate-600 dark:text-zinc-400">{dict.common.notFoundDesc}</p>
      <Link
        href="/en"
        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
      >
        {dict.common.backHome}
      </Link>
    </main>
  );
}
