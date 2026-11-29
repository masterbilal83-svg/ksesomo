import { DEFAULT_LOCALE, isSupportedLocale, Locale, SUPPORTED_LOCALES } from './config';

export function extractLocaleFromPath(pathname: string): {
  locale: Locale | null;
  restPath: string;
} {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const segments = normalized.split('/');
  const maybeLocale = segments[1];
  if (isSupportedLocale(maybeLocale)) {
    const rest = '/' + segments.slice(2).join('/');
    return {
      locale: maybeLocale,
      restPath: rest === '/' ? '' : rest.replace(/\/+$/, ''),
    };
  }
  return {
    locale: null,
    restPath: normalized === '/' ? '' : normalized.replace(/\/+$/, ''),
  };
}

/**
 * Maps any current route to the equivalent route in targetLocale while preserving
 * dynamic params (/u/samira, /u/samira/drops/summer-project), query params, and hash.
 */
export function switchLocalePath(
  pathname: string,
  targetLocale: Locale,
  search = '',
  hash = ''
): string {
  const { restPath } = extractLocaleFromPath(pathname);
  const safeSearch = search ? (search.startsWith('?') ? search : `?${search}`) : '';
  const safeHash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : '';
  return `/${targetLocale}${restPath}${safeSearch}${safeHash}`;
}

export function buildAlternateUrls(baseUrl: string, restPath: string): Record<Locale, string> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanRest = restPath ? (restPath.startsWith('/') ? restPath : `/${restPath}`) : '';
  return SUPPORTED_LOCALES.reduce(
    (acc, loc) => {
      acc[loc] = `${cleanBase}/${loc}${cleanRest}`;
      return acc;
    },
    {} as Record<Locale, string>
  );
}

export function resolvePreferredLocale(cookieValue?: string | null, acceptLanguage?: string | null): Locale {
  if (isSupportedLocale(cookieValue)) {
    return cookieValue;
  }
  if (acceptLanguage) {
    const lower = acceptLanguage.toLowerCase();
    if (lower.startsWith('ar') || lower.includes(',ar')) {
      return 'ar';
    }
  }
  return DEFAULT_LOCALE;
}
