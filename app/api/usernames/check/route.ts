import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/db';
import { validateUsername } from '@/lib/validation/username';
import { checkRateLimit } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const rate = checkRateLimit(`username-check:${ip}`, 60, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: 'RATE_LIMIT_EXCEEDED' }, { status: 429 });
  }

  const raw = req.nextUrl.searchParams.get('username') || '';
  const check = validateUsername(raw);
  if (!check.valid) {
    return NextResponse.json({
      available: false,
      normalized: check.normalized,
      reason: check.errorCode,
      dbChecked: false,
    });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({
      available: true,
      normalized: check.normalized,
      reason: 'FORMAT_VALID_DB_UNCONFIGURED',
      dbChecked: false,
    });
  }

  try {
    const existing = await prisma.profile.findUnique({
      where: { usernameNormalized: check.normalized },
      select: { id: true },
    });
    return NextResponse.json({
      available: !existing,
      normalized: check.normalized,
      reason: existing ? 'TAKEN' : 'AVAILABLE',
      dbChecked: true,
    });
  } catch {
    return NextResponse.json({
      available: true,
      normalized: check.normalized,
      reason: 'DB_CHECK_UNAVAILABLE',
      dbChecked: false,
    });
  }
}
