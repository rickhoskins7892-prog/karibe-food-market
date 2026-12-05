import React, { useEffect, useId, useRef, useState } from 'react';
import { Camera, Check, ImagePlus, RotateCcw } from 'lucide-react';
import {
  compressImageIfNeeded,
  loadSlotImage,
  loadSlotImageSync,
  removeSlotImage,
  saveSlotImage,
} from '../utils/imageStorage';

interface ImagePlaceholderProps {
  slotId: string;
  title: string;
  subtitle?: string;
  aspectClass?: string;
  variant?: 'dark' | 'light';
  recommendedSize?: string;
  imageFit?: 'cover' | 'contain';
  defaultImageSrc?: string;
  framelessWhenLoaded?: boolean;
  onImageChange?: (hasCustomImage: boolean) => void;
  className?: string;
}

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|avif|svg|bmp)$/i;

export const ImagePlaceholder: React.FC<ImagePlaceholderProps> = ({
  slotId,
  title,
  subtitle,
  aspectClass = 'aspect-[4/3]',
  variant = 'light',
  recommendedSize,
  imageFit = 'cover',
  defaultImageSrc,
  framelessWhenLoaded = false,
  onImageChange,
  className = '',
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [customImageSrc, setCustomImageSrc] = useState<string | null>(() =>
    loadSlotImageSync(slotId)
  );
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    let active = true;
    loadSlotImage(slotId).then((saved) => {
      if (active && saved) {
        setCustomImageSrc(saved);
      }
    });
    return () => {
      active = false;
    };
  }, [slotId]);

  useEffect(() => {
    if (!justSaved) return;
    const timer = window.setTimeout(() => setJustSaved(false), 3000);
    return () => window.clearTimeout(timer);
  }, [justSaved]);

  const activeImageSrc = customImageSrc ?? defaultImageSrc ?? null;

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setJustSaved(false);

    const isImageMime = file.type.startsWith('image/');
    const isImageExt = IMAGE_EXT_REGEX.test(file.name);

    if (!isImageMime && !isImageExt) {
      setErrorMsg('Please choose a JPG, PNG, or WebP image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const rawResult = typeof reader.result === 'string' ? reader.result : null;
      if (!rawResult) {
        setErrorMsg('Could not read that image file. Please try a JPG or PNG.');
        return;
      }

      const finalSrc = await compressImageIfNeeded(rawResult, file.type);
      setCustomImageSrc(finalSrc);
      onImageChange?.(true);
      const didSave = await saveSlotImage(slotId, finalSrc);
      if (didSave) {
        setJustSaved(true);
      } else {
        setErrorMsg('Image previewed, but browser storage is blocked in this window.');
      }
    };
    reader.onerror = () => {
      setErrorMsg('Unable to load that photo. Please try a JPG or PNG.');
    };
    reader.readAsDataURL(file);
  };

  const handleReset = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCustomImageSrc(null);
    onImageChange?.(false);
    setErrorMsg(null);
    setJustSaved(false);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    await removeSlotImage(slotId);
  };

  const isDark = variant === 'dark';

  return (
    <div
      className={`group relative overflow-hidden rounded-xl transition-colors duration-200 ${aspectClass} ${
        activeImageSrc
          ? framelessWhenLoaded
            ? 'bg-transparent border-0'
            : isDark
              ? 'bg-[#08160E] border border-white/12'
              : 'bg-[#F2F5F2] border border-[#0F1F16]/10'
          : isDark
            ? 'bg-[#0C2115] border-2 border-dashed border-[#F5C518]/45 hover:border-[#F5C518]'
            : 'bg-[#F2F5F2] border-2 border-dashed border-[#0F1F16]/20 hover:border-[#059669]'
      } ${isDragging ? 'ring-2 ring-[#F5C518]' : ''} ${className}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFile(e.dataTransfer.files?.[0]);
      }}
    >
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept="image/*"
        aria-label={title}
        className="sr-only"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {activeImageSrc ? (
        <>
          <img
            src={activeImageSrc}
            alt={title}
            referrerPolicy="no-referrer"
            className={`h-full w-full ${
              imageFit === 'contain' ? 'object-contain' : 'object-cover'
            }`}
          />

          {justSaved && (
            <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3 py-1 text-xs font-bold text-white shadow-sm">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Photo Saved
            </div>
          )}

          {errorMsg && (
            <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-[#C81E2B] px-3 py-1 text-xs font-semibold text-white shadow-sm">
              {errorMsg}
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-3 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
            <label
              htmlFor={inputId}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5C518] px-3 py-1.5 text-xs font-semibold text-[#07170E] hover:bg-[#FFD43B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              Replace Photo
            </label>
            {customImageSrc && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-[#0F1F16] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title={defaultImageSrc ? 'Restore default image' : 'Clear uploaded photo'}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {defaultImageSrc ? 'Restore' : 'Reset'}
              </button>
            )}
          </div>
        </>
      ) : (
        <label
          htmlFor={inputId}
          className="flex h-full w-full flex-col items-center justify-center p-4 text-center cursor-pointer focus-within:ring-2 focus-within:ring-[#F5C518]"
        >
          <div
            className={`mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
              isDark
                ? 'bg-[#143522] text-[#F5C518] border border-[#F5C518]/30'
                : 'bg-white text-[#059669] border border-[#0F1F16]/10 shadow-xs'
            }`}
          >
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <span
            className={`text-sm font-semibold leading-snug ${
              isDark ? 'text-white' : 'text-[#0F1F16]'
            }`}
          >
            {title}
          </span>
          {subtitle && (
            <span
              className={`mt-1 max-w-xs text-xs leading-relaxed ${
                isDark ? 'text-[#C2D8C8]' : 'text-[#4A5D52]'
              }`}
            >
              {subtitle}
            </span>
          )}
          <span
            className={`mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold ${
              isDark ? 'text-[#F5C518]' : 'text-[#059669]'
            }`}
          >
            Click or drop image to upload
            {recommendedSize ? ` · ${recommendedSize}` : ''}
          </span>
          {errorMsg && (
            <span className="mt-2 rounded-md bg-[#C81E2B] px-2.5 py-1 text-xs font-semibold text-white">
              {errorMsg}
            </span>
          )}
        </label>
      )}
    </div>
  );
};
