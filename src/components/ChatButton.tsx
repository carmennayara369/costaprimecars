'use client';

import React, { useState } from 'react';
import { MessageCircle, Phone, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const WHATSAPP = '34635016253';

/** Bouton de contact flottant : WhatsApp ou appel. */
export default function ChatButton() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const message = t("Bonjour, j'ai une question sur une location", "Hola, tengo una pregunta sobre un alquiler", "Hello, I have a question about a rental");
  const row = 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50';

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-3" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {open && (
        <div className="w-64 rounded-2xl bg-white border border-slate-100 shadow-2xl p-2">
          <p className="px-3 py-2 text-xs text-slate-500">{t("Comment vous répondre ?", "¿Cómo prefieres contactarnos?", "How would you like to reach us?")}</p>
          <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={row}>
            <span className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center">
              <MessageCircle className="w-4 h-4" />
            </span>
            WhatsApp
          </a>
          <a href="tel:+34635016253" className={row}>
            <span className="w-8 h-8 rounded-full bg-prime-500 text-white flex items-center justify-center">
              <Phone className="w-4 h-4" />
            </span>
            +34 635 01 62 53
          </a>
          <a href="tel:+32475416487" className={row}>
            <span className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center">
              <Phone className="w-4 h-4" />
            </span>
            +32 475 41 64 87
          </a>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={t("Nous contacter", "Contactar", "Contact us")}
        className="w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>
    </div>
  );
}
