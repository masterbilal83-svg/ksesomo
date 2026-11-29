import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar } from 'lucide-react';
import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { buildAlternateUrls } from '@/lib/i18n/routing';
import { getAppUrl } from '@/lib/env';
import { getPublicDropBySlug } from '@/lib/profiles/repository';
import { sanitizePlainText } from '@/lib/validation/security';
import { ShareAndQrBar } from '@/components/profile/ShareAndQrModal';
import { DropRsvpForm } from '@/components/profile/DropRsvpForm';
import { DropViewTracker } from '@/components/profile/DropViewTracker';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; username: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, username, slug } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const result = await getPublicDropBySlug(username, slug);
  if (!result) return { title: 'Drop Unavailable — FRAMEKIT' };

  const title =
    typedLocale === 'ar' ? result.drop.titleAr || result.drop.titleEn : result.drop.titleEn;
  const summary =
    typedLocale === 'ar'
      ? result.drop.summaryAr || result.drop.summaryEn
      : result.drop.summaryEn;
  const appUrl = getAppUrl();
  const alternates = buildAlternateUrls(appUrl, `/u/${result.profile.username}/drops/${slug}`);

  return {
    title: `${title} — @${result.profile.username} | FRAMEKIT`,
    description: summary,
    robots:
      result.profile.visibility === 'UNLISTED'
        ? { index: false, follow: false }
        : undefined,
    alternates: { canonical: alternates[typedLocale], languages: alternates },
    openGraph: {
      title,
      description: summary,
      images: [
        {
          url: `${appUrl}/api/og?title=${encodeURIComponent(title)}&subtitle=${encodeURIComponent(summary)}&handle=${encodeURIComponent(result.profile.username)}`,
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

export default async function PublicDropPage({
  params,
}: {
  params: Promise<{ locale: string; username: string; slug: string }>;
}) {
  const { locale, username, slug } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const result = await getPublicDropBySlug(username, slug);

  if (!result) {
    notFound();
  }

  const { profile, drop } = result;
  const title = typedLocale === 'ar' ? drop.titleAr || drop.titleEn : drop.titleEn;
  const summary = typedLocale === 'ar' ? drop.summaryAr || drop.summaryEn : drop.summaryEn;
  const ownerName =
    typedLocale === 'ar'
      ? profile.displayNameAr || profile.displayNameEn
      : profile.displayNameEn;

  return (
    <div
      style={{ backgroundColor: profile.tokens.background, color: profile.tokens.text }}
      className="min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <DropViewTracker
          username={profile.username}
          dropSlug={drop.slug}
          enabled={!profile.isDemoShowcase}
        />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/${typedLocale}/u/${profile.username}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            <span>
              {dict.profile.backToProfile} ·{' '}
              <span dir="ltr" className="inline-block font-tabular">@{profile.username}</span>
            </span>
          </Link>

          {profile.isDemoShowcase && (
            <span className="text-xs opacity-70">{dict.profile.demoBanner}</span>
          )}
        </div>

        <article
          style={{
            backgroundColor: profile.tokens.surface,
            borderColor: profile.tokens.border,
            borderRadius: profile.tokens.radius,
          }}
          className="border overflow-hidden"
        >
          {drop.coverUrl && (
            <div className="aspect-[16/9] w-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
              <img
                src={drop.coverUrl}
                alt={title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold opacity-70">
                {ownerName} · <span dir="ltr" className="inline-block font-tabular">@{profile.username}</span>
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight headline-balance">
                {title}
              </h1>
              {summary && <p className="text-sm opacity-85 leading-relaxed">{summary}</p>}
            </div>

            {drop.startsAt && (
              <p className="inline-flex items-center gap-1.5 text-xs font-tabular opacity-75">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {new Intl.DateTimeFormat(typedLocale === 'ar' ? 'ar' : 'en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                    timeZone: 'UTC',
                  }).format(new Date(drop.startsAt))}{' '}
                  UTC
                </span>
              </p>
            )}

            <div className="pt-2 border-t border-current/10">
              <ShareAndQrBar
                locale={typedLocale}
                dict={dict}
                username={profile.username}
                displayName={title}
                headline={summary}
                dropSlug={drop.slug}
              />
            </div>
          </div>
        </article>

        {/* Drop Blocks */}
        {drop.blocks.map((blk) => {
          if (!blk.visible) return null;
          const blkTitle = typedLocale === 'ar' ? blk.titleAr || blk.titleEn : blk.titleEn;

          if (blk.type === 'customText') {
            const body = sanitizePlainText(
              String(
                typedLocale === 'ar'
                  ? blk.config.bodyAr || blk.config.bodyEn || ''
                  : blk.config.bodyEn || ''
              ),
              1500
            );
            return (
              <section
                key={blk.id}
                style={{
                  backgroundColor: profile.tokens.surface,
                  borderColor: profile.tokens.border,
                  borderRadius: profile.tokens.radius,
                }}
                className="border p-6 space-y-2"
              >
                {blkTitle && <h2 className="text-sm font-bold">{blkTitle}</h2>}
                <p className="text-sm leading-relaxed opacity-85">{body}</p>
              </section>
            );
          }

          if (blk.type === 'gallery') {
            const items = Array.isArray(blk.config.items)
              ? (blk.config.items as Array<{
                  imageUrl?: string;
                  alt?: string;
                  captionEn?: string;
                  captionAr?: string;
                }>)
              : [];
            return (
              <section key={blk.id} className="space-y-3">
                {blkTitle && <h2 className="text-xs font-semibold opacity-75">{blkTitle}</h2>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {items.map((item, idx) => (
                    <figure
                      key={idx}
                      style={{
                        backgroundColor: profile.tokens.surface,
                        borderColor: profile.tokens.border,
                        borderRadius: profile.tokens.radius,
                      }}
                      className="border overflow-hidden"
                    >
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={sanitizePlainText(item.alt || '', 120)}
                          referrerPolicy="no-referrer"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      )}
                      <figcaption className="p-3 text-xs opacity-80">
                        {sanitizePlainText(
                          typedLocale === 'ar'
                            ? item.captionAr || item.captionEn || ''
                            : item.captionEn || '',
                          120
                        )}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            );
          }

          return null;
        })}

        {drop.rsvpEnabled && (
          <DropRsvpForm
            locale={typedLocale}
            dict={dict}
            isDemoShowcase={profile.isDemoShowcase}
          />
        )}
      </div>
    </div>
  );
}
