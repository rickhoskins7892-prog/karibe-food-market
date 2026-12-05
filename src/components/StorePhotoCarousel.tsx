import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { PRODUCT_SECTIONS } from '../data/storeData';
import { loadSlotImage, loadSlotImageSync } from '../utils/imageStorage';

interface CarouselSlide {
  id: string;
  src: string;
  label: string;
  fit: 'contain' | 'cover';
}

const STOREFRONT_SLOT_ID = 'home-visit-storefront';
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
  const [storefrontSrc, setStorefrontSrc] = useState<string | null>(() =>
    loadSlotImageSync(STOREFRONT_SLOT_ID)
  );
  const [customProductSlides, setCustomProductSlides] = useState<CarouselSlide[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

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

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const currentSlide = slides[activeIndex] ?? slides[0];

  return (
    <div
      className="relative flex w-full flex-1 min-h-[290px] sm:min-h-[380px] overflow-hidden bg-[#06120B]"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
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
