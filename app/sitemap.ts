import type { MetadataRoute } from 'next';
import { getAppUrl } from '@/lib/env';
import { getPrisma } from '@/lib/db';
import { DEMO_PROFILES } from '@/lib/templates/catalog';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = getAppUrl();
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: `${appUrl}/en`, lastModified: now, priority: 1.0 },
    { url: `${appUrl}/ar`, lastModified: now, priority: 1.0 },
    { url: `${appUrl}/en/explore`, lastModified: now, priority: 0.8 },
    { url: `${appUrl}/ar/explore`, lastModified: now, priority: 0.8 },
    { url: `${appUrl}/en/pricing`, lastModified: now, priority: 0.7 },
    { url: `${appUrl}/ar/pricing`, lastModified: now, priority: 0.7 },
  ];

  const prisma = getPrisma();
  if (prisma) {
    try {
      const publicProfiles = await prisma.profile.findMany({
        where: { visibility: 'PUBLIC' },
        select: {
          username: true,
          updatedAt: true,
          drops: {
            where: { visibility: 'PUBLIC' },
            select: { slug: true, updatedAt: true },
          },
        },
        take: 500,
      });

      for (const p of publicProfiles) {
        entries.push({ url: `${appUrl}/en/u/${p.username}`, lastModified: p.updatedAt, priority: 0.8 });
        entries.push({ url: `${appUrl}/ar/u/${p.username}`, lastModified: p.updatedAt, priority: 0.8 });
        for (const d of p.drops) {
          entries.push({ url: `${appUrl}/en/u/${p.username}/drops/${d.slug}`, lastModified: d.updatedAt, priority: 0.6 });
          entries.push({ url: `${appUrl}/ar/u/${p.username}/drops/${d.slug}`, lastModified: d.updatedAt, priority: 0.6 });
        }
      }
      return entries;
    } catch {
      // Fallback to static routes + demo showcase
    }
  }

  for (const demo of Object.values(DEMO_PROFILES)) {
    entries.push({ url: `${appUrl}/en/u/${demo.username}`, lastModified: now, priority: 0.6 });
    entries.push({ url: `${appUrl}/ar/u/${demo.username}`, lastModified: now, priority: 0.6 });
    for (const drop of demo.drops) {
      entries.push({ url: `${appUrl}/en/u/${demo.username}/drops/${drop.slug}`, lastModified: now, priority: 0.5 });
      entries.push({ url: `${appUrl}/ar/u/${demo.username}/drops/${drop.slug}`, lastModified: now, priority: 0.5 });
    }
  }

  return entries;
}
