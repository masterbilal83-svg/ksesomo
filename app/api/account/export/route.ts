import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ error: 'DATABASE_UNAVAILABLE' }, { status: 503 });

  const data = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      preferredLocale: true,
      createdAt: true,
      profiles: {
        include: {
          localizations: true,
          blocks: true,
          collections: { include: { items: true } },
          drops: true,
        },
      },
    },
  });

  return new NextResponse(JSON.stringify(data, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="framekit-export.json"',
    },
  });
}
