import Link from 'next/link';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n';

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function SiteFooter({ locale, dict }: SiteFooterProps) {
  return (
    <footer className="border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-100">
            {dict.brand.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {dict.footer.copyright}
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600 dark:text-zinc-400"
        >
          <Link href={`/${locale}/legal/privacy`} className="hover:text-slate-900 dark:hover:text-zinc-100">
            {dict.footer.privacy}
          </Link>
          <Link href={`/${locale}/legal/terms`} className="hover:text-slate-900 dark:hover:text-zinc-100">
            {dict.footer.terms}
          </Link>
          <Link href={`/${locale}/legal/content-policy`} className="hover:text-slate-900 dark:hover:text-zinc-100">
            {dict.footer.contentPolicy}
          </Link>
          <Link href={`/${locale}/launch-kit`} className="hover:text-slate-900 dark:hover:text-zinc-100">
            {dict.footer.launchKit}
          </Link>
          <Link href={`/${locale}/login`} className="hover:text-slate-900 dark:hover:text-zinc-100">
            {dict.nav.signIn}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
