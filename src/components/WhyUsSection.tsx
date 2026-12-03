'use client';

import { useCategories } from '@/lib/categories';
import { useI18n } from '@/lib/i18n';
import React from 'react';
import { Plane, ShieldCheck, Clock, KeyRound, Sparkles, CheckCircle2, Award } from 'lucide-react';

export default function WhyUsSection() {
  const categories = useCategories();
  const { t } = useI18n();
  const points = [
    {
      icon: <Plane className="w-8 h-8 text-prime-500" />,
      title: t("Livraison VIP à l’aéroport de Malaga", "Entrega VIP Aeropuerto de Málaga", "VIP Malaga Airport delivery"),
      desc: t("Votre véhicule vous attend à la sortie du terminal 2 ou 3. Sans file au comptoir ni navette bondée.", "Tu vehículo te espera directamente a la salida de la Terminal 2 o 3. Sin colas en mostradores, sin traslados en furgonetas abarrotadas.", "Your vehicle waits right outside Terminal 2 or 3. No counter queues, no crowded shuttles."),
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-prime-500" />,
      title: t("Assurance complète et transparente", "Seguro Completo & Transparente", "Complete, transparent insurance"),
      desc: t("Conditions claires avec option sans franchise, couverture dommages, vol et bris de glace. Aucune surprise ni frais cachés.", "Condiciones claras con opción sin franquicia, cobertura por daños, robo y cristales. Cero sorpresas ni costes ocultos.", "Clear terms with a no-excess option, covering damage, theft and glass. No surprises, no hidden costs."),
    },
    {
      icon: <Clock className="w-8 h-8 text-prime-500" />,
      title: t("Assistance 24/7", "Atención & Soporte 24/7", "24/7 support"),
      desc: t("Une équipe multilingue disponible jour et nuit sur toute la Costa del Sol.", "Un equipo multilingüe disponible día y noche para cualquier necesidad o consulta en toda la Costa del Sol.", "A multilingual team available day and night across the Costa del Sol."),
    },
    {
      icon: <KeyRound className="w-8 h-8 text-prime-500" />,
      title: t("Flotte récente et contrôlée", "Flota Nueva & Revisada", "New, serviced fleet"),
      desc: t("Véhicules propres et modernes, climatisés, avec les meilleures technologies de sécurité.", "Vehículos limpios, modernos, con aire acondicionado y las mejores tecnologías de seguridad para tu tranquilidad.", "Clean, modern vehicles with air conditioning and the latest safety technology."),
    },
    {
      icon: <Award className="w-8 h-8 text-prime-500" />,
      title: t("Paiement en ligne sécurisé avec remise", "Pago Online Seguro con Descuento", "Secure online payment discount"),
      desc: t("Profitez de 15 % de remise en payant en ligne par carte, ou réglez à la remise du véhicule.", "Aprovecha un 15% de descuento al pagar online con tarjeta bancaria o abona cómodamente a la entrega del vehículo.", "Get 15% off when you pay online by card, or pay when you collect the vehicle."),
    },
    {
      icon: <Sparkles className="w-8 h-8 text-prime-500" />,
      title: categories.van
        ? t("Voitures, utilitaires et bateaux", "Coches, furgonetas y barcos", "Cars, vans and boats")
        : t("Voitures et bateaux", "Coches y barcos", "Cars and boats"),
      desc: categories.van
        ? t("Une offre complète à Benalmádena et Malaga : voitures, minivans 9 places et location nautique.", "Una oferta integral única en Benalmádena y Málaga, combinando coches de turismo, furgonetas de 9 plazas y alquiler náutico.", "A complete offer in Benalmádena and Malaga: cars, 9-seat vans and boat rental.")
        : t("Une offre complète à Benalmádena et Malaga : voitures et location nautique.", "Una oferta completa en Benalmádena y Málaga: coches y alquiler náutico.", "A complete offer in Benalmádena and Malaga: cars and boat rental."),
    },
  ];

  return (
    <section id="why-us" className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-black uppercase tracking-widest text-prime-700 bg-prime-100 px-3.5 py-1.5 rounded-full">
            {t("Les avantages Costa Prime Cars", "Ventajas Costa Prime Cars", "Costa Prime Cars benefits")}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-3">
            {t("Pourquoi choisir Costa Prime Cars ?", "¿Por qué elegir Costa Prime Cars?", "Why choose Costa Prime Cars?")}
          </h2>
          <p className="mt-3 text-slate-600 text-base">
            {t("Rapidité, transparence et service personnalisé haut de gamme sur la Costa del Sol.", "Inspirados en la rapidez, la transparencia y un servicio personalizado de calidad superior en la Costa del Sol.", "Speed, transparency and premium personal service on the Costa del Sol.")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {points.map((pt, idx) => (
            <div
              key={idx}
              className="p-8 rounded-3xl bg-white border border-slate-200/90 hover:border-prime-400 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="p-3.5 bg-prime-50 rounded-2xl w-fit border border-prime-100 mb-5">
                  {pt.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{pt.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{pt.desc}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t("Garantie Costa Prime Cars", "Garantía Costa Prime Cars", "Costa Prime Cars guarantee")}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
