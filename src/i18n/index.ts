import en from './en.json';
import es from './es.json';

const dictionaries = { en, es } as const;

export type Locale = keyof typeof dictionaries;
export type Dictionary = typeof en;

export const locales: Locale[] = ['en', 'es'];
export const defaultLocale: Locale = 'en';

export function getDictionary(lang: string): Dictionary {
  return dictionaries[lang as Locale] ?? dictionaries[defaultLocale];
}

export function getLangFromUrl(url: URL): Locale {
  const [, lang] = url.pathname.split('/');
  if (lang in dictionaries) return lang as Locale;
  return defaultLocale;
}

export function getLocalizedPath(path: string, targetLang: Locale): string {
  const segments = path.split('/').filter(Boolean);
  if (segments[0] in dictionaries) {
    segments[0] = targetLang;
  } else {
    segments.unshift(targetLang);
  }
  return '/' + segments.join('/');
}

export function getOtherLocale(lang: string): Locale {
  return lang === 'en' ? 'es' : 'en';
}
