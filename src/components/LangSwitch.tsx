'use client';

import React, { useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { LANGS, Lang } from '@/lib/lang';

const NAMES: Record<Lang, string> = { es: 'Español', fr: 'Français', en: 'English' };

// Drapeaux dessinés en SVG : les émojis drapeaux ne s'affichent pas sous Windows
function Flag({ lang }: { lang: Lang }) {
  return (
    <svg viewBox="0 0 30 30" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
      {lang === 'es' && (
        <>
          <rect width="30" height="30" fill="#AA151B" />
          <rect y="7.5" width="30" height="15" fill="#F1BF00" />
        </>
      )}
      {lang === 'fr' && (
        <>
          <rect width="30" height="30" fill="#fff" />
          <rect width="10" height="30" fill="#0055A4" />
          <rect x="20" width="10" height="30" fill="#EF4135" />
        </>
      )}
      {lang === 'en' && (
        <>
          <rect width="30" height="30" fill="#012169" />
          <path d="M0 0L30 30M30 0L0 30" stroke="#fff" strokeWidth="6" />
          <path d="M0 0L30 30M30 0L0 30" stroke="#C8102E" strokeWidth="2" />
          <path d="M15 0V30M0 15H30" stroke="#fff" strokeWidth="10" />
          <path d="M15 0V30M0 15H30" stroke="#C8102E" strokeWidth="6" />
        </>
      )}
    </svg>
  );
}

const round = 'block w-8 h-8 rounded-full overflow-hidden border border-slate-200 shadow-sm cursor-pointer';

export default function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative shrink-0"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <button
        type="button"
        className={round}
        aria-expanded={open}
        aria-label={`${t('Langue', 'Idioma', 'Language')} : ${NAMES[lang]}`}
        onClick={(e) => {
          e.currentTarget.focus();
          setOpen(!open);
        }}
      >
        <Flag lang={lang} />
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-50 flex flex-col gap-2 rounded-full bg-white p-1.5 border border-slate-100 shadow-lg">
          {LANGS.filter((l) => l !== lang).map((l) => (
            <button
              key={l}
              type="button"
              className={round}
              title={NAMES[l]}
              aria-label={NAMES[l]}
              onClick={(e) => {
                e.currentTarget.focus();
                setLang(l);
                setOpen(false);
              }}
            >
              <Flag lang={l} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
