import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import { getAuthenticatedUser, verifySameOriginCsrf } from '@/lib/auth/session';
import { canCreateDrop, getPlanQuotas } from '@/lib/plans/entitlements';
import { sanitizePlainText } from '@/lib/validation/security';
import { sanitizeMediaOrExternalUrl } from '@/lib/validation/collections';

const CreateDropSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/),
  titleEn: z.string().min(2).max(140),
  titleAr: z.string().max(140).optional().default(''),
  summaryEn: z.string().max(320).optional().default(''),
  summaryAr: z.string().max(320).optional().default(''),
  coverUrl: z.string().max(1024).optional().default(''),
  bodyEn: z.string().max(2000).optional().default(''),
  bodyAr: z.string().max(2000).optional().default(''),
  visibility: z.enum(['PUBLIC', 'UNLISTED', 'PRIVATE']).default('PRIVATE'),
  rsvpEnabled: z.boolean().optional().default(false),
});

const UpdateDropSchema = z.object({
  id: z.string().uuid(),
  titleEn: z.string().min(2).max(140).optional(),
  titleAr: z.string().max(140).optional(),
  summaryEn: z.string().max(320).optional(),
  summaryAr: z.string().max(320).optional(),
  coverUrl: z.string().max(1024).optional(),
  visibility: z.enum(['PUBLIC', 'UNLISTED', 'PRIVATE']).optional(),
  rsvpEnabled: z.boolean().optional(),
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
      drops: {
        orderBy: { createdAt: 'desc' },
        include: { blocks: { orderBy: { sortOrder: 'asc' } } },
      },
    },
  });

  return NextResponse.json({ drops: profile?.drops ?? [] }, { status: 200 });
}

export async function POST(req: NextRequest) {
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

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = CreateDropSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const profile = await prisma.profile.findFirst({
    where: { userId: user.id },
    include: { _count: { select: { drops: true } } },
  });
  if (!profile) {
    return NextResponse.json({ error: 'PROFILE_NOT_FOUND' }, { status: 404 });
  }

  if (!canCreateDrop(user.planCode, profile._count.drops)) {
    return NextResponse.json(
      { error: 'DROP_QUOTA_EXCEEDED', maxDrops: getPlanQuotas(user.planCode).maxDrops },
      { status: 403 }
    );
  }

  const safeCover = parsed.data.coverUrl ? sanitizeMediaOrExternalUrl(parsed.data.coverUrl) : null;
  const cleanBodyEn = sanitizePlainText(parsed.data.bodyEn, 2000);
  const cleanBodyAr = sanitizePlainText(parsed.data.bodyAr || parsed.data.bodyEn, 2000);

  try {
    const drop = await prisma.drop.create({
      data: {
        profileId: profile.id,
        slug: parsed.data.slug.toLowerCase(),
        titleEn: sanitizePlainText(parsed.data.titleEn, 140),
        titleAr: sanitizePlainText(parsed.data.titleAr || parsed.data.titleEn, 140),
        summaryEn: sanitizePlainText(parsed.data.summaryEn, 320),
        summaryAr: sanitizePlainText(parsed.data.summaryAr, 320),
        coverUrl: safeCover,
        visibility: parsed.data.visibility,
        rsvpEnabled: parsed.data.rsvpEnabled,
        publishedAt: parsed.data.visibility !== 'PRIVATE' ? new Date() : null,
        ...(cleanBodyEn
          ? {
              blocks: {
                create: [
                  {
                    blockType: 'customText',
                    sortOrder: 0,
                    isVisible: true,
                    configJson: {
                      bodyEn: cleanBodyEn,
                      bodyAr: cleanBodyAr,
                    },
                  },
                ],
              },
            }
          : {}),
      },
      include: { blocks: true },
    });

    revalidatePath(`/en/u/${profile.username}`);
    revalidatePath(`/ar/u/${profile.username}`);
    revalidatePath(`/en/u/${profile.username}/drops/${drop.slug}`);
    revalidatePath(`/ar/u/${profile.username}/drops/${drop.slug}`);

    return NextResponse.json({ drop }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'DROP_SLUG_CONFLICT' }, { status: 409 });
  }
}

export async function PATCH(req: NextRequest) {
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

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = UpdateDropSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const existing = await prisma.drop.findUnique({
    where: { id: parsed.data.id },
    include: { profile: { select: { userId: true, username: true } } },
  });

  if (!existing || existing.profile.userId !== user.id) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const nextCover =
    parsed.data.coverUrl !== undefined
      ? sanitizeMediaOrExternalUrl(parsed.data.coverUrl)
      : undefined;

  const updated = await prisma.drop.update({
    where: { id: existing.id },
    data: {
      titleEn:
        parsed.data.titleEn !== undefined
          ? sanitizePlainText(parsed.data.titleEn, 140)
          : undefined,
      titleAr:
        parsed.data.titleAr !== undefined
          ? sanitizePlainText(parsed.data.titleAr, 140)
          : undefined,
      summaryEn:
        parsed.data.summaryEn !== undefined
          ? sanitizePlainText(parsed.data.summaryEn, 320)
          : undefined,
      summaryAr:
        parsed.data.summaryAr !== undefined
          ? sanitizePlainText(parsed.data.summaryAr, 320)
          : undefined,
      coverUrl: nextCover,
      visibility: parsed.data.visibility,
      rsvpEnabled: parsed.data.rsvpEnabled,
      publishedAt:
        parsed.data.visibility && parsed.data.visibility !== 'PRIVATE' && !existing.publishedAt
          ? new Date()
          : undefined,
    },
  });

  revalidatePath(`/en/u/${existing.profile.username}`);
  revalidatePath(`/ar/u/${existing.profile.username}`);
  revalidatePath(`/en/u/${existing.profile.username}/drops/${existing.slug}`);
  revalidatePath(`/ar/u/${existing.profile.username}/drops/${existing.slug}`);

  return NextResponse.json({ drop: updated }, { status: 200 });
}

export async function DELETE(req: NextRequest) {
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

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ error: 'DROP_ID_REQUIRED' }, { status: 400 });
  }

  const existing = await prisma.drop.findUnique({
    where: { id },
    include: { profile: { select: { userId: true, username: true } } },
  });

  if (!existing || existing.profile.userId !== user.id) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  await prisma.drop.delete({ where: { id: existing.id } });

  revalidatePath(`/en/u/${existing.profile.username}`);
  revalidatePath(`/ar/u/${existing.profile.username}`);
  revalidatePath(`/en/u/${existing.profile.username}/drops/${existing.slug}`);
  revalidatePath(`/ar/u/${existing.profile.username}/drops/${existing.slug}`);

  return NextResponse.json({ ok: true }, { status: 200 });
}
