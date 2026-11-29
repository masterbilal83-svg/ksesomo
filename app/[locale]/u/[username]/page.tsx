import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { buildAlternateUrls } from '@/lib/i18n/routing';
import { getAppUrl } from '@/lib/env';
import { getPublicProfileByUsername } from '@/lib/profiles/repository';
import { ProfileRenderer } from '@/components/profile/ProfileRenderer';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; username: string }>;
}): Promise<Metadata> {
  const { locale, username } = await params;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const profile = await getPublicProfileByUsername(username);
  if (!profile || profile.visibility === 'PRIVATE') {
    return { title: 'Profile Unavailable — FRAMEKIT' };
  }

  const displayName =
    typedLocale === 'ar' ? profile.displayNameAr || profile.displayNameEn : profile.displayNameEn;
  const headline =
    typedLocale === 'ar' ? profile.headlineAr || profile.headlineEn : profile.headlineEn;
  const appUrl = getAppUrl();
  const alternates = buildAlternateUrls(appUrl, `/u/${profile.username}`);
  const ogUrl = `${appUrl}/api/og?title=${encodeURIComponent(displayName)}&subtitle=${encodeURIComponent(headline)}&handle=${encodeURIComponent(profile.username)}`;

  return {
    title: `${displayName} (@${profile.username}) — FRAMEKIT`,
    description: headline || profile.bioEn || 'Personal web identity on FRAMEKIT',
    alternates: {
      canonical: alternates[typedLocale],
      languages: alternates,
    },
    robots:
      profile.visibility === 'UNLISTED' ? { index: false, follow: false } : undefined,
    openGraph: {
      title: `${displayName} (@${profile.username})`,
      description: headline || profile.bioEn,
      images: [{ url: ogUrl, width: 1200, height: 630 }],
    },
  };
}

export default async function PublicProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; username: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { locale, username } = await params;
  const { token } = await searchParams;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const profile = await getPublicProfileByUsername(username, token);

  if (!profile) {
    notFound();
  }

  return (
    <ProfileRenderer
      profile={profile}
      locale={typedLocale}
      dict={dict}
      trackAnalytics={!profile.isDemoShowcase}
    />
  );
}
