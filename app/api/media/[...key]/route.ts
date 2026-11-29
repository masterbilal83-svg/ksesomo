import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getStorageProvider, isValidMediaObjectKey } from '@/lib/storage/provider';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key } = await context.params;
  const objectKey = Array.isArray(key) ? key.join('/') : '';

  if (!isValidMediaObjectKey(objectKey)) {
    return NextResponse.json({ error: 'INVALID_MEDIA_KEY' }, { status: 400 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });
  }

  const media = await prisma.profileMedia.findUnique({
    where: { objectKey },
    select: {
      id: true,
      userId: true,
      mimeType: true,
      isPrivate: true,
      storageKind: true,
    },
  });

  if (!media) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  if (media.isPrivate) {
    const user = await getAuthenticatedUser();
    if (!user || (user.id !== media.userId && user.role !== 'ADMIN' && user.role !== 'MODERATOR')) {
      return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
    }
  }

  const storage = getStorageProvider();
  const bytes = await storage.getObject({
    objectKey,
    storageKind: media.storageKind,
    isPrivate: media.isPrivate,
  });

  if (!bytes) {
    return NextResponse.json({ error: 'MEDIA_BLOB_NOT_FOUND' }, { status: 404 });
  }

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      'Content-Type': media.mimeType,
      'Content-Length': String(bytes.byteLength),
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': media.isPrivate
        ? 'private, no-store'
        : 'public, max-age=31536000, immutable',
    },
  });
}
