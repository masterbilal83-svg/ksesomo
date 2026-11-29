import { getDictionary } from '@/lib/i18n';
import { isSupportedLocale, type Locale } from '@/lib/i18n/config';
import { getIntegrationStatus } from '@/lib/env';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import {
  createDefaultProfileDraft,
  TEMPLATE_FAMILIES,
  type ModularBlock,
  type ProfilePayload,
  type TemplateSlug,
  type ThemeTokens,
} from '@/lib/templates/catalog';
import { DashboardShell } from '@/components/studio/DashboardShell';
import { PageStudio } from '@/components/studio/PageStudio';

export const dynamic = 'force-dynamic';

export default async function DashboardProfileStudioPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ template?: string }>;
}) {
  const { locale } = await params;
  const { template } = await searchParams;
  const typedLocale: Locale = isSupportedLocale(locale) ? locale : 'en';
  const dict = getDictionary(typedLocale);
  const status = getIntegrationStatus();
  const user = await getAuthenticatedUser();
  const prisma = getPrisma();

  let initialProfile: ProfilePayload | null = null;
  let initialAvatarMediaId: string | null = null;
  let initialExploreOptIn = false;

  if (user && prisma) {
    const dbProfile = await prisma.profile.findFirst({
      where: { userId: user.id },
      include: {
        localizations: true,
        blocks: { orderBy: { sortOrder: 'asc' } },
        drops: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (dbProfile) {
      let avatarUrl = '/images/demo_avatar_samira.jpg';
      if (dbProfile.avatarMediaId) {
        const avatarMedia = await prisma.profileMedia.findFirst({
          where: { id: dbProfile.avatarMediaId, userId: user.id },
          select: { id: true, publicUrl: true, objectKey: true },
        });
        if (avatarMedia) {
          initialAvatarMediaId = avatarMedia.id;
          avatarUrl = avatarMedia.publicUrl || `/api/media/${avatarMedia.objectKey}`;
        }
      }
      initialExploreOptIn = dbProfile.exploreOptIn;

      const locEn = dbProfile.localizations.find((l) => l.locale === 'en');
      const locAr = dbProfile.localizations.find((l) => l.locale === 'ar');
      const baseTpl =
        TEMPLATE_FAMILIES.find((t) => t.slug === dbProfile.templateSlug) ?? TEMPLATE_FAMILIES[0];
      const overrides = (dbProfile.themeOverridesJson ?? {}) as Partial<ThemeTokens>;
      initialProfile = {
        username: dbProfile.username,
        isDemoShowcase: false,
        visibility: dbProfile.visibility,
        exploreCategory: dbProfile.exploreCategory || baseTpl.category,
        templateSlug: baseTpl.slug,
        hideBranding: dbProfile.hideBranding,
        tokens: { ...baseTpl.tokens, ...overrides },
        displayNameEn: locEn?.displayName || dbProfile.username,
        displayNameAr: locAr?.displayName || locEn?.displayName || dbProfile.username,
        headlineEn: locEn?.headline || '',
        headlineAr: locAr?.headline || '',
        bioEn: locEn?.bio || '',
        bioAr: locAr?.bio || '',
        coarseLocationEn: locEn?.coarseLocation || '',
        coarseLocationAr: locAr?.coarseLocation || '',
        avatarUrl,
        blocks: dbProfile.blocks.map((b) => ({
          id: b.id,
          type: b.blockType as ModularBlock['type'],
          visible: b.isVisible,
          titleEn: b.titleEn || '',
          titleAr: b.titleAr || '',
          variant: (b.variant as ModularBlock['variant']) || 'default',
          config: (b.configJson ?? {}) as Record<string, unknown>,
        })),
        drops: dbProfile.drops.map((d) => ({
          slug: d.slug,
          titleEn: d.titleEn,
          titleAr: d.titleAr || d.titleEn,
          summaryEn: d.summaryEn || '',
          summaryAr: d.summaryAr || d.summaryEn || '',
          coverUrl: d.coverUrl || '/images/template_creator_cover.jpg',
          rsvpEnabled: d.rsvpEnabled,
          blocks: [],
        })),
      };
    }
  }

  if (!initialProfile) {
    const validTemplate = TEMPLATE_FAMILIES.some((t) => t.slug === template)
      ? (template as TemplateSlug)
      : 'minimal-personal';
    initialProfile = createDefaultProfileDraft(validTemplate);
  }

  return (
    <DashboardShell
      locale={typedLocale}
      dict={dict}
      activeNav="profile"
      dbConfigured={status.databaseConfigured}
      userEmail={user?.email}
      userRole={user?.role}
    >
      <PageStudio
        locale={typedLocale}
        dict={dict}
        initialProfile={initialProfile}
        initialAvatarMediaId={initialAvatarMediaId}
        initialExploreOptIn={initialExploreOptIn}
        isAuthenticated={Boolean(user)}
        dbConfigured={status.databaseConfigured}
      />
    </DashboardShell>
  );
}
