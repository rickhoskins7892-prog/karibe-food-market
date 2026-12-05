import React from 'react';
import {
  ArrowRight,
  Clock,
  MapPin,
  Navigation,
  Phone,
  Tag,
} from 'lucide-react';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import { StorePhotoCarousel } from '../components/StorePhotoCarousel';
import { STORE_INFO, STORE_PILLARS } from '../data/storeData';
import { PageRoute, PillarId } from '../types/store';

interface HomePageProps {
  onNavigate: (page: PageRoute, category?: PillarId) => void;
}

const PILLAR_IMAGES: Partial<Record<Exclude<PillarId, 'drinks'>, string>> = {
  meats: '/assets/karibe/pillar-meats.jpg',
  groceries: '/assets/karibe/pillar-groceries.jpg',
  produce: '/assets/karibe/pillar-produce.jpg',
};

const STORE_GALLERY_TILES = [
  {
    src: '/assets/karibe/maps-interior-1.jpg',
    alt: 'Inside Karibe Food Market aisles in Bradenton',
    caption: 'Inside Our Store',
    subcaption: 'Clean aisles & imported Caribbean staples',
  },
  {
    src: '/assets/karibe/inside-spices-oils.jpg',
    alt: 'Whole cinnamon sticks, cloves, cooking oils, and fresh limes at Karibe Food Market',
    caption: 'Spices, Oils & Fresh Limes',
    subcaption: 'Limes 10 for $1.99 · Cinnamon & cloves',
  },
  {
    src: '/assets/karibe/inside-beans-grains.jpg',
    alt: 'Bulk cornmeal, bagged rice, dried beans, and Haitian staples on store shelves',
    caption: 'Mayi Moulen, Beans & Grains',
    subcaption: 'Bulk cornmeal, dried beans & island snacks',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div>
      {/* 1. Hero Banner: Atmospheric Produce Canopy Backdrop */}
      <section className="relative overflow-hidden bg-[#07170E] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[480px] sm:h-[660px] lg:h-[780px] overflow-hidden"
        >
          <img
            src="/assets/aistudio/Image_12-4-26_at_9.12_AM_f1ad7c80.png"
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full origin-top scale-[1.12] object-cover object-[center_12%] blur-[0.5px] brightness-[0.98] contrast-[1.08] saturate-[1.35]"
          />
          <div className="absolute inset-0 bg-[#07170E]/26" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(7,23,14,0.12)_0%,_rgba(7,23,14,0.74)_90%)]" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#07170E]/75 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#07170E] via-[#07170E]/75 to-transparent" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#C81E2B] via-[#F5C518] to-[#10B981]"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          {/* Centered, Frameless Karibe Food Market Logo Banner */}
          <div className="mx-auto mb-6 max-w-2xl">
            <ImagePlaceholder
              slotId="home-wide-logo-banner"
              title="Karibe Food Market"
              subtitle="Click or drop your own logo banner to replace"
              aspectClass="aspect-[16/5] sm:aspect-[21/6]"
              recommendedSize="Wide Logo Banner"
              imageFit="contain"
              defaultImageSrc="/assets/karibe/logo-banner.jpg"
              framelessWhenLoaded
              variant="dark"
            />
          </div>

          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#F5C518] drop-shadow-[0_2px_8px_rgba(7,23,14,0.9)] sm:text-sm">
              <span aria-hidden="true" className="hidden h-px w-8 bg-[#F5C518]/65 sm:inline-block" />
              <span>{STORE_INFO.taglineCreole}</span>
              <span aria-hidden="true" className="hidden h-px w-8 bg-[#F5C518]/65 sm:inline-block" />
            </div>

            <h1 className="font-display mt-4 text-balance text-3xl font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_3px_14px_rgba(7,23,14,0.95)] sm:text-5xl">
              {STORE_INFO.subheadlineCreole}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#E3EFE7] drop-shadow-[0_2px_10px_rgba(7,23,14,0.95)] sm:text-lg">
              {STORE_INFO.subheadlineEnglish}
            </p>
            <p className="mx-auto mt-1.5 max-w-xl text-base font-medium leading-relaxed text-[#FDE68A] drop-shadow-[0_2px_10px_rgba(7,23,14,0.95)] sm:text-lg">
              {STORE_INFO.subheadlineSpanish}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-6 py-3 text-sm font-bold text-[#05140C] shadow-md hover:bg-[#34D399] transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:text-base"
              >
                Browse Products &amp; Aisles
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-[#07170E]/65 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:text-base"
              >
                Our Bradenton Story
              </button>
            </div>
          </div>

          {/* Visit Our Bradenton Store — Clean Editorial Split Box */}
          <div className="mt-11 grid items-stretch overflow-hidden rounded-2xl border border-white/12 bg-[#0A1D13] shadow-xl lg:grid-cols-12">
            {/* Left Side: Repeating Cycling Showcase of Store & Products */}
            <div className="flex flex-col bg-[#06120B] lg:col-span-7">
              <StorePhotoCarousel />
            </div>

            {/* Right Side: Organized Location, Hours & Direct Phone Details */}
            <div className="flex flex-col justify-center border-t border-white/10 bg-[#0A1D13] p-6 text-white sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0 lg:p-9">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#F5C518]">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Bradenton Haitian &amp; Caribbean Market</span>
              </div>

              <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Visit Our Bradenton Store
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C7DACD]">
                Stop in anytime for fresh meat cuts, imported Haitian &amp;
                Caribbean staples, tropical produce, and friendly bilingual
                service.
              </p>

              <div className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.03]">
                {/* Row 1: Location Address */}
                <div className="flex items-start gap-3.5 px-4 py-3.5">
                  <MapPin
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#9BB7A4]">
                      Location Address
                    </p>
                    <a
                      href={STORE_INFO.mapsSearchHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-block text-sm font-semibold text-white underline decoration-white/35 underline-offset-4 hover:text-[#F5C518] hover:decoration-[#F5C518] transition-colors sm:text-base"
                    >
                      {STORE_INFO.fullAddress}
                    </a>
                  </div>
                </div>

                {/* Row 2: Store Hours */}
                <div className="flex items-start gap-3.5 px-4 py-3.5">
                  <Clock
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#F5C518]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#9BB7A4]">
                      Store Hours · Walk-Ins Welcome
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-white sm:text-base">
                      {STORE_INFO.hoursFull}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#10B981]">
                      Open daily until 9:30 PM
                    </p>
                  </div>
                </div>

                {/* Row 3: Direct Phone Line */}
                <div className="flex items-start gap-3.5 px-4 py-3.5">
                  <Phone
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#9BB7A4]">
                      Direct Phone Line
                    </p>
                    <a
                      href={STORE_INFO.phoneHref}
                      className="mt-0.5 inline-block text-base font-extrabold text-white underline decoration-white/35 underline-offset-4 hover:text-[#F5C518] hover:decoration-[#F5C518] transition-colors tabular-nums"
                    >
                      {STORE_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={STORE_INFO.directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C81E2B] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#DC2626] transition-colors whitespace-nowrap shrink-0"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  Get Directions
                </a>

                <a
                  href={STORE_INFO.phoneHref}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F5C518] px-5 py-2.5 text-sm font-bold text-[#07170E] hover:bg-[#FFD43B] transition-colors whitespace-nowrap shrink-0 tabular-nums"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call Store
                </a>
              </div>
            </div>
          </div>

          {/* 3-Panel Inside Store Showcase */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {STORE_GALLERY_TILES.map((tile) => (
              <figure
                key={tile.src}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#0A1D13]"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={tile.src}
                    alt={tile.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="px-4 py-3">
                  <p className="font-display text-sm font-bold text-white">
                    {tile.caption}
                  </p>
                  <p className="mt-0.5 text-xs text-[#A9C2B2]">
                    {tile.subcaption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 2. 4 Core Store Pillars (Color-Coded Cards) */}
      <section className="bg-[#F7F8F6] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#059669]">
              Sa Nou Genyen Nan Magazen An · What You’ll Find Inside
            </p>
            <h2 className="font-display mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#0F1F16] sm:text-4xl">
              Everything for Authentic Haitian &amp; Caribbean Cooking
            </h2>
          </div>

          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STORE_PILLARS.map((pillar) => {
              const pillarImg = PILLAR_IMAGES[pillar.id];
              return (
                <article
                  key={pillar.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#0F1F16]/10 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Clean Top Color Accent Band */}
                  <div className={`h-1.5 w-full ${pillar.accentBgClass}`} />

                  {pillarImg ? (
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#F2F5F2]">
                      <img
                        src={pillarImg}
                        alt={`${pillar.creoleTitle} — ${pillar.englishTitle}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[16/10] w-full flex-col items-center justify-center bg-[#0B4F6C] px-4 text-center text-white">
                      <Tag className="h-7 w-7 text-[#F5C518]" aria-hidden="true" />
                      <p className="font-display mt-2 text-lg font-extrabold text-[#F5C518]">
                        Everyday Low Prices
                      </p>
                      <p className="mt-0.5 text-xs text-white/90">
                        Family Bulk &amp; Weekly Specials
                      </p>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    <p
                      className={`text-xs font-bold uppercase tracking-wider ${pillar.accentTextClass}`}
                    >
                      {pillar.englishTitle}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-extrabold leading-tight text-[#0F1F16]">
                      {pillar.creoleTitle}
                    </h3>

                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#374B3F]">
                      {pillar.description}
                    </p>

                    <p className="mt-3 text-xs font-medium text-[#54685C]">
                      {pillar.highlights.join(' · ')}
                    </p>

                    <div className="mt-4 border-t border-[#0F1F16]/8 pt-4">
                      <button
                        type="button"
                        onClick={() => onNavigate('products', pillar.id)}
                        className={`inline-flex items-center gap-1.5 text-sm font-bold ${pillar.accentTextClass} hover:underline cursor-pointer`}
                      >
                        Explore Section
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Call-to-Action Strip */}
      <section className="bg-[#0B2316] py-12 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-balance text-2xl font-extrabold tracking-tight text-[#F5C518] sm:text-3xl">
              {STORE_INFO.ctaCreole} — {STORE_INFO.ctaEnglish}
            </h2>
            <p className="mt-2 text-sm text-[#D3E3D8] sm:text-base">
              Stop by our Bradenton market any day of the week until 9:30 PM,
              or check what’s fresh in stock before you head over.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F5C518] px-5 py-3 text-sm font-bold text-[#07170E] hover:bg-[#FFD43B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              See Products &amp; Specials
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ask If It’s In Stock
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

