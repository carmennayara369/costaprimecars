/**
 * Avis Google affichés sur l'accueil. Uniquement de vrais avis : aucun texte inventé.
 *
 * Deux sources possibles :
 * 1. Automatique : définir GOOGLE_PLACES_API_KEY et GOOGLE_PLACE_ID (Google renvoie 5 avis au plus).
 * 2. Manuelle : recopier ci-dessous des avis réellement publiés sur la fiche Google.
 * Sans avis, la section n'est pas affichée.
 */
export interface Review {
  author: string;
  rating: number; // 1 à 5
  text: string;
  lang: string; // code de la langue du texte : 'es', 'fr', 'en', 'nl'…
  url?: string; // lien vers le profil ou l'avis sur Google
}

export interface Reviews {
  items: Review[];
  rating?: number;
  total?: number;
  url?: string;
}

const MANUAL_REVIEWS: Review[] = [];

export async function getReviews(): Promise<Reviews> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  if (!key || !placeId) return { items: MANUAL_REVIEWS };

  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`Google Places ${res.status}`);
    const place = await res.json();
    const items: Review[] = (place.reviews ?? [])
      .map((r: any) => ({
        author: r.authorAttribution?.displayName ?? 'Google',
        rating: r.rating,
        text: (r.originalText ?? r.text)?.text ?? '',
        lang: (r.originalText ?? r.text)?.languageCode ?? '',
        url: r.authorAttribution?.uri,
      }))
      .filter((r: Review) => r.text);
    return { items, rating: place.rating, total: place.userRatingCount, url: place.googleMapsUri };
  } catch (err) {
    console.error('Avis Google indisponibles :', (err as Error).message);
    return { items: MANUAL_REVIEWS };
  }
}
