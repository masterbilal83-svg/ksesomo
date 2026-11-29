import { NextRequest, NextResponse } from 'next/server';
import { isSupportedLocale, LOCALE_COOKIE_NAME } from './lib/i18n/config';
import { resolvePreferredLocale } from './lib/i18n/routing';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/local_dev_uploads/') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  const segments = pathname.split('/');
  const firstSegment = segments[1];

  if (pathname === '/') {
    const preferred = resolvePreferredLocale(
      req.cookies.get(LOCALE_COOKIE_NAME)?.value,
      req.headers.get('accept-language')
    );
    const redirectUrl = req.nextUrl.clone();
    redirectUrl.pathname = `/${preferred}`;
    return NextResponse.redirect(redirectUrl);
  }

  if (isSupportedLocale(firstSegment)) {
    const res = NextResponse.next();
    res.cookies.set(LOCALE_COOKIE_NAME, firstSegment, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    });
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
