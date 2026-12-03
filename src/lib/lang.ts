// Langues du site public. Le back-office reste en français.
export type Lang = 'fr' | 'es' | 'en';

export const LANGS: Lang[] = ['es', 'fr', 'en'];
export const LANG_COOKIE = 'cpc_lang';

export const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);

/** Choix mémorisé, sinon langue du navigateur, sinon espagnol. */
export function pickLang(cookie?: string, acceptLanguage?: string | null): Lang {
  if (isLang(cookie)) return cookie;
  for (const part of (acceptLanguage || '').split(',')) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (isLang(code)) return code;
  }
  return 'es';
}
