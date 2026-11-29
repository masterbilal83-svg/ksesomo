import { DEFAULT_LOCALE, isSupportedLocale, type Locale } from './config';
import { arDictionary } from './dictionaries/ar';
import { enDictionary, type Dictionary } from './dictionaries/en';

export type { Dictionary };

const DICTIONARIES: Record<Locale, Dictionary> = {
  en: enDictionary,
  ar: arDictionary,
};

export function getDictionary(locale: string | undefined | null): Dictionary {
  if (isSupportedLocale(locale)) {
    return DICTIONARIES[locale];
  }
  return DICTIONARIES[DEFAULT_LOCALE];
}
