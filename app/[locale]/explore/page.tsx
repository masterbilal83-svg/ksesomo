import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { buildAlternateUrls } from '@/lib/i18n/routing';
import { getAppUrl } from '@/lib/env';
import { listExploreProfiles } from '@/lib/profiles/repository';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const alternates = buildAlternateUrls(getAppUrl(), '/explore');

  return {
    title: `${dict.explore.heading} — ${dict.brand.name}`,
    description: dict.explore.subheading,
    alternates: { canonical: alternates[typedLocale], languages: alternates },
  };
}

export default async function ExplorePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale } = await params;
  const { category = 'all' } = await searchParams;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const { profiles, usingDemoShowcase } = await listExploreProfiles(category);

  const categories = [
    { key: 'all', label: dict.explore.allCategories },
    { key: 'creator', label: typedLocale === 'ar' ? 'صناع المحتوى' : 'Creators' },
    { key: 'gamer', label: typedLocale === 'ar' ? 'اللاعبون' : 'Gamers' },
    { key: 'artist', label: typedLocale === 'ar' ? 'الفنانون' : 'Artists' },
    { key: 'professional', label: typedLocale === 'ar' ? 'المحترفون' : 'Professionals' },
    { key: 'business', label: typedLocale === 'ar' ? 'الأعمال' : 'Businesses' },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
          {dict.explore.heading}
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">{dict.explore.subheading}</p>
      </div>

      {usingDemoShowcase && (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 text-xs text-slate-600 dark:text-zinc-300">
          {dict.explore.demoNote}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-zinc-900 w-fit">
        {categories.map((cat) => {
          const active = category === cat.key;
          return (
            <Link
              key={cat.key}
              href={`/${typedLocale}/explore${cat.key === 'all' ? '' : `?category=${cat.key}`}`}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
              }`}
            >
              {cat.label}
            </Link>
          );
        })}
      </div>

      {profiles.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center text-sm text-slate-600 dark:text-zinc-400">
          {dict.explore.emptyState}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((p) => {
            const name = typedLocale === 'ar' ? p.displayNameAr || p.displayNameEn : p.displayNameEn;
            const headline = typedLocale === 'ar' ? p.headlineAr || p.headlineEn : p.headlineEn;
            return (
              <Link
                key={p.username}
                href={`/${typedLocale}/u/${p.username}`}
                className="group rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4 hover:border-indigo-500 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.avatarUrl || '/images/demo_avatar_samira.jpg'}
                      alt={name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-zinc-800"
                    />
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
                        {name}
                      </h2>
                      <p className="text-xs font-tabular text-slate-500 dark:text-zinc-400 truncate">
                        @{p.username} · {p.exploreCategory}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                </div>

                {headline && (
                  <p className="text-xs text-slate-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                    {headline}
                  </p>
                )}

                {p.isDemoShowcase && (
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {dict.profile.demoBanner}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
