'use client';

import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import type { Reviews } from '@/lib/reviews';

function Stars({ value }: { value: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`w-3.5 h-3.5 ${n <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
      ))}
    </span>
  );
}

export default function ReviewsCarousel({ reviews }: { reviews: Reviews }) {
  const { t } = useI18n();
  const track = useRef<HTMLUListElement>(null);
  const paused = useRef(false);

  const move = (direction: 1 | -1) => {
    const el = track.current;
    if (!el?.firstElementChild) return;
    const step = el.firstElementChild.getBoundingClientRect().width + 16;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    if (direction === 1 && atEnd) el.scrollTo({ left: 0, behavior: 'smooth' });
    else if (direction === -1 && el.scrollLeft < 4) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    else el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  // Défilement automatique, en pause au survol et désactivé si l'on préfère moins d'animations
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => !paused.current && move(1), 4500);
    return () => clearInterval(timer);
  }, []);

  if (reviews.items.length === 0) return null;

  const arrow = 'w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:border-prime-500 hover:text-prime-600 cursor-pointer';

  return (
    <div
      className="mt-10"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onTouchStart={() => (paused.current = true)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black tracking-tight text-slate-900">
            {t("Avis Google", "Opiniones en Google", "Google reviews")}
          </h2>
          {reviews.rating && (
            <a href={reviews.url} target="_blank" rel="noopener noreferrer" className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              <span className="font-bold text-slate-900">{reviews.rating.toFixed(1)}</span>
              <Stars value={reviews.rating} />
              {reviews.total && <span>({reviews.total})</span>}
            </a>
          )}
        </div>
        <div className="flex gap-2">
          <button type="button" className={arrow} onClick={() => move(-1)} aria-label={t("Avis précédent", "Opinión anterior", "Previous review")}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button type="button" className={arrow} onClick={() => move(1)} aria-label={t("Avis suivant", "Opinión siguiente", "Next review")}>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <ul ref={track} className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar">
        {reviews.items.map((review, i) => (
          <li key={i} className="snap-start shrink-0 w-[85%] sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)] rounded-2xl bg-white border border-slate-100 p-5">
            <div className="flex items-center justify-between">
              <Stars value={review.rating} />
              <span className="text-[10px] font-bold uppercase text-slate-400">{review.lang.slice(0, 2)}</span>
            </div>
            <p lang={review.lang} className="mt-3 text-sm leading-relaxed text-slate-700 line-clamp-4">
              {review.text}
            </p>
            {review.url ? (
              <a href={review.url} target="_blank" rel="noopener noreferrer" className="mt-3 block text-xs font-bold text-slate-900">
                {review.author}
              </a>
            ) : (
              <p className="mt-3 text-xs font-bold text-slate-900">{review.author}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
