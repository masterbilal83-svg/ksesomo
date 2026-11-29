import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import { getAuthenticatedUser, verifySameOriginCsrf } from '@/lib/auth/session';
import { canAddBlock, canUseThemeMinPlan, getPlanQuotas } from '@/lib/plans/entitlements';
import { sanitizePlainText } from '@/lib/validation/security';
import { TEMPLATE_FAMILIES } from '@/lib/templates/catalog';

const BlockSchema = z.object({
  id: z.string().min(1).max(64),
  type: z.enum([
    'identity',
    'socialLinks',
    'featuredLinks',
    'showcaseGrid',
    'gallery',
    'collections',
    'currentDrop',
    'status',
    'countdown',
    'contactCard',
    'downloadCard',
    'cvResume',
    'services',
    'embed',
    'customText',
  ]),
  visible: z.boolean(),
  titleEn: z.string().max(120),
  titleAr: z.string().max(120),
  variant: z.enum(['default', 'compact', 'editorial']),
  config: z.record(z.string(), z.unknown()),
});

const UpdateProfileSchema = z.object({
  templateSlug: z.string().max(64),
  displayNameEn: z.string().min(1).max(100),
  displayNameAr: z.string().max(100),
  headlineEn: z.string().max(160),
  headlineAr: z.string().max(160),
  bioEn: z.string().max(1000),
  bioAr: z.string().max(1000),
  coarseLocationEn: z.string().max(80).optional().default(''),
  coarseLocationAr: z.string().max(80).optional().default(''),
  exploreOptIn: z.boolean().optional().default(false),
  exploreCategory: z.string().max(48).optional().default('personal'),
  hideBranding: z.boolean().optional().default(false),
  avatarMediaId: z.string().uuid().optional().nullable(),
  tokens: z.object({
    background: z.string().max(32),
    surface: z.string().max(32),
    text: z.string().max(32),
    mutedText: z.string().max(32),
    accent: z.string().max(32),
    border: z.string().max(32),
    radius: z.string().max(16),
    fontDisplay: z.enum(['plus-jakarta', 'outfit', 'bricolage', 'manrope', 'cormorant']),
  }),
  blocks: z.array(BlockSchema).max(60),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }
  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });
  }

  const profile = await prisma.profile.findFirst({
    where: { userId: user.id },
    include: {
      localizations: true,
      blocks: { orderBy: { sortOrder: 'asc' } },
      drops: { orderBy: { createdAt: 'desc' } },
    },
  });

  return NextResponse.json({ profile }, { status: 200 });
}

export async function PUT(req: NextRequest) {
  if (!(await verifySameOriginCsrf(req))) {
    return NextResponse.json({ error: 'CSRF_ORIGIN_MISMATCH' }, { status: 403 });
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = UpdateProfileSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const tpl = TEMPLATE_FAMILIES.find((t) => t.slug === data.templateSlug);
  if (!tpl) {
    return NextResponse.json({ error: 'INVALID_TEMPLATE' }, { status: 400 });
  }

  if (!canUseThemeMinPlan(user.planCode, tpl.minPlanCode)) {
    return NextResponse.json({ error: 'PLAN_UPGRADE_REQUIRED_FOR_TEMPLATE' }, { status: 403 });
  }

  const quotas = getPlanQuotas(user.planCode);
  if (!canAddBlock(user.planCode, Math.max(0, data.blocks.length - 1))) {
    return NextResponse.json(
      { error: 'BLOCK_QUOTA_EXCEEDED', maxBlocks: quotas.maxBlocks },
      { status: 403 }
    );
  }

  const profile = await prisma.profile.findFirst({
    where: { userId: user.id },
  });
  if (!profile) {
    return NextResponse.json({ error: 'PROFILE_NOT_FOUND' }, { status: 404 });
  }

  // Enforce minor-safety defaults: minors cannot opt into public directory or hide branding on free
  const safeExploreOptIn = user.isMinorProtected ? false : data.exploreOptIn;
  const safeHideBranding = quotas.removeBrandingAllowed ? data.hideBranding : false;

  await prisma.$transaction(async (tx) => {
    let validatedAvatarMediaId: string | null | undefined = undefined;
    if (data.avatarMediaId === null) {
      validatedAvatarMediaId = null;
    } else if (data.avatarMediaId) {
      const ownedMedia = await tx.profileMedia.findFirst({
        where: { id: data.avatarMediaId, userId: user.id, isPrivate: false },
        select: { id: true },
      });
      if (ownedMedia) {
        validatedAvatarMediaId = ownedMedia.id;
      }
    }

    await tx.profile.update({
      where: { id: profile.id },
      data: {
        templateSlug: tpl.slug,
        exploreOptIn: safeExploreOptIn,
        exploreCategory: data.exploreCategory,
        hideBranding: safeHideBranding,
        ...(validatedAvatarMediaId !== undefined ? { avatarMediaId: validatedAvatarMediaId } : {}),
        themeOverridesJson: JSON.parse(JSON.stringify(data.tokens)),
      },
    });

    await tx.profileLocalization.upsert({
      where: { profileId_locale: { profileId: profile.id, locale: 'en' } },
      update: {
        displayName: sanitizePlainText(data.displayNameEn, 100),
        headline: sanitizePlainText(data.headlineEn, 160),
        bio: sanitizePlainText(data.bioEn, 1000),
        coarseLocation: user.isMinorProtected
          ? ''
          : sanitizePlainText(data.coarseLocationEn, 80),
      },
      create: {
        profileId: profile.id,
        locale: 'en',
        displayName: sanitizePlainText(data.displayNameEn, 100),
        headline: sanitizePlainText(data.headlineEn, 160),
        bio: sanitizePlainText(data.bioEn, 1000),
        coarseLocation: user.isMinorProtected
          ? ''
          : sanitizePlainText(data.coarseLocationEn, 80),
      },
    });

    await tx.profileLocalization.upsert({
      where: { profileId_locale: { profileId: profile.id, locale: 'ar' } },
      update: {
        displayName: sanitizePlainText(data.displayNameAr || data.displayNameEn, 100),
        headline: sanitizePlainText(data.headlineAr, 160),
        bio: sanitizePlainText(data.bioAr, 1000),
        coarseLocation: user.isMinorProtected
          ? ''
          : sanitizePlainText(data.coarseLocationAr, 80),
      },
      create: {
        profileId: profile.id,
        locale: 'ar',
        displayName: sanitizePlainText(data.displayNameAr || data.displayNameEn, 100),
        headline: sanitizePlainText(data.headlineAr, 160),
        bio: sanitizePlainText(data.bioAr, 1000),
        coarseLocation: user.isMinorProtected
          ? ''
          : sanitizePlainText(data.coarseLocationAr, 80),
      },
    });

    await tx.profileBlock.deleteMany({ where: { profileId: profile.id } });
    if (data.blocks.length > 0) {
      await tx.profileBlock.createMany({
        data: data.blocks.map((blk, idx) => ({
          profileId: profile.id,
          blockType: blk.type,
          titleEn: sanitizePlainText(blk.titleEn, 120),
          titleAr: sanitizePlainText(blk.titleAr, 120),
          sortOrder: idx,
          isVisible: blk.visible,
          variant: blk.variant,
          configJson: JSON.parse(JSON.stringify(blk.config)),
        })),
      });
    }
  });

  return NextResponse.json({ ok: true, savedAt: new Date().toISOString() }, { status: 200 });
}
