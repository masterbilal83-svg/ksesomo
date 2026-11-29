const SAFE_URL_PROTOCOLS = new Set(['https:', 'http:']);

const ALLOWED_EMBED_HOSTS = new Map<string, string>([
  ['youtube.com', 'youtube'],
  ['www.youtube.com', 'youtube'],
  ['youtu.be', 'youtube'],
  ['vimeo.com', 'vimeo'],
  ['player.vimeo.com', 'vimeo'],
  ['open.spotify.com', 'spotify'],
  ['soundcloud.com', 'soundcloud'],
  ['www.figma.com', 'figma'],
  ['figma.com', 'figma'],
]);

export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 1024) return null;
  if (/^[\s\u0000-\u001F]*(javascript|data|vbscript|file):/i.test(trimmed)) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (!SAFE_URL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    if (!parsed.hostname) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  if (/^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) {
    return true;
  }
  const match172 = /^172\.(\d+)\./.exec(host);
  if (match172) {
    const second = Number(match172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

export function validateCustomDomainHostname(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  if (!cleaned || cleaned.length > 253) return null;
  if (isPrivateOrLoopbackHost(cleaned)) return null;
  if (!/^(?=.{3,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(cleaned)) {
    return null;
  }
  if (cleaned.endsWith('framekit.example') || cleaned.endsWith('framekit.app')) {
    return null;
  }
  return cleaned;
}

export interface SafeEmbedResult {
  provider: string;
  embedUrl: string;
}

export function parseSafeEmbedUrl(raw: string): SafeEmbedResult | null {
  const safe = sanitizeExternalUrl(raw);
  if (!safe) return null;
  try {
    const url = new URL(safe);
    const provider = ALLOWED_EMBED_HOSTS.get(url.hostname.toLowerCase());
    if (!provider) return null;

    if (provider === 'youtube') {
      let videoId = '';
      if (url.hostname === 'youtu.be') {
        videoId = url.pathname.replace(/^\//, '').split('/')[0] ?? '';
      } else if (url.pathname.startsWith('/embed/')) {
        videoId = url.pathname.split('/')[2] ?? '';
      } else {
        videoId = url.searchParams.get('v') ?? '';
      }
      if (!/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
      return {
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      };
    }

    if (provider === 'vimeo') {
      const id = url.pathname.replace(/^\//, '').split('/').pop() ?? '';
      if (!/^\d{5,14}$/.test(id)) return null;
      return {
        provider: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${id}`,
      };
    }

    if (provider === 'spotify') {
      const parts = url.pathname.split('/').filter(Boolean);
      const kind = parts[0];
      const id = parts[1];
      if (!kind || !id || !['track', 'album', 'playlist', 'episode'].includes(kind)) return null;
      if (!/^[a-zA-Z0-9]{10,40}$/.test(id)) return null;
      return {
        provider: 'spotify',
        embedUrl: `https://open.spotify.com/embed/${kind}/${id}`,
      };
    }

    if (provider === 'figma') {
      return {
        provider: 'figma',
        embedUrl: `https://www.figma.com/embed?embed_host=framekit&url=${encodeURIComponent(safe)}`,
      };
    }

    if (provider === 'soundcloud') {
      return {
        provider: 'soundcloud',
        embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(safe)}`,
      };
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Strips all HTML tags, script payloads, and unsafe characters from user-supplied text.
 */
export function sanitizePlainText(input: string, maxLength = 2000): string {
  const withoutScripts = input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '');
  return withoutScripts
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export interface VCardInput {
  displayName: string;
  headline?: string;
  email?: string;
  phone?: string;
  website?: string;
  coarseLocation?: string;
}

function escapeVCardField(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

export function generateVCard(input: VCardInput): string {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
  const name = escapeVCardField(sanitizePlainText(input.displayName, 100));
  lines.push(`FN:${name}`);
  lines.push(`N:${name};;;;`);
  if (input.headline) {
    lines.push(`TITLE:${escapeVCardField(sanitizePlainText(input.headline, 120))}`);
  }
  if (input.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    lines.push(`EMAIL;TYPE=INTERNET:${input.email.trim()}`);
  }
  if (input.phone && /^[+\d\s().-]{6,24}$/.test(input.phone.trim())) {
    lines.push(`TEL;TYPE=CELL:${input.phone.trim()}`);
  }
  if (input.website) {
    const safeUrl = sanitizeExternalUrl(input.website);
    if (safeUrl) {
      lines.push(`URL:${safeUrl}`);
    }
  }
  if (input.coarseLocation) {
    lines.push(`ADR;TYPE=HOME:;;${escapeVCardField(sanitizePlainText(input.coarseLocation, 80))};;;;`);
  }
  lines.push('END:VCARD');
  return lines.join('\r\n');
}

const ALLOWED_IMAGE_MIME = new Map<string, string[]>([
  ['image/jpeg', ['.jpg', '.jpeg']],
  ['image/png', ['.png']],
  ['image/webp', ['.webp']],
]);

const ALLOWED_DOC_MIME = new Map<string, string[]>([['application/pdf', ['.pdf']]]);

export function validateUploadSignature(
  bytes: Uint8Array,
  mimeType: string,
  fileName: string,
  allowPdf: boolean
): { valid: boolean; ext?: string; error?: string } {
  const lowerName = fileName.toLowerCase();
  if (/\.(exe|sh|bat|cmd|js|mjs|cjs|php|py|rb|html|htm|svg|xml)$/i.test(lowerName)) {
    return { valid: false, error: 'Executable and active script file types are blocked.' };
  }

  const allowedExts =
    ALLOWED_IMAGE_MIME.get(mimeType) ?? (allowPdf ? ALLOWED_DOC_MIME.get(mimeType) : undefined);

  if (!allowedExts) {
    return { valid: false, error: 'Unsupported MIME type.' };
  }

  const matchedExt = allowedExts.find((ext) => lowerName.endsWith(ext));
  if (!matchedExt) {
    return { valid: false, error: 'File extension does not match MIME type.' };
  }

  if (bytes.length < 4) {
    return { valid: false, error: 'Empty or truncated file.' };
  }

  // Magic-byte verification
  if (mimeType === 'image/png') {
    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    if (!isPng) return { valid: false, error: 'Invalid PNG file signature.' };
  } else if (mimeType === 'image/jpeg') {
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (!isJpeg) return { valid: false, error: 'Invalid JPEG file signature.' };
  } else if (mimeType === 'image/webp') {
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const webp =
      bytes.length >= 12 ? String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) : '';
    if (riff !== 'RIFF' || webp !== 'WEBP') {
      return { valid: false, error: 'Invalid WebP file signature.' };
    }
  } else if (mimeType === 'application/pdf') {
    const pdfHeader = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    if (pdfHeader !== '%PDF') {
      return { valid: false, error: 'Invalid PDF file signature.' };
    }
  }

  return { valid: true, ext: matchedExt };
}
