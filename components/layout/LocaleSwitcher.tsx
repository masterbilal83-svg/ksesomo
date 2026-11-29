'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Globe } from 'lucide-react';
import { switchLocalePath } from '@/lib/i18n/routing';
import type { Locale } from '@/lib/i18n/config';

interface LocaleSwitcherProps {
  currentLocale: Locale;
  label: string;
}

export function LocaleSwitcher({ currentLocale, label }: LocaleSwitcherProps) {
  const pathname = usePathname() || `/${currentLocale}`;
  const searchParams = useSearchParams();
  const targetLocale: Locale = currentLocale === 'en' ? 'ar' : 'en';
  const query = searchParams.toString();
  const targetHref = switchLocalePath(pathname, targetLocale, query ? `?${query}` : '');

  return (
    <Link
      href={targetHref}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/70 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600"
      aria-label={`Switch language to ${label}`}
    >
      <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}
