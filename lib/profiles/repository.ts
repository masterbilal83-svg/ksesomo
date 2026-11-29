import { getPrisma } from '../db';
import {
  DEMO_PROFILES,
  TEMPLATE_FAMILIES,
  type DemoDrop,
  type ModularBlock,
  type ProfilePayload,
  type TemplateSlug,
  type ThemeTokens,
} from '../templates/catalog';
import { normalizeUsername } from '../validation/username';

export async function getPublicProfileByUsername(
  rawUsername: string,
  unlistedToken?: string
): Promise<ProfilePayload | null> {
  const normalized = normalizeUsername(rawUsername);
  const prisma = getPrisma();

  if (prisma) {
    try {
      const record = await prisma.profile.findUnique({
        where: { usernameNormalized: normalized },
        include: {
          localizations: true,
          blocks: { where: { isVisible: true }, orderBy: { sortOrder: 'asc' } },
          collections: {
            where: { isVisible: true },
            orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
            include: { items: { orderBy: { sortOrder: 'asc' } } },
          },
          drops: {
            where: { visibility: 'PUBLIC' },
            include: { blocks: { where: { isVisible: true }, orderBy: { sortOrder: 'asc' } } },
          },
          theme: true,
        },
      });

      if (record) {
        if (record.visibility === 'PRIVATE') {
          return {
            username: record.username,
            isDemoShowcase: false,
            visibility: 'PRIVATE',
            exploreCategory: record.exploreCategory || 'personal',
            templateSlug: (record.templateSlug as TemplateSlug) || 'minimal-personal',
            hideBranding: record.hideBranding,
            tokens: TEMPLATE_FAMILIES[0].tokens,
            displayNameEn: record.username,
            displayNameAr: record.username,
            headlineEn: '',
            headlineAr: '',
            bioEn: '',
            bioAr: '',
            coarseLocationEn: '',
            coarseLocationAr: '',
            avatarUrl: '',
            blocks: [],
            drops: [],
          };
        }

        if (record.visibility === 'UNLISTED' && record.unlistedToken !== unlistedToken) {
          return null;
        }

        let avatarUrl = '/images/demo_avatar_samira.jpg';
        if (record.avatarMediaId) {
          const avatarMedia = await prisma.profileMedia.findFirst({
            where: { id: record.avatarMediaId, userId: record.userId, isPrivate: false },
            select: { publicUrl: true, objectKey: true },
          });
          if (avatarMedia) {
            avatarUrl = avatarMedia.publicUrl || `/api/media/${avatarMedia.objectKey}`;
          }
        }

        const locEn = record.localizations.find((l) => l.locale === 'en');
        const locAr = record.localizations.find((l) => l.locale === 'ar');
        const baseTemplate =
          TEMPLATE_FAMILIES.find((t) => t.slug === record.templateSlug) ?? TEMPLATE_FAMILIES[0];
        const overrides = (record.themeOverridesJson ?? {}) as Partial<ThemeTokens>;

        const mappedBlocks: ModularBlock[] = record.blocks.map((b) => ({
          id: b.id,
          type: b.blockType as ModularBlock['type'],
          visible: b.isVisible,
          titleEn: b.titleEn || '',
          titleAr: b.titleAr || b.titleEn || '',
          variant: (b.variant as ModularBlock['variant']) || 'default',
          config: (b.configJson ?? {}) as Record<string, unknown>,
        }));

        if (record.collections.length > 0) {
          mappedBlocks.push({
            id: `db-collections-${record.id}`,
            type: 'collections',
            visible: true,
            titleEn: 'Collections',
            titleAr: 'المجموعات',
            variant: 'default',
            config: {
              collections: record.collections.map((col) => ({
                titleEn: col.titleEn,
                titleAr: col.titleAr || col.titleEn,
                descriptionEn: col.descriptionEn || '',
                descriptionAr: col.descriptionAr || col.descriptionEn || '',
                items: col.items.map((it) => ({
                  title: it.titleEn,
                  titleAr: it.titleAr || it.titleEn,
                  description: it.description || '',
                  url: it.url || '',
                  imageUrl: it.imageUrl || '',
                })),
              })),
            },
          });
        }

        return {
          username: record.username,
          isDemoShowcase: false,
          visibility: record.visibility,
          exploreCategory: record.exploreCategory || 'personal',
          templateSlug: baseTemplate.slug,
          hideBranding: record.hideBranding,
          tokens: { ...baseTemplate.tokens, ...overrides },
          displayNameEn: locEn?.displayName || record.username,
          displayNameAr: locAr?.displayName || locEn?.displayName || record.username,
          headlineEn: locEn?.headline || '',
          headlineAr: locAr?.headline || locEn?.headline || '',
          bioEn: locEn?.bio || '',
          bioAr: locAr?.bio || locEn?.bio || '',
          coarseLocationEn: locEn?.coarseLocation || '',
          coarseLocationAr: locAr?.coarseLocation || locEn?.coarseLocation || '',
          avatarUrl,
          blocks: mappedBlocks,
          drops: record.drops.map((d) => ({
            slug: d.slug,
            titleEn: d.titleEn,
            titleAr: d.titleAr || d.titleEn,
            summaryEn: d.summaryEn || '',
            summaryAr: d.summaryAr || d.summaryEn || '',
            coverUrl: d.coverUrl || '/images/template_creator_cover.jpg',
            startsAt: d.startsAt?.toISOString(),
            endsAt: d.endsAt?.toISOString(),
            rsvpEnabled: d.rsvpEnabled,
            blocks: d.blocks.map((db) => ({
              id: db.id,
              type: db.blockType as ModularBlock['type'],
              visible: db.isVisible,
              titleEn: '',
              titleAr: '',
              variant: 'default',
              config: (db.configJson ?? {}) as Record<string, unknown>,
            })),
          })),
        };
      }
    } catch {
      // Fall through only to clearly labeled demo showcase templates if handle matches a template demo
    }
  }

  return DEMO_PROFILES[normalized] ?? null;
}

export async function getPublicDropBySlug(
  username: string,
  dropSlug: string
): Promise<{ profile: ProfilePayload; drop: DemoDrop } | null> {
  const profile = await getPublicProfileByUsername(username);
  if (!profile || profile.visibility === 'PRIVATE') return null;
  const drop = profile.drops.find((d) => d.slug === dropSlug);
  if (!drop) return null;
  return { profile, drop };
}

export async function listExploreProfiles(category?: string): Promise<{
  profiles: ProfilePayload[];
  usingDemoShowcase: boolean;
}> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const records = await prisma.profile.findMany({
        where: {
          visibility: 'PUBLIC',
          exploreOptIn: true,
          user: { isMinorProtected: false, status: 'ACTIVE' },
          ...(category && category !== 'all' ? { exploreCategory: category } : {}),
        },
        include: { localizations: true },
        take: 24,
        orderBy: { publishedAt: 'desc' },
      });

      const mapped: ProfilePayload[] = records.map((r) => {
        const locEn = r.localizations.find((l) => l.locale === 'en');
        const locAr = r.localizations.find((l) => l.locale === 'ar');
        const tpl =
          TEMPLATE_FAMILIES.find((t) => t.slug === r.templateSlug) ?? TEMPLATE_FAMILIES[0];
        return {
          username: r.username,
          isDemoShowcase: false,
          visibility: 'PUBLIC',
          exploreCategory: r.exploreCategory || tpl.category,
          templateSlug: tpl.slug,
          hideBranding: r.hideBranding,
          tokens: tpl.tokens,
          displayNameEn: locEn?.displayName || r.username,
          displayNameAr: locAr?.displayName || locEn?.displayName || r.username,
          headlineEn: locEn?.headline || '',
          headlineAr: locAr?.headline || locEn?.headline || '',
          bioEn: locEn?.bio || '',
          bioAr: locAr?.bio || locEn?.bio || '',
          coarseLocationEn: locEn?.coarseLocation || '',
          coarseLocationAr: locAr?.coarseLocation || locEn?.coarseLocation || '',
          avatarUrl: tpl.previewImage,
          blocks: [],
          drops: [],
        };
      });

      return { profiles: mapped, usingDemoShowcase: false };
    } catch {
      // Fall through to demo showcase if PostgreSQL schema isn't migrated yet
    }
  }

  const allDemo = Object.values(DEMO_PROFILES);
  const filtered =
    category && category !== 'all'
      ? allDemo.filter((p) => p.exploreCategory === category)
      : allDemo;
  return { profiles: filtered, usingDemoShowcase: true };
}
