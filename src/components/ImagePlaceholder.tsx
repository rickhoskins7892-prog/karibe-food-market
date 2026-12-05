import React, { useEffect, useState } from 'react';
import { Store } from 'lucide-react';
import { loadSlotImage, loadSlotImageSync } from '../utils/imageStorage';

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

export const ImagePlaceholder: React.FC<ImagePlaceholderProps> = ({
  slotId,
  title,
  aspectClass = 'aspect-[4/3]',
  variant = 'light',
  imageFit = 'cover',
  defaultImageSrc,
  framelessWhenLoaded = false,
  className = '',
}) => {
  const [customImageSrc, setCustomImageSrc] = useState<string | null>(() =>
    loadSlotImageSync(slotId)
  );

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

  const activeImageSrc = customImageSrc ?? defaultImageSrc ?? null;
  const isDark = variant === 'dark';

  return (
    <div
      className={`relative overflow-hidden rounded-xl ${aspectClass} ${
        activeImageSrc
          ? framelessWhenLoaded
            ? 'bg-transparent border-0'
            : isDark
              ? 'bg-[#08160E] border border-white/12'
              : 'bg-[#F2F5F2] border border-[#0F1F16]/10'
          : isDark
            ? 'bg-[#0C2115] border border-white/15'
            : 'bg-[#F2F5F2] border border-[#0F1F16]/10'
      } ${className}`}
    >
      {activeImageSrc ? (
        <img
          src={activeImageSrc}
          alt={title}
          referrerPolicy="no-referrer"
          className={`h-full w-full ${
            imageFit === 'contain' ? 'object-contain' : 'object-cover'
          }`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
          <Store
            className={`mb-2 h-6 w-6 ${
              isDark ? 'text-[#F5C518]' : 'text-[#059669]'
            }`}
            aria-hidden="true"
          />
          <span
            className={`text-sm font-semibold leading-snug ${
              isDark ? 'text-white' : 'text-[#0F1F16]'
            }`}
          >
            {title}
          </span>
        </div>
      )}
    </div>
  );
};
