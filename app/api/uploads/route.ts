import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/db';
import { getAuthenticatedUser, verifySameOriginCsrf } from '@/lib/auth/session';
import { canUploadMedia, getPlanQuotas } from '@/lib/plans/entitlements';
import { getStorageProvider } from '@/lib/storage/provider';
import { sanitizePlainText } from '@/lib/validation/security';

const MAX_SINGLE_FILE_BYTES = 8 * 1024 * 1024;

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });
  }

  const media = await prisma.profileMedia.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return NextResponse.json({ media }, { status: 200 });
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

  const storage = getStorageProvider();
  if (storage.kind === 'unconfigured') {
    return NextResponse.json(
      {
        error: 'STORAGE_NOT_CONFIGURED',
        message: 'Media uploads require Netlify Blobs in production.',
      },
      { status: 503 }
    );
  }

  const formData = await req.formData();
  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'FILE_REQUIRED' }, { status: 400 });
  }

  if (file.size <= 0 || file.size > MAX_SINGLE_FILE_BYTES) {
    return NextResponse.json(
      { error: 'FILE_SIZE_INVALID', maxBytes: MAX_SINGLE_FILE_BYTES },
      { status: 400 }
    );
  }

  const isPrivate = formData.get('isPrivate') === 'true';
  const allowPdf = formData.get('allowPdf') === 'true';
  const altText = sanitizePlainText(String(formData.get('altText') || ''), 240);

  const usageAgg = await prisma.profileMedia.aggregate({
    where: { userId: user.id },
    _sum: { sizeBytes: true },
  });
  const currentBytes = usageAgg._sum.sizeBytes ?? 0;

  if (!canUploadMedia(user.planCode, currentBytes, file.size)) {
    return NextResponse.json(
      {
        error: 'MEDIA_QUOTA_EXCEEDED',
        maxMediaBytes: getPlanQuotas(user.planCode).maxMediaBytes,
      },
      { status: 403 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  try {
    const stored = await storage.putObject({
      userId: user.id,
      bytes,
      mimeType: file.type,
      fileName: file.name,
      isPrivate,
      allowPdf,
    });

    const record = await prisma.profileMedia.create({
      data: {
        userId: user.id,
        objectKey: stored.objectKey,
        publicUrl: stored.publicUrl,
        mimeType: file.type,
        sizeBytes: file.size,
        altText: altText || null,
        isPrivate,
        storageKind: stored.storageKind,
      },
    });

    return NextResponse.json({ media: record }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'UPLOAD_FAILED';
    return NextResponse.json({ error: message }, { status: 400 });
  }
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
    return NextResponse.json({ error: 'MEDIA_ID_REQUIRED' }, { status: 400 });
  }

  const existing = await prisma.profileMedia.findUnique({
    where: { id },
  });

  if (!existing || existing.userId !== user.id) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const storage = getStorageProvider();
  await storage.deleteObject({
    objectKey: existing.objectKey,
    storageKind: existing.storageKind,
    isPrivate: existing.isPrivate,
  });

  await prisma.profileMedia.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true }, { status: 200 });
}
