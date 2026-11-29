import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import {
  categorizeDevice,
  categorizeReferrer,
  createDailyVisitorHash,
  isLikelyBot,
} from '@/lib/analytics/privacy';
import { checkRateLimit } from '@/lib/security/rate-limit';

const TrackSchema = z.object({
  username: z.string().min(3).max(30),
  eventType: z.enum(['view', 'click', 'qr', 'collection_view', 'drop_view']),
  dropSlug: z.string().max(80).optional(),
  blockId: z.string().max(64).optional(),
  linkId: z.string().max(64).optional(),
});

export async function POST(req: NextRequest) {
  const ua = req.headers.get('user-agent');
  if (isLikelyBot(ua)) {
    return NextResponse.json({ recorded: false, reason: 'bot_ignored' }, { status: 200 });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const rate = checkRateLimit(`track:${ip}`, 120, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ recorded: false, reason: 'rate_limited' }, { status: 429 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ recorded: false, reason: 'db_unconfigured' }, { status: 200 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const parsed = TrackSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 });
  }

  const profile = await prisma.profile.findUnique({
    where: { usernameNormalized: parsed.data.username.trim().toLowerCase() },
    select: { id: true, visibility: true },
  });

  if (!profile || profile.visibility === 'PRIVATE') {
    return NextResponse.json({ recorded: false }, { status: 200 });
  }

  const now = new Date();
  const dayUtcIso = now.toISOString().slice(0, 10);
  const dayUtc = new Date(`${dayUtcIso}T00:00:00.000Z`);
  const visitorHash = createDailyVisitorHash(ip, ua, dayUtcIso);
  const refCategory = categorizeReferrer(req.headers.get('referer'));
  const deviceCategory = categorizeDevice(ua);

  let dropId: string | null = null;
  if (parsed.data.dropSlug) {
    const drop = await prisma.drop.findUnique({
      where: { profileId_slug: { profileId: profile.id, slug: parsed.data.dropSlug } },
      select: { id: true },
    });
    dropId = drop?.id ?? null;
  }

  const evType = parsed.data.eventType;
  const isViewLike = evType === 'view' || evType === 'drop_view';

  try {
    let isNewUniqueVisitor = false;
    if (isViewLike) {
      const priorViewToday = await prisma.analyticsClickEvent.findFirst({
        where: {
          profileId: profile.id,
          visitorDailyHash: visitorHash,
          eventType: 'view',
          createdAt: { gte: dayUtc },
        },
        select: { id: true },
      });
      if (!priorViewToday) {
        isNewUniqueVisitor = true;
        await prisma.analyticsClickEvent.create({
          data: {
            profileId: profile.id,
            eventType: 'view',
            visitorDailyHash: visitorHash,
            referrerCategory: refCategory,
            deviceCategory,
          },
        });
      }
    } else if (evType === 'click') {
      await prisma.analyticsClickEvent.create({
        data: {
          profileId: profile.id,
          blockId: parsed.data.blockId || null,
          linkId: parsed.data.linkId || null,
          eventType: 'click',
          visitorDailyHash: visitorHash,
          referrerCategory: refCategory,
          deviceCategory,
        },
      });
    }

    const existing = await prisma.analyticsDaily.findFirst({
      where: { profileId: profile.id, dropId, dayUtc },
    });

    if (existing) {
      await prisma.analyticsDaily.update({
        where: { id: existing.id },
        data: {
          views: evType === 'view' ? { increment: 1 } : undefined,
          uniqueVisitors: isNewUniqueVisitor ? { increment: 1 } : undefined,
          linkClicks: evType === 'click' ? { increment: 1 } : undefined,
          qrScans: evType === 'qr' ? { increment: 1 } : undefined,
          collectionViews: evType === 'collection_view' ? { increment: 1 } : undefined,
          dropViews: evType === 'drop_view' ? { increment: 1 } : undefined,
          deviceMobile:
            isViewLike && deviceCategory === 'mobile' ? { increment: 1 } : undefined,
          deviceDesktop:
            isViewLike && deviceCategory === 'desktop' ? { increment: 1 } : undefined,
          referrerDirect:
            isViewLike && refCategory === 'direct' ? { increment: 1 } : undefined,
          referrerSocial:
            isViewLike && refCategory === 'social' ? { increment: 1 } : undefined,
          referrerSearch:
            isViewLike && refCategory === 'search' ? { increment: 1 } : undefined,
          referrerOther:
            isViewLike && refCategory === 'other' ? { increment: 1 } : undefined,
        },
      });
    } else {
      await prisma.analyticsDaily.create({
        data: {
          profileId: profile.id,
          dropId,
          dayUtc,
          views: evType === 'view' ? 1 : 0,
          uniqueVisitors: isNewUniqueVisitor ? 1 : 0,
          linkClicks: evType === 'click' ? 1 : 0,
          qrScans: evType === 'qr' ? 1 : 0,
          collectionViews: evType === 'collection_view' ? 1 : 0,
          dropViews: evType === 'drop_view' ? 1 : 0,
          deviceMobile: isViewLike && deviceCategory === 'mobile' ? 1 : 0,
          deviceDesktop: isViewLike && deviceCategory === 'desktop' ? 1 : 0,
          referrerDirect: isViewLike && refCategory === 'direct' ? 1 : 0,
          referrerSocial: isViewLike && refCategory === 'social' ? 1 : 0,
          referrerSearch: isViewLike && refCategory === 'search' ? 1 : 0,
          referrerOther: isViewLike && refCategory === 'other' ? 1 : 0,
        },
      });
    }

    return NextResponse.json({ recorded: true }, { status: 200 });
  } catch {
    return NextResponse.json({ recorded: false }, { status: 200 });
  }
}
