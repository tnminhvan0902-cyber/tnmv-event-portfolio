import { translateText as t, translateFormat as tf } from "../i18n/translate.ts";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Camera, Maximize2, X, UploadCloud, Image as ImageIcon } from 'lucide-react';
import { PhotoSlotItem } from '../types.ts';

interface PhotoSlotProps {
  slot: PhotoSlotItem;
  className?: string;
  priority?: boolean;
}

export const PhotoSlot: React.FC<PhotoSlotProps> = ({ slot, className = '' }) => {
  const [imageSrc, setImageSrc] = useState<string | undefined>(slot.src);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Aspect ratio classes
  const aspectClass = {
    '16:9': 'aspect-[16/9]',
    '4:3': 'aspect-[4/3]',
    '3:4': 'aspect-[3/4]',
    '1:1': 'aspect-square',
  }[slot.aspectRatio || '16:9'];

  // Handle local image preview testing
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setImageSrc(objectUrl);
    }
  };

  return (
    <div className={`group flex flex-col ${className}`}>
      {/* Outer frame */}
      <div
        className={`relative w-full ${aspectClass} overflow-hidden rounded-xl border border-[#B69B78]/20 bg-[#161920] transition-all duration-300 hover:border-[#B69B78]/40`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {imageSrc ? (
          <>
            <img
              src={imageSrc}
              alt={t(slot.label)}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            {/* Overlay on hover */}
            <div className="absolute inset-0 flex items-center justify-center bg-[#111317]/60 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="flex items-center gap-2 rounded-lg border border-[#B69B78]/40 bg-[#111317]/90 px-3.5 py-2 text-xs font-medium text-[#F5F1EA] shadow-lg backdrop-blur-md transition-colors hover:border-[#B69B78] hover:text-[#B69B78]"
                aria-label={tf("View larger photo of {0}", [slot.label])}
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>{t("View Full Size")}</span>
              </button>
            </div>
          </>
        ) : (
          /* Neutral Editorial Placeholder State */
          <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center select-none">
            {/* Subtle luxury ambient texture */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#612536]/15 via-transparent to-transparent opacity-50" />
            
            {/* Subtle framing lines */}
            <div className="pointer-events-none absolute inset-3 rounded-lg border border-dashed border-[#B69B78]/15" />

            <div className="relative z-10 flex flex-col items-center max-w-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#B69B78]/30 bg-[#111317]/70 text-[#B69B78]">
                <Camera className="h-4 w-4" />
              </div>

              <span className="font-serif text-sm tracking-wide text-[#F5F1EA] font-medium">
                {t(slot.label)}
              </span>

              <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#B69B78]/80 font-mono">
                <span>{t(slot.aspectRatio)}{t(" format")}</span>
                {slot.dimensionsHint && (
                  <>
                    <span aria-hidden="true">{t("·")}</span>
                    <span>{t(slot.dimensionsHint)}</span>
                  </>
                )}
              </div>

              <p className="mt-2 text-xs text-[#8E8A82] leading-relaxed line-clamp-2 px-2">
                {t(slot.caption || 'Photo slot reserved for candidate archival imagery.')}
              </p>

              {/* Upload tester affordance */}
              <label className="mt-3.5 inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#B69B78]/25 bg-[#111317]/60 px-2.5 py-1 text-[11px] text-[#B69B78] transition-colors hover:border-[#B69B78] hover:bg-[#B69B78]/10">
                <UploadCloud className="h-3 w-3" />
                <span>{t("Select image to preview")}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-label={tf("Upload image for {0}", [slot.label])}
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Caption strip below */}
      {slot.caption && (
        <div className="mt-2.5 flex items-start justify-between gap-2 px-1 text-xs text-[#8E8A82]">
          <span className="leading-snug">{t(slot.caption)}</span>
          <span className="shrink-0 font-mono text-[10px] text-[#B69B78]/70 uppercase tracking-widest">
            {t(slot.aspectRatio)}
          </span>
        </div>
      )}

      {/* Lightbox Modal */}
      {isLightboxOpen && imageSrc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111317]/95 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={t(slot.label)}
        >
          <div className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-xl border border-[#B69B78]/30 bg-[#161920] shadow-2xl">
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#111317]/80 text-[#F5F1EA] transition-colors hover:text-[#B69B78]"
              aria-label={t("Close photo preview")}
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={imageSrc}
              alt={t(slot.label)}
              className="max-h-[80vh] w-auto object-contain"
            />
            <div className="border-t border-[#B69B78]/20 bg-[#111317] p-4 text-left">
              <h4 className="font-serif text-lg text-[#F5F1EA]">{t(slot.label)}</h4>
              {slot.caption && (
                <p className="mt-1 text-xs text-[#8E8A82]">{t(slot.caption)}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
