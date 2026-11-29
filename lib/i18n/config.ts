export const SUPPORTED_LOCALES = ['en', 'ar'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE_NAME = 'framekit_locale';

export interface LocaleMeta {
  code: Locale;
  nativeLabel: string;
  englishLabel: string;
  dir: 'ltr' | 'rtl';
  hreflang: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: 'en',
    nativeLabel: 'English',
    englishLabel: 'English',
    dir: 'ltr',
    hreflang: 'en',
  },
  ar: {
    code: 'ar',
    nativeLabel: 'العربية',
    englishLabel: 'Arabic',
    dir: 'rtl',
    hreflang: 'ar',
  },
};

export function isSupportedLocale(value: string | undefined | null): value is Locale {
  return value === 'en' || value === 'ar';
}

export function getDirection(locale: Locale): 'ltr' | 'rtl' {
  return LOCALE_META[locale].dir;
}
