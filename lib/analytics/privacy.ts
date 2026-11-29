import crypto from 'node:crypto';
import { getRuntimeSecret } from '../env';

export type ReferrerCategory = 'direct' | 'social' | 'search' | 'other';
export type DeviceCategory = 'mobile' | 'desktop';

export function categorizeReferrer(referrerHeader: string | null | undefined): ReferrerCategory {
  if (!referrerHeader) return 'direct';
  const lower = referrerHeader.toLowerCase();
  if (
    lower.includes('instagram.') ||
    lower.includes('tiktok.') ||
    lower.includes('snapchat.') ||
    lower.includes('youtube.') ||
    lower.includes('youtu.be') ||
    lower.includes('discord.') ||
    lower.includes('t.co') ||
    lower.includes('x.com') ||
    lower.includes('linkedin.') ||
    lower.includes('whatsapp.')
  ) {
    return 'social';
  }
  if (
    lower.includes('google.') ||
    lower.includes('bing.') ||
    lower.includes('duckduckgo.') ||
    lower.includes('search.yahoo.')
  ) {
    return 'search';
  }
  return 'other';
}

export function categorizeDevice(userAgent: string | null | undefined): DeviceCategory {
  if (!userAgent) return 'desktop';
  return /mobile|android|iphone|ipad|ipod/i.test(userAgent) ? 'mobile' : 'desktop';
}

export function isLikelyBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  return /bot|crawler|spider|headless|curl|wget|python-requests|go-http-client|slurp/i.test(
    userAgent
  );
}

/**
 * Generates a daily rotating privacy-preserving hash so raw IP addresses are never stored.
 */
export function createDailyVisitorHash(
  ipAddress: string | null | undefined,
  userAgent: string | null | undefined,
  dayUtcIso: string
): string {
  const secret = getRuntimeSecret();
  const raw = `${dayUtcIso}:${ipAddress || 'unknown'}:${(userAgent || '').slice(0, 120)}`;
  return crypto.createHmac('sha256', secret).update(raw).digest('hex');
}
