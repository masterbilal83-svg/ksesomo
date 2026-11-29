import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }

  const prisma = getPrisma();
  const profile = prisma
    ? await prisma.profile.findFirst({
        where: { userId: user.id },
        select: { id: true, username: true, visibility: true, templateSlug: true },
      })
    : null;

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        preferredLocale: user.preferredLocale,
        planCode: user.planCode,
      },
      profile,
    },
    { status: 200 }
  );
}
