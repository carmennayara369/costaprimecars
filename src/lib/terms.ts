/** Conditions de location communes à toutes les voitures. */
export const DAILY_KM_LIMIT = 250;
export const DEFAULT_EXTRA_KM_PRICE = 0.25; // € par km au-delà du forfait, modifiable dans l'admin

export function formatKmPrice(price: number, lang: 'fr' | 'es' | 'en') {
  const locale = { fr: 'fr-FR', es: 'es-ES', en: 'en-GB' }[lang];
  return price.toLocaleString(locale, { style: 'currency', currency: 'EUR' });
}
