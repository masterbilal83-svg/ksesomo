import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import { getAuthenticatedUser, verifySameOriginCsrf } from '@/lib/auth/session';
import { generateOpaqueToken } from '@/lib/auth/crypto';

const PublishSchema = z.object({
  visibility: z.enum(['PUBLIC', 'UNLISTED', 'PRIVATE']),
});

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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = PublishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 });
  }

  const profile = await prisma.profile.findFirst({
    where: { userId: user.id },
    include: { localizations: true, blocks: { orderBy: { sortOrder: 'asc' } } },
  });

  if (!profile) {
    return NextResponse.json({ error: 'PROFILE_NOT_FOUND' }, { status: 404 });
  }

  const unlistedToken =
    parsed.data.visibility === 'UNLISTED'
      ? profile.unlistedToken || generateOpaqueToken(16)
      : profile.unlistedToken;

  const result = await prisma.$transaction(async (tx) => {
    const lastVersion = await tx.profileVersion.findFirst({
      where: { profileId: profile.id },
      orderBy: { versionNum: 'desc' },
      select: { versionNum: true },
    });

    const nextVersion = (lastVersion?.versionNum ?? 0) + 1;

    const version = await tx.profileVersion.create({
      data: {
        profileId: profile.id,
        versionNum: nextVersion,
        isPublished: parsed.data.visibility !== 'PRIVATE',
        snapshotJson: JSON.parse(
          JSON.stringify({
            templateSlug: profile.templateSlug,
            localizations: profile.localizations,
            blocks: profile.blocks,
          })
        ),
      },
    });

    const updated = await tx.profile.update({
      where: { id: profile.id },
      data: {
        visibility: parsed.data.visibility,
        unlistedToken,
        publishedVersionId: version.id,
        publishedAt: parsed.data.visibility !== 'PRIVATE' ? new Date() : profile.publishedAt,
      },
    });

    return updated;
  });

  revalidatePath(`/en/u/${result.username}`);
  revalidatePath(`/ar/u/${result.username}`);
  revalidatePath('/en/explore');
  revalidatePath('/ar/explore');

  return NextResponse.json(
    {
      ok: true,
      visibility: result.visibility,
      unlistedToken: result.visibility === 'UNLISTED' ? result.unlistedToken : undefined,
      publishedAt: result.publishedAt,
    },
    { status: 200 }
  );
}
