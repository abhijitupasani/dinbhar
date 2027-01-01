import React, { useRef } from 'react';
import { BookHeart, ImagePlus, X } from 'lucide-react';
import { GlassCard } from './ui/GlassCard';
import { CardBanner } from './ui/CardBanner';
import { useParticleBurst } from './ui/ParticleBurst';
import type { JournalEntry } from '../types/dinbhar';

interface JournalCardProps {
  journal?: JournalEntry;
  onChangeText: (text: string) => void;
  onAddPhoto: (dataUrl: string) => void;
  onRemovePhoto: (index: number) => void;
  reducedMotion: boolean;
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const JournalCard: React.FC<JournalCardProps> = ({
  journal,
  onChangeText,
  onAddPhoto,
  onRemovePhoto,
  reducedMotion,
}) => {
  const triggerBurst = useParticleBurst();
  const fileRef = useRef<HTMLInputElement>(null);
  const text = journal?.text ?? '';
  const photos = journal?.photos ?? [];

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 4);
    for (const file of files) {
      try {
        const dataUrl = await compressImage(file);
        onAddPhoto(dataUrl);
      } catch {
        // Skip unreadable image
      }
    }
    if (files.length > 0) {
      triggerBurst(undefined, undefined, 'pink');
    }
    e.target.value = '';
  };

  return (
    <GlassCard colSpanFull reducedMotion={reducedMotion}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-pink-400/25 bg-pink-500/15 text-pink-300">
            <BookHeart className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Journal</h2>
            <p className="text-xs text-slate-400">Daily thoughts &amp; photo memories</p>
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFiles}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-pink-400/40 hover:bg-pink-500/15"
        >
          <ImagePlus className="h-3.5 w-3.5 text-pink-300" />
          Add photo
        </button>
      </div>

      <CardBanner kind="journal" />

      <textarea
        rows={3}
        value={text}
        onChange={(e) => onChangeText(e.target.value)}
        placeholder="How did today feel? Capture a moment..."
        className="w-full resize-none rounded-2xl border border-white/12 bg-[#09081b]/80 p-3.5 text-sm text-white placeholder:text-slate-500 focus:border-pink-400/50 focus:outline-none"
      />

      {photos.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {photos.map((src, idx) => (
            <div
              key={idx}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-white/12 bg-black/30"
            >
              <img src={src} alt={`Journal memory ${idx + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemovePhoto(idx)}
                aria-label={`Remove photo ${idx + 1}`}
                className="absolute right-1.5 top-1.5 rounded-full bg-black/65 p-1 text-white opacity-90 transition hover:bg-rose-500"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
};
