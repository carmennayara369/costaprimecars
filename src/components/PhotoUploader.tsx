'use client';

import React, { useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';

const MAX_SIDE = 2000;

/** Réduit la photo (les appareils photo en font 5 à 10 Mo) et la convertit en JPEG. */
async function toJpeg(file: File): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#ffffff'; // fond blanc pour les images à fond transparent
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('illisible'))), 'image/jpeg', 0.88)
  );
}

/** Choisit une ou plusieurs photos, les envoie au serveur et rend leurs adresses. */
export default function PhotoUploader({
  onUploaded,
  label = 'Ajouter des photos',
}: {
  onUploaded: (urls: string[]) => void;
  label?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (files: File[]) => {
    setBusy(true);
    setError('');
    const urls: string[] = [];
    for (const file of files) {
      try {
        const res = await fetch('/api/admin/uploads', {
          method: 'POST',
          headers: { 'Content-Type': 'image/jpeg' },
          body: await toJpeg(file),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        urls.push(data.url);
      } catch (err: any) {
        setError(`« ${file.name} » : ${err.message === 'illisible' ? 'format non lisible (essayez JPEG ou PNG)' : err.message}`);
      }
    }
    if (urls.length) onUploaded(urls);
    setBusy(false);
    if (input.current) input.current.value = '';
  };

  return (
    <div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => e.target.files?.length && upload(Array.from(e.target.files))}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-prime-300 bg-prime-50 text-prime-700 font-bold text-xs hover:border-prime-500 disabled:opacity-60 cursor-pointer"
      >
        <ImagePlus className="w-4 h-4" />
        {busy ? 'Envoi en cours…' : label}
      </button>
      {error && <p role="alert" className="mt-2 text-xs font-bold text-rose-700">{error}</p>}
    </div>
  );
}
