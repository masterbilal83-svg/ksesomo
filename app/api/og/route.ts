import { NextRequest, NextResponse } from 'next/server';
import { sanitizePlainText } from '@/lib/validation/security';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET(req: NextRequest) {
  const title = escapeXml(
    sanitizePlainText(req.nextUrl.searchParams.get('title') || 'FRAMEKIT', 64)
  );
  const subtitle = escapeXml(
    sanitizePlainText(
      req.nextUrl.searchParams.get('subtitle') || 'One link. Your whole digital world.',
      96
    )
  );
  const handle = escapeXml(
    sanitizePlainText(req.nextUrl.searchParams.get('handle') || 'framekit', 36)
  );

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0F172A"/>
  <rect x="48" y="48" width="1104" height="534" rx="24" fill="#18181B" stroke="#27272A" stroke-width="2"/>
  <rect x="96" y="104" width="64" height="6" rx="3" fill="#6366F1"/>
  <text x="96" y="160" fill="#A1A1AA" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="600">FRAMEKIT · @${handle}</text>
  <text x="96" y="290" fill="#FAFAFA" font-family="system-ui, -apple-system, sans-serif" font-size="58" font-weight="700">${title}</text>
  <text x="96" y="365" fill="#CBD5E1" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="400">${subtitle}</text>
  <text x="96" y="510" fill="#818CF8" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="600">YOUR SPACE. YOUR STORY. ONE LINK.</text>
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
