import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { PRODUCT_SECTIONS } from '../data/storeData';
import {
  compressImageIfNeeded,
  loadSlotImage,
  loadSlotImageSync,
  removeSlotImage,
  saveSlotImage,
} from '../utils/imageStorage';

interface CarouselSlide {
  id: string;
  src: string;
  label: string;
  fit: 'contain' | 'cover';
}

const STOREFRONT_SLOT_ID = 'home-visit-storefront';
const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|avif|svg|bmp)$/i;
const CYCLE_INTERVAL_MS = 3500;

const BASE_STORE_SLIDES: CarouselSlide[] = [
  {
    id: 'maps-interior',
    src: '/assets/karibe/maps-interior-1.jpg',
    label: 'Inside Karibe Food Market · Bradenton Aisles',
    fit: 'cover',
  },
  {
    id: 'spices-oils',
    src: '/assets/karibe/inside-spices-oils.jpg',
    label: 'Whole Cinnamon, Cloves, Cooking Oils & Fresh Limes',
    fit: 'cover',
  },
  {
    id: 'beans-grains',
    src: '/assets/karibe/inside-beans-grains.jpg',
    label: 'Mayi Moulen, Dried Beans & Imported Grains',
    fit: 'cover',
  },
  {
    id: 'store-produce',
    src: '/assets/karibe/store-produce.jpg',
    label: 'Plantains, Pineapples & Tropical Produce',
    fit: 'cover',
  },
  {
    id: 'store-meats',
    src: '/assets/karibe/store-meats.jpg',
    label: 'Fresh Butcher Meat Case · Beef, Goat & Poultry',
    fit: 'cover',
  },
  {
    id: 'store-aisle',
    src: '/assets/karibe/store-aisle.jpg',
    label: 'Caribbean Sauces, Beverages & Spices',
    fit: 'contain',
  },
  {
    id: 'pillar-groceries',
    src: '/assets/karibe/pillar-groceries.jpg',
    label: 'Maggi, Goya, Grace Coconut Milk & Island Pantry',
    fit: 'cover',
  },
];

export const StorePhotoCarousel: React.FC = () => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const [storefrontSrc, setStorefrontSrc] = useState<string | null>(() =>
    loadSlotImageSync(STOREFRONT_SLOT_ID)
  );
  const [customProductSlides, setCustomProductSlides] = useState<CarouselSlide[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    loadSlotImage(STOREFRONT_SLOT_ID).then((saved) => {
      if (active && saved) {
        setStorefrontSrc(saved);
      }
    });

    const allItems = PRODUCT_SECTIONS.flatMap((section) => section.items);
    Promise.all(
      allItems.map(async (item): Promise<CarouselSlide | null> => {
        const saved = await loadSlotImage(`product-${item.id}`);
        if (!saved) return null;
        return {
          id: `custom-product-${item.id}`,
          src: saved,
          label: item.englishName,
          fit: 'cover',
        };
      })
    ).then((loaded) => {
      if (!active) return;
      setCustomProductSlides(
        loaded.filter((slide): slide is CarouselSlide => slide !== null)
      );
    });

    return () => {
      active = false;
    };
  }, []);

  const slides = useMemo<CarouselSlide[]>(() => {
    const list: CarouselSlide[] = [];
    if (storefrontSrc) {
      list.push({
        id: 'storefront-custom',
        src: storefrontSrc,
        label: 'Karibe Food Market · 1719 9th St W Storefront',
        fit: 'contain',
      });
    }
    list.push(...BASE_STORE_SLIDES, ...customProductSlides);
    return list;
  }, [storefrontSrc, customProductSlides]);

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  useEffect(() => {
    if (isPaused || isHovering || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, CYCLE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, isHovering, slides.length]);

  useEffect(() => {
    if (!justSaved) return;
    const timer = window.setTimeout(() => setJustSaved(false), 3000);
    return () => window.clearTimeout(timer);
  }, [justSaved]);

  const handleUploadStorefront = (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setJustSaved(false);

    if (!file.type.startsWith('image/') && !IMAGE_EXT_REGEX.test(file.name)) {
      setErrorMsg('Please choose a JPG, PNG, or WebP photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const rawResult = typeof reader.result === 'string' ? reader.result : null;
      if (!rawResult) {
        setErrorMsg('Could not read that image file.');
        return;
      }
      const compressed = await compressImageIfNeeded(rawResult, file.type);
      setStorefrontSrc(compressed);
      setActiveIndex(0);
      const saved = await saveSlotImage(STOREFRONT_SLOT_ID, compressed);
      if (saved) {
        setJustSaved(true);
      }
    };
    reader.onerror = () => setErrorMsg('Unable to load that photo.');
    reader.readAsDataURL(file);
  };

  const handleResetStorefront = async () => {
    setStorefrontSrc(null);
    setErrorMsg(null);
    setJustSaved(false);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    await removeSlotImage(STOREFRONT_SLOT_ID);
  };

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const currentSlide = slides[activeIndex] ?? slides[0];

  return (
    <div
      className="group relative flex w-full flex-1 min-h-[290px] sm:min-h-[380px] overflow-hidden bg-[#06120B]"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept="image/*"
        aria-label="Upload or replace storefront photo"
        className="sr-only"
        onChange={(e) => {
          handleUploadStorefront(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Cycling Slides */}
      {slides.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <img
            key={slide.id}
            src={slide.src}
            alt={slide.label}
            referrerPolicy="no-referrer"
            className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
              slide.fit === 'contain' ? 'object-contain' : 'object-cover'
            } ${isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          />
        );
      })}

      {/* Saved / Error Feedback */}
      {justSaved && (
        <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3 py-1 text-xs font-bold text-white shadow-sm">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Photo Saved
        </div>
      )}

      {errorMsg && (
        <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-lg bg-[#C81E2B] px-3 py-1 text-xs font-semibold text-white shadow-sm">
          {errorMsg}
        </div>
      )}

      {/* Top-Right Upload Storefront Control */}
      <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5 opacity-95 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <label
          htmlFor={inputId}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5C518] px-3 py-1.5 text-xs font-semibold text-[#07170E] shadow-sm hover:bg-[#FFD43B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          {storefrontSrc ? 'Replace Storefront' : 'Add Storefront Photo'}
        </label>
        {storefrontSrc && (
          <button
            type="button"
            onClick={handleResetStorefront}
            className="inline-flex items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-[#0F1F16] shadow-sm hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Remove uploaded storefront photo"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Remove
          </button>
        )}
      </div>

      {/* Bottom Scrim, Caption, Progress Bars & Controls */}
      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/88 via-black/55 to-transparent px-4 pb-3 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-bold text-white sm:text-base">
              {currentSlide.label}
            </p>
            <p className="text-xs font-medium text-[#CFE0D5] tabular-nums">
              {activeIndex + 1} / {slides.length} · Inside Karibe Food Market
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous store photo"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-[#07170E]/75 text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-[#07170E]/75 text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next store photo"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-[#07170E]/75 text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Clean Step Segment Indicators */}
        <div className="mt-2.5 flex items-center gap-1.5">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View photo ${idx + 1}: ${slide.label}`}
              className={`h-1 flex-1 rounded-full transition-colors duration-200 cursor-pointer ${
                idx === activeIndex
                  ? 'bg-[#F5C518]'
                  : 'bg-white/25 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
