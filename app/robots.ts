import type { MetadataRoute } from 'next';
import { getAppUrl } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  const appUrl = getAppUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/en', '/ar', '/en/explore', '/ar/explore', '/en/pricing', '/ar/pricing', '/en/u/', '/ar/u/'],
        disallow: [
          '/api/',
          '/en/dashboard',
          '/ar/dashboard',
          '/en/admin',
          '/ar/admin',
          '/en/login',
          '/ar/login',
          '/en/register',
          '/ar/register',
        ],
      },
    ],
    sitemap: `${appUrl}/sitemap.xml`,
  };
}
