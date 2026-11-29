import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getPrisma } from '@/lib/db';
import { getAuthenticatedUser, verifySameOriginCsrf } from '@/lib/auth/session';
import { sanitizePlainText } from '@/lib/validation/security';
import {
  CreateCollectionSchema,
  UpdateCollectionSchema,
  normalizeCollectionItems,
} from '@/lib/validation/collections';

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
      collections: {
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        include: { items: { orderBy: { sortOrder: 'asc' } } },
      },
    },
  });

  return NextResponse.json({ collections: profile?.collections ?? [] }, { status: 200 });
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

  const parsed = CreateCollectionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const profile = await prisma.profile.findFirst({
    where: { userId: user.id },
    include: { _count: { select: { collections: true } } },
  });
  if (!profile) {
    return NextResponse.json({ error: 'PROFILE_NOT_FOUND' }, { status: 404 });
  }

  if (profile._count.collections >= 30) {
    return NextResponse.json({ error: 'COLLECTION_LIMIT_REACHED' }, { status: 403 });
  }

  const normalizedItems = normalizeCollectionItems(parsed.data.items);

  try {
    const collection = await prisma.profileCollection.create({
      data: {
        profileId: profile.id,
        slug: parsed.data.slug.toLowerCase(),
        titleEn: sanitizePlainText(parsed.data.titleEn, 120),
        titleAr: sanitizePlainText(parsed.data.titleAr || parsed.data.titleEn, 120),
        descriptionEn: sanitizePlainText(parsed.data.descriptionEn, 320),
        descriptionAr: sanitizePlainText(parsed.data.descriptionAr, 320),
        sortOrder: profile._count.collections,
        isVisible: parsed.data.isVisible,
        items: {
          create: normalizedItems,
        },
      },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    });

    revalidatePath(`/en/u/${profile.username}`);
    revalidatePath(`/ar/u/${profile.username}`);

    return NextResponse.json({ collection }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'COLLECTION_SLUG_CONFLICT' }, { status: 409 });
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

  const parsed = UpdateCollectionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const existing = await prisma.profileCollection.findUnique({
    where: { id: parsed.data.id },
    include: { profile: { select: { userId: true, username: true } } },
  });

  if (!existing || existing.profile.userId !== user.id) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (parsed.data.items !== undefined) {
      await tx.collectionItem.deleteMany({ where: { collectionId: existing.id } });
    }

    return tx.profileCollection.update({
      where: { id: existing.id },
      data: {
        titleEn:
          parsed.data.titleEn !== undefined
            ? sanitizePlainText(parsed.data.titleEn, 120)
            : undefined,
        titleAr:
          parsed.data.titleAr !== undefined
            ? sanitizePlainText(parsed.data.titleAr, 120)
            : undefined,
        descriptionEn:
          parsed.data.descriptionEn !== undefined
            ? sanitizePlainText(parsed.data.descriptionEn, 320)
            : undefined,
        descriptionAr:
          parsed.data.descriptionAr !== undefined
            ? sanitizePlainText(parsed.data.descriptionAr, 320)
            : undefined,
        sortOrder: parsed.data.sortOrder,
        isVisible: parsed.data.isVisible,
        ...(parsed.data.items !== undefined
          ? { items: { create: normalizeCollectionItems(parsed.data.items) } }
          : {}),
      },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    });
  });

  revalidatePath(`/en/u/${existing.profile.username}`);
  revalidatePath(`/ar/u/${existing.profile.username}`);

  return NextResponse.json({ collection: updated }, { status: 200 });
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
    return NextResponse.json({ error: 'COLLECTION_ID_REQUIRED' }, { status: 400 });
  }

  const existing = await prisma.profileCollection.findUnique({
    where: { id },
    include: { profile: { select: { userId: true, username: true } } },
  });

  if (!existing || existing.profile.userId !== user.id) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  await prisma.profileCollection.delete({ where: { id: existing.id } });
  revalidatePath(`/en/u/${existing.profile.username}`);
  revalidatePath(`/ar/u/${existing.profile.username}`);

  return NextResponse.json({ ok: true }, { status: 200 });
}
