'use client';

import React from 'react';
import { Star, Trash2, X } from 'lucide-react';
import { Vehicle } from '@/types';
import PhotoUploader from './PhotoUploader';

const PLACEHOLDER = '/assets/ultra-premium/photo-a-venir.svg';

/** Photos d'un véhicule : ajouter, choisir la photo principale, supprimer. */
export default function VehiclePhotos({
  vehicle,
  onChange,
  onClose,
}: {
  vehicle: Vehicle;
  onChange: (vehicle: Vehicle) => void;
  onClose: () => void;
}) {
  const photos = (vehicle.gallery?.length ? vehicle.gallery : [vehicle.image]).filter((p) => p !== PLACEHOLDER);

  const save = async (next: string[]) => {
    try {
      const res = await fetch(`/api/vehicles/${vehicle.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: next[0] ?? PLACEHOLDER, gallery: next }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      onChange(data.vehicle);
    } catch {
      alert('Enregistrement des photos impossible');
    }
  };

  return (
    <div className="fixed inset-0 !mt-0 z-50 bg-black/60 backdrop-blur-sm flex items-start sm:items-center justify-center p-4 overflow-y-auto">
      <div role="dialog" aria-label={`Photos de ${vehicle.name}`} className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8">
        <button type="button" onClick={onClose} aria-label="Fermer" className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-xl font-black text-slate-900 pr-10">Photos : {vehicle.name}</h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">La première photo est celle affichée sur la fiche et dans les résultats.</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {photos.map((photo, i) => (
            <div key={photo} className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
              <img src={photo} alt="" className="w-full h-28 object-cover" />
              <div className="flex items-center justify-between p-1.5 text-[11px] font-bold">
                {i === 0 ? (
                  <span className="text-prime-600 flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-current" /> Principale</span>
                ) : (
                  <button type="button" onClick={() => save([photo, ...photos.filter((p) => p !== photo)])} className="text-slate-600 hover:text-prime-600 cursor-pointer">
                    Mettre en principale
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Supprimer la photo"
                  onClick={() => confirm('Retirer cette photo ?') && save(photos.filter((p) => p !== photo))}
                  className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {photos.length === 0 && <p className="col-span-full text-xs text-slate-400">Aucune photo pour le moment.</p>}
        </div>

        <div className="mt-5">
          <PhotoUploader onUploaded={(urls) => save([...photos, ...urls])} />
        </div>
      </div>
    </div>
  );
}
