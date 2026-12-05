import React from 'react';
import { ArrowRight, HeartHandshake, Leaf, MapPin, ShieldCheck } from 'lucide-react';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import pantryHeroBg from '../assets/images/about_haitian_pantry_bg_1796433685540.jpg';
import { STORE_INFO } from '../data/storeData';
import { PageRoute } from '../types/store';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-[#F7F8F6] pb-16">
      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#07170E] py-12 text-white sm:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={pantryHeroBg}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center blur-[0.5px] brightness-[0.95] contrast-[1.08] saturate-[1.3]"
          />
          <div className="absolute inset-0 bg-[#07170E]/34" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07170E]/84 via-[#07170E]/58 to-[#07170E]/32" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#07170E]/65 via-transparent to-[#07170E]/88" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#F5C518] drop-shadow-[0_2px_8px_rgba(7,23,14,0.95)]">
            Istwa Nou ak Kominote a · Nuestra Comunidad · About Us
          </p>
          <h1 className="font-display mt-2 text-balance text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_3px_14px_rgba(7,23,14,0.95)] sm:text-5xl">
            Serving Bradenton With Authentic Flavors From Home
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#E3EFE7] drop-shadow-[0_2px_10px_rgba(7,23,14,0.95)] sm:text-lg">
            {STORE_INFO.taglineCreole} Every aisle at {STORE_INFO.name} is
            built around family tables, warm hospitality, and ingredients you
            can trust.
          </p>
        </div>
      </section>

      {/* Large Storefront Photo Placeholder + Story */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#0F1F16]/10 bg-white p-6 shadow-xs sm:p-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#0F1F16]/8 pb-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#059669]">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Storefront · {STORE_INFO.fullAddress}</span>
            </div>
            <span className="text-xs font-semibold text-[#4A5D52]">
              {STORE_INFO.hoursDisplay}
            </span>
          </div>

          <ImagePlaceholder
            slotId="about-storefront-1719"
            title="Inside Karibe Food Market — 1719 9th St W, Bradenton, FL"
            aspectClass="aspect-[16/9]"
            imageFit="cover"
            defaultImageSrc="/assets/karibe/inside-beans-grains.jpg"
            variant="light"
          />

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0F1F16] sm:text-3xl">
                Byenvini Lakay &amp; ¡Bienvenidos! — Your Neighborhood Caribbean Market
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-[#2A3F32]">
                <p>
                  At <strong>Karibe Food Market</strong>, we believe grocery
                  shopping should feel like visiting family. Located in the heart
                  of Bradenton at <strong>1719 9th St W</strong>, our market was
                  created so Haitian, Latin Caribbean, and neighborhood families
                  never have to drive far to find the exact rice, beans, spices,
                  fresh meats, and tropical produce they grew up cooking with.
                </p>
                <p>
                  Whether you’re preparing Sunday <em>Soup Joumou</em>, crispy{' '}
                  <em>Griyò ak Bannann Peze</em>, Dominican{' '}
                  <em>Arroz con Habichuelas</em>, slow-roasted <em>Pernil</em>,
                  Jamaican curry goat, or a quick weeknight dinner, our team
                  welcomes you in <strong>Kreyòl Ayisyen</strong>,{' '}
                  <strong>Español</strong>, and <strong>English</strong> and
                  helps you find every ingredient on your list.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#0B2215] p-6 text-white lg:col-span-5">
              <p className="text-xs font-bold text-[#F5C518]">
                Mesaj Kominote · Nuestra Cultura · Community Promise
              </p>
              <h3 className="font-display mt-2 text-xl font-extrabold text-white">
                “Gou Karayib la toupre lakay ou!”
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#A7F3D0]">
                ¡Sabor caribeño y latino cerca de tu hogar!
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#D3E3D8]">
                From early-morning produce restocks to late-evening stops open
                until 9:30 PM, we work hard to keep shelves full, meat cuts
                fresh, and prices honest for Haitian, Hispanic, and Caribbean
                households across Manatee County.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F5C518] px-4 py-2.5 text-sm font-bold text-[#07170E] hover:bg-[#FFD43B] transition-colors cursor-pointer"
                >
                  See What’s In Stock
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Community Values */}
      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#059669] text-white">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-display mt-4 text-lg font-extrabold text-[#0F1F16]">
              Fre Chak Jou · Fresco Cada Día
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#374B3F]">
              Vibrant green and sweet plantains (plátanos), yuca, yams, Scotch
              bonnet peppers, and custom-cut meats stocked regularly for peak
              freshness.
            </p>
          </div>

          <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C81E2B] text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-display mt-4 text-lg font-extrabold text-[#0F1F16]">
              Pwodwi Natif Natal · Sabores Latinos
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#374B3F]">
              Authentic Maggi, Goya Sazón &amp; Adobo, sofrito essentials, Djon
              Djon, Cola Couronne, and Malta India under one friendly roof.
            </p>
          </div>

          <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#D97706] text-white">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-display mt-4 text-lg font-extrabold text-[#0F1F16]">
              Bon Pri &amp; Respè · Familia y Comunidad
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#374B3F]">
              Fair family pricing, helpful staff speaking English, Kreyòl, and
              Español, and convenient hours every day until 9:30 PM.
            </p>
          </div>
        </div>
      </section>

      {/* Secondary Community Gallery Row */}
      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <ImagePlaceholder
            slotId="about-aisles-photo"
            title="Inside Our Grocery Aisles"
            subtitle="Bright, clean aisles stocked with cornmeal, beans, sauces, and staples"
            aspectClass="aspect-[16/10]"
            recommendedSize="1200×750"
            defaultImageSrc="/assets/karibe/maps-interior-1.jpg"
            variant="light"
          />
          <ImagePlaceholder
            slotId="about-produce-meat-photo"
            title="Spices, Cooking Oils & Fresh Limes"
            subtitle="Whole cinnamon, cloves, cooking oils, and fresh produce bins"
            aspectClass="aspect-[16/10]"
            recommendedSize="1200×750"
            defaultImageSrc="/assets/karibe/inside-spices-oils.jpg"
            variant="light"
          />
        </div>
      </section>
    </div>
  );
};
