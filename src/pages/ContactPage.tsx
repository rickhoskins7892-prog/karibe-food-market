import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  LocateFixed,
  MapPin,
  Minus,
  Navigation,
  Phone,
  Plus,
  Send,
} from 'lucide-react';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import marketHeroBg from '../assets/images/contact_bakery_market_bg_1796433685647.jpg';
import { STORE_INFO } from '../data/storeData';

interface StockInquiry {
  name: string;
  contact: string;
  item: string;
  language: 'English' | 'Kreyòl Ayisyen' | 'Español' | 'Any / All';
  notes: string;
}

export const ContactPage: React.FC = () => {
  const [mapZoom, setMapZoom] = useState<number>(1);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [mapMode, setMapMode] = useState<'interactive' | 'upload'>('interactive');

  const [form, setForm] = useState<StockInquiry>({
    name: '',
    contact: '',
    item: '',
    language: 'Any / All',
    notes: '',
  });
  const [submittedInquiry, setSubmittedInquiry] = useState<StockInquiry | null>(
    null
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contact.trim() || !form.item.trim()) return;
    setSubmittedInquiry(form);
  };

  return (
    <div className="bg-[#F7F8F6] pb-16">
      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#07170E] py-12 text-white sm:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={marketHeroBg}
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
            Kontakte Nou &amp; Vizite Nou · Contact &amp; Visit Us
          </p>
          <h1 className="font-display mt-2 text-balance text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_3px_14px_rgba(7,23,14,0.95)] sm:text-5xl">
            Visit Karibe Food Market in Bradenton
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#E3EFE7] drop-shadow-[0_2px_10px_rgba(7,23,14,0.95)]">
            We’re open every day until 9:30 PM in Bradenton. Call us anytime
            or send a quick message to check if an item is in stock.
          </p>
        </div>
      </section>

      {/* Store Info Cards */}
      <section className="relative z-10 mx-auto -mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-6 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C81E2B] text-white">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display mt-4 text-lg font-extrabold text-[#0F1F16]">
              Store Address
            </h2>
            <p className="mt-1.5 text-base font-semibold text-[#0F1F16]">
              {STORE_INFO.addressLine}
            </p>
            <p className="text-sm text-[#374B3F]">{STORE_INFO.cityStateZip}</p>
            <a
              href={STORE_INFO.directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#C81E2B] hover:underline"
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              Get Directions
            </a>
          </div>

          <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-6 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5C518] text-[#07170E]">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display mt-4 text-lg font-extrabold text-[#0F1F16]">
              Phone Number
            </h2>
            <a
              href={STORE_INFO.phoneHref}
              className="mt-1.5 inline-block text-xl font-extrabold text-[#0F1F16] hover:text-[#059669] transition-colors tabular-nums"
            >
              {STORE_INFO.phoneDisplay}
            </a>
            <p className="mt-1 text-sm text-[#374B3F]">
              Tap to call for fresh meat cuts or stock checks.
            </p>
            <a
              href={STORE_INFO.phoneHref}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#F5C518] px-4 py-2 text-xs font-bold text-[#07170E] hover:bg-[#FFD43B] transition-colors"
            >
              Call {STORE_INFO.phoneDisplay}
            </a>
          </div>

          <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-6 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#059669] text-white">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display mt-4 text-lg font-extrabold text-[#0F1F16]">
              Store Hours
            </h2>
            <p className="mt-1.5 text-base font-bold text-[#059669]">
              Open Daily until 9:30 PM
            </p>
            <p className="mt-1 text-sm text-[#374B3F]">
              {STORE_INFO.hoursFull}
            </p>
            <p className="mt-3 text-xs font-medium text-[#4A5D52]">
              Nou louvri chak jou jiska 9:30 diswa.
            </p>
          </div>
        </div>
      </section>

      {/* Main Grid: Interactive Map Placeholder + Ask If We Have It In Stock Form */}
      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Interactive Map Placeholder */}
          <div className="flex flex-col rounded-2xl border border-[#0F1F16]/10 bg-white p-5 shadow-xs sm:p-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#0F1F16]">
                  Find Us on 9th St W
                </h2>
                <p className="text-xs font-medium text-[#4A5D52]">
                  Interactive Store Map · Bradenton, FL
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-[#F2F5F2] p-1">
                <button
                  type="button"
                  onClick={() => setMapMode('interactive')}
                  className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    mapMode === 'interactive'
                      ? 'bg-white text-[#0F1F16] shadow-xs'
                      : 'text-[#4A5D52] hover:text-[#0F1F16]'
                  }`}
                >
                  Interactive Map
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode('upload')}
                  className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    mapMode === 'upload'
                      ? 'bg-white text-[#0F1F16] shadow-xs'
                      : 'text-[#4A5D52] hover:text-[#0F1F16]'
                  }`}
                >
                  Upload Map Photo
                </button>
              </div>
            </div>

            {mapMode === 'upload' ? (
              <div className="mt-4 flex-1">
                <ImagePlaceholder
                  slotId="contact-custom-map-photo"
                  title="Custom Map or Parking Lot Photo"
                  subtitle="Upload a screenshot of your store location or parking entrance"
                  aspectClass="aspect-[4/3]"
                  recommendedSize="1200×900"
                  variant="light"
                />
              </div>
            ) : (
              <div className="relative mt-4 flex-1 overflow-hidden rounded-xl border border-[#0F1F16]/15 bg-[#EAF2EC] min-h-[340px]">
                {/* Interactive Scalable Street Grid */}
                <div
                  className="absolute inset-0 transition-transform duration-200"
                  style={{ transform: `scale(${mapZoom})` }}
                >
                  <svg
                    viewBox="0 0 600 420"
                    className="h-full w-full"
                    role="img"
                    aria-label="Map of Karibe Food Market at 1719 9th St W, Bradenton, FL 34205"
                  >
                    {/* Neighborhood blocks */}
                    <rect width="600" height="420" fill="#E6EFE8" />
                    <rect x="40" y="30" width="140" height="90" rx="8" fill="#DAE7DD" />
                    <rect x="220" y="30" width="160" height="90" rx="8" fill="#DAE7DD" />
                    <rect x="420" y="30" width="140" height="90" rx="8" fill="#DAE7DD" />
                    <rect x="40" y="160" width="140" height="100" rx="8" fill="#DAE7DD" />
                    <rect x="220" y="160" width="160" height="100" rx="8" fill="#D2E3D7" />
                    <rect x="420" y="160" width="140" height="100" rx="8" fill="#DAE7DD" />
                    <rect x="40" y="295" width="140" height="95" rx="8" fill="#DAE7DD" />
                    <rect x="220" y="295" width="160" height="95" rx="8" fill="#DAE7DD" />
                    <rect x="420" y="295" width="140" height="95" rx="8" fill="#DAE7DD" />

                    {/* Horizontal Roads */}
                    <rect x="0" y="128" width="600" height="22" fill="#FFFFFF" />
                    <rect x="0" y="268" width="600" height="18" fill="#FFFFFF" />
                    <rect x="0" y="388" width="600" height="14" fill="#F8FAFC" />

                    {/* Vertical Roads: US-41 / 14th St W, 9th St W, 1st St */}
                    <rect x="188" y="0" width="22" height="420" fill="#FFFFFF" />
                    <rect x="386" y="0" width="26" height="420" fill="#FFF7D6" />

                    {/* Road Labels */}
                    <text
                      x="300"
                      y="143"
                      textAnchor="middle"
                      fill="#374B3F"
                      fontSize="11"
                      fontWeight="700"
                    >
                      17th Ave W
                    </text>
                    <text
                      x="300"
                      y="281"
                      textAnchor="middle"
                      fill="#374B3F"
                      fontSize="11"
                      fontWeight="700"
                    >
                      19th Ave W · Easy Access
                    </text>
                    <text
                      x="199"
                      y="215"
                      textAnchor="middle"
                      fill="#4A5D52"
                      fontSize="10"
                      fontWeight="700"
                      transform="rotate(-90 199 215)"
                    >
                      14th St W (US-41)
                    </text>
                    <text
                      x="399"
                      y="335"
                      textAnchor="middle"
                      fill="#854D0E"
                      fontSize="11"
                      fontWeight="800"
                      transform="rotate(-90 399 335)"
                    >
                      9th St W · Bradenton
                    </text>

                    {/* Store Pin */}
                    <g transform="translate(362, 184)">
                      <circle cx="0" cy="0" r="24" fill="#10B981" fillOpacity="0.22" />
                      <path
                        d="M0 -24 C-11 -24 -19 -15 -19 -4 C-19 10 0 24 0 24 C0 24 19 10 19 -4 C19 -15 11 -24 0 -24 Z"
                        fill="#C81E2B"
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                      />
                      <circle cx="0" cy="-5" r="6" fill="#F5C518" />
                    </g>
                  </svg>
                </div>

                {/* Store Pin Label Overlay */}
                <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-[#0F1F16]/15 bg-white/95 px-3.5 py-2.5 shadow-sm backdrop-blur-xs">
                  <p className="font-display text-sm font-extrabold text-[#0F1F16]">
                    {STORE_INFO.name}
                  </p>
                  <p className="text-xs font-medium text-[#374B3F]">
                    {STORE_INFO.fullAddress}
                  </p>
                  {showLandmarks && (
                    <p className="mt-1 text-xs font-semibold text-[#059669]">
                      Just east of US-41 · Free on-site parking
                    </p>
                  )}
                </div>

                {/* Interactive Map Controls */}
                <div className="absolute bottom-4 right-4 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowLandmarks((prev) => !prev)}
                    className="rounded-lg border border-[#0F1F16]/15 bg-white px-2.5 py-1.5 text-xs font-bold text-[#0F1F16] shadow-xs hover:bg-[#F7F8F6] cursor-pointer"
                  >
                    {showLandmarks ? 'Hide Notes' : 'Show Notes'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setMapZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))
                    }
                    aria-label="Zoom out map"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#0F1F16]/15 bg-white text-[#0F1F16] shadow-xs hover:bg-[#F7F8F6] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapZoom(1)}
                    aria-label="Reset map zoom"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#0F1F16]/15 bg-white text-[#0F1F16] shadow-xs hover:bg-[#F7F8F6] cursor-pointer"
                  >
                    <LocateFixed className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setMapZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))
                    }
                    aria-label="Zoom in map"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#0F1F16]/15 bg-white text-[#0F1F16] shadow-xs hover:bg-[#F7F8F6] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#4A5D52]">
                Need turn-by-turn GPS navigation right to our door?
              </p>
              <a
                href={STORE_INFO.directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#07170E] px-4 py-2 text-xs font-bold text-white hover:bg-[#113320] transition-colors whitespace-nowrap shrink-0"
              >
                <Navigation className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                Open in Google Maps
              </a>
            </div>
          </div>

          {/* Ask If We Have It In Stock Form */}
          <div className="rounded-2xl border border-[#0F1F16]/10 bg-white p-5 shadow-xs sm:p-6 lg:col-span-6">
            <p className="text-xs font-bold text-[#059669]">
              Mande Si Nou Genyen L · Pregunta Si Lo Tenemos · Stock Check
            </p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-[#0F1F16]">
              Ask If We Have It In Stock
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#374B3F]">
              Looking for a specific Haitian or Caribbean spice, meat cut, yam,
              or island drink before you drive over? Send your request below or
              call{' '}
              <a
                href={STORE_INFO.phoneHref}
                className="font-bold text-[#059669] hover:underline tabular-nums"
              >
                {STORE_INFO.phoneDisplay}
              </a>
              .
            </p>

            {submittedInquiry ? (
              <div className="mt-6 rounded-xl border border-[#059669]/30 bg-[#ECFDF5] p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-[#059669]"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#064E3B]">
                      Mèsi anpil &amp; ¡Gracias!, {submittedInquiry.name}! Request Ready
                    </h3>
                    <p className="mt-1 text-sm text-[#065F46]">
                      We’ve noted your stock question for{' '}
                      <strong>“{submittedInquiry.item}”</strong> (preferred
                      language: {submittedInquiry.language}).
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-[#047857]">
                      For an immediate same-hour check while you’re on the road,
                      give our counter a quick ring at{' '}
                      <strong>{STORE_INFO.phoneDisplay}</strong>.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <a
                        href={STORE_INFO.phoneHref}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5C518] px-4 py-2 text-xs font-bold text-[#07170E] hover:bg-[#FFD43B] transition-colors"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        Call {STORE_INFO.phoneDisplay}
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedInquiry(null);
                          setForm({
                            name: '',
                            contact: '',
                            item: '',
                            language: 'Any / All',
                            notes: '',
                          });
                        }}
                        className="rounded-lg border border-[#059669]/30 bg-white px-4 py-2 text-xs font-bold text-[#065F46] hover:bg-[#D1FAE5] transition-colors cursor-pointer"
                      >
                        Ask About Another Item
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="stock-name"
                      className="block text-xs font-bold text-[#0F1F16]"
                    >
                      Your Name / Non ou / Tu Nombre *
                    </label>
                    <input
                      id="stock-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="e.g. Jean-Marc Pierre"
                      className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3.5 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="stock-contact"
                      className="block text-xs font-bold text-[#0F1F16]"
                    >
                      Phone or Email / Telefòn oswa Imèl / Teléfono *
                    </label>
                    <input
                      id="stock-contact"
                      type="text"
                      required
                      value={form.contact}
                      onChange={(e) =>
                        setForm({ ...form, contact: e.target.value })
                      }
                      placeholder="(941) 555-0199"
                      className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3.5 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="stock-item"
                    className="block text-xs font-bold text-[#0F1F16]"
                  >
                    Item You’re Looking For / Ki pwodwi? / ¿Qué producto buscas? *
                  </label>
                  <input
                    id="stock-item"
                    type="text"
                    required
                    value={form.item}
                    onChange={(e) =>
                      setForm({ ...form, item: e.target.value })
                    }
                    placeholder="e.g. Djon Djon, Fresh Goat, Plátanos, Cola Couronne"
                    className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3.5 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#0F1F16]">
                    Preferred Language / Lang ou prefere / Idioma Preferido
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {(['Any / All', 'English', 'Kreyòl Ayisyen', 'Español'] as const).map(
                      (lang) => {
                        const selected = form.language === lang;
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setForm({ ...form, language: lang })}
                            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#07170E] text-[#F5C518]'
                                : 'bg-[#F2F5F2] text-[#2A3F32] hover:bg-[#E4EBE4]'
                            }`}
                          >
                            {lang}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="stock-notes"
                    className="block text-xs font-bold text-[#0F1F16]"
                  >
                    Quantity or Notes / Lòt detay / Cantidad o Notas (Optional)
                  </label>
                  <textarea
                    id="stock-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Let us know how many pounds, bags, or cases you need..."
                    className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3.5 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#059669] px-5 py-3 text-sm font-bold text-white hover:bg-[#047857] transition-colors cursor-pointer sm:w-auto"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send Stock Check Request
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
