'use client';

import React from 'react';
import { Plane, ShieldCheck, Clock, KeyRound, Sparkles, CheckCircle2, Award } from 'lucide-react';

export default function WhyUsSection() {
  const points = [
    {
      icon: <Plane className="w-8 h-8 text-prime-500" />,
      title: 'Entrega VIP Aeropuerto de Málaga',
      desc: 'Tu vehículo te espera directamente a la salida de la Terminal 2 o 3. Sin colas en mostradores, sin traslados en furgonetas abarrotadas.',
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-prime-500" />,
      title: 'Seguro Completo & Transparente',
      desc: 'Condiciones claras con opción sin franquicia, cobertura por daños, robo y cristales. Cero sorpresas ni costes ocultos.',
    },
    {
      icon: <Clock className="w-8 h-8 text-prime-500" />,
      title: 'Atención & Soporte 24/7',
      desc: 'Un equipo multilingüe disponible día y noche para cualquier necesidad o consulta en toda la Costa del Sol.',
    },
    {
      icon: <KeyRound className="w-8 h-8 text-prime-500" />,
      title: 'Flota Nueva & Revisada',
      desc: 'Vehículos limpios, modernos, con aire acondicionado y las mejores tecnologías de seguridad para tu tranquilidad.',
    },
    {
      icon: <Award className="w-8 h-8 text-prime-500" />,
      title: 'Pago Online Seguro con Descuento',
      desc: 'Aprovecha un 15% de descuento al pagar online con tarjeta bancaria o abona cómodamente a la entrega del vehículo.',
    },
    {
      icon: <Sparkles className="w-8 h-8 text-prime-500" />,
      title: 'Coches, Furgonetas y Barcos',
      desc: 'Una oferta integral única en Benalmádena y Málaga, combinando coches de turismo, furgonetas de 9 plazas y alquiler náutico.',
    },
  ];

  return (
    <section id="why-us" className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-black uppercase tracking-widest text-prime-700 bg-prime-100 px-3.5 py-1.5 rounded-full">
            Ventajas Costa Prime Cars
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-3">
            ¿Por Qué Elegir Costa Prime Cars?
          </h2>
          <p className="mt-3 text-slate-600 text-base">
            Inspirados en la rapidez, la transparencia y el servicio personalizado de calidad superior en la Costa del Sol.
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
                <span>Garantía Costa Prime Cars</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
