'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n';
import { LocaleSwitcher } from './LocaleSwitcher';
import { ThemeToggle } from './ThemeToggle';

interface SiteHeaderProps {
  locale: Locale;
  dict: Dictionary;
  isAuthenticated?: boolean;
}

export function SiteHeader({ locale, dict, isAuthenticated = false }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          href={`/${locale}`}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          {dict.brand.name}
        </Link>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-zinc-300"
        >
          <Link
            href={`/${locale}/explore`}
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dict.nav.explore}
          </Link>
          <Link
            href={`/${locale}/#templates`}
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dict.nav.templates}
          </Link>
          <Link
            href={`/${locale}/pricing`}
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dict.nav.pricing}
          </Link>
          <Link
            href={`/${locale}/dashboard/profile`}
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dict.nav.studio}
          </Link>
          <Link
            href={`/${locale}/launch-kit`}
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {dict.nav.launchKit}
          </Link>
        </nav>

        {/* Zone 3: Controls & single primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Suspense fallback={<span className="text-xs px-2">...</span>}>
            <LocaleSwitcher currentLocale={locale} label={dict.nav.languageLabel} />
          </Suspense>
          <ThemeToggle label={dict.nav.themeToggle} />
          <Link
            href={isAuthenticated ? `/${locale}/dashboard` : `/${locale}/dashboard/profile`}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            {isAuthenticated ? dict.nav.dashboard : dict.nav.getStarted}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-200"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-4 flex flex-col gap-3 text-sm font-medium"
        >
          <Link href={`/${locale}/explore`} onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700 dark:text-zinc-200">
            {dict.nav.explore}
          </Link>
          <Link href={`/${locale}/pricing`} onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700 dark:text-zinc-200">
            {dict.nav.pricing}
          </Link>
          <Link href={`/${locale}/dashboard/profile`} onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700 dark:text-zinc-200">
            {dict.nav.studio}
          </Link>
          <Link href={`/${locale}/launch-kit`} onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700 dark:text-zinc-200">
            {dict.nav.launchKit}
          </Link>
          <Link href={`/${locale}/login`} onClick={() => setMobileOpen(false)} className="py-1.5 text-slate-700 dark:text-zinc-200">
            {dict.nav.signIn}
          </Link>
          <Link
            href={`/${locale}/dashboard/profile`}
            onClick={() => setMobileOpen(false)}
            className="mt-1 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            {dict.nav.getStarted}
          </Link>
        </nav>
      )}
    </header>
  );
}
