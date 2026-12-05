import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ImagePlus,
  Pencil,
  Phone,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import produceHeroBg from '../assets/images/products_caribbean_produce_bg_1796433684912.jpg';
import {
  DEFAULT_WEEKLY_SPECIAL,
  PRODUCT_SECTIONS,
  STORE_INFO,
} from '../data/storeData';
import { PageRoute, PillarId, WeeklySpecial } from '../types/store';
import { loadSlotImage, loadSlotImageSync } from '../utils/imageStorage';

interface ProductsPageProps {
  initialCategory?: PillarId | 'all';
  onNavigate: (page: PageRoute) => void;
}

const SPECIALS_STORAGE_KEY = 'karibe_weekly_specials_v1';

const PRODUCT_DEFAULT_IMAGES: Record<string, string> = {
  'meat-goat': '/assets/karibe/pillar-meats.jpg',
  'meat-oxtail': '/assets/karibe/store-meats.jpg',
  'grocery-rice': '/assets/karibe/inside-beans-grains.jpg',
  'grocery-seasoning': '/assets/karibe/pillar-groceries.jpg',
  'grocery-coconut-oil': '/assets/karibe/inside-spices-oils.jpg',
  'produce-plantains': '/assets/karibe/store-produce.jpg',
  'produce-peppers': '/assets/karibe/pillar-produce.jpg',
};

const ALL_TAB_LABELS: { id: PillarId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Pictured' },
  { id: 'meats', label: 'Tout Kalite Vyann' },
  { id: 'groceries', label: 'Pwodwi Alimantè' },
  { id: 'produce', label: 'Fri ak Legim' },
  { id: 'deals', label: 'Pi Bon Pri' },
  { id: 'drinks', label: 'Caribbean Drinks' },
];

const ALL_ITEM_IDS = PRODUCT_SECTIONS.flatMap((section) =>
  section.items.map((item) => item.id)
);

function getInitialUploadedIds(): Set<string> {
  const ids = new Set<string>();
  for (const id of ALL_ITEM_IDS) {
    if (loadSlotImageSync(`product-${id}`)) {
      ids.add(id);
    }
  }
  return ids;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  initialCategory = 'all',
  onNavigate,
}) => {
  const [uploadedIds, setUploadedIds] = useState<Set<string>>(
    getInitialUploadedIds
  );
  const [showEmptySlots, setShowEmptySlots] = useState(false);
  const [activeCategory, setActiveCategory] = useState<PillarId | 'all'>(
    initialCategory
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Editable Weekly Specials / Nouvo Pwodwi Banner state
  const [special, setSpecial] = useState<WeeklySpecial>(DEFAULT_WEEKLY_SPECIAL);
  const [isEditingSpecial, setIsEditingSpecial] = useState(false);
  const [draftSpecial, setDraftSpecial] = useState<WeeklySpecial>(
    DEFAULT_WEEKLY_SPECIAL
  );

  // Check IndexedDB for any custom uploaded product photos
  useEffect(() => {
    let active = true;
    Promise.all(
      ALL_ITEM_IDS.map(async (id) => {
        const saved = await loadSlotImage(`product-${id}`);
        return saved ? id : null;
      })
    ).then((results) => {
      if (!active) return;
      const found = new Set<string>();
      for (const id of results) {
        if (id) found.add(id);
      }
      setUploadedIds(found);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleSectionsBase = useMemo(() => {
    return PRODUCT_SECTIONS.map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          showEmptySlots ||
          Boolean(PRODUCT_DEFAULT_IMAGES[item.id]) ||
          uploadedIds.has(item.id)
      ),
    })).filter((section) => section.items.length > 0);
  }, [showEmptySlots, uploadedIds]);

  const visibleTabs = useMemo(() => {
    const activeIds = new Set(visibleSectionsBase.map((s) => s.id));
    return ALL_TAB_LABELS.filter(
      (tab) => tab.id === 'all' || activeIds.has(tab.id)
    );
  }, [visibleSectionsBase]);

  useEffect(() => {
    const activeIds = new Set(visibleSectionsBase.map((s) => s.id));
    setActiveCategory(
      initialCategory !== 'all' && activeIds.has(initialCategory)
        ? initialCategory
        : 'all'
    );
  }, [initialCategory, visibleSectionsBase]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SPECIALS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WeeklySpecial;
        if (parsed && parsed.headline) {
          setSpecial(parsed);
          setDraftSpecial(parsed);
        }
      }
    } catch {
      // Keep default weekly specials
    }
  }, []);

  const handleSaveSpecial = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: WeeklySpecial = {
      ...draftSpecial,
      updatedLabel: 'Updated by Store Owner',
    };
    setSpecial(updated);
    setIsEditingSpecial(false);
    try {
      localStorage.setItem(SPECIALS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleResetSpecial = () => {
    setSpecial(DEFAULT_WEEKLY_SPECIAL);
    setDraftSpecial(DEFAULT_WEEKLY_SPECIAL);
    setIsEditingSpecial(false);
    try {
      localStorage.removeItem(SPECIALS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const filteredSections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return visibleSectionsBase
      .filter(
        (section) => activeCategory === 'all' || section.id === activeCategory
      )
      .map((section) => {
        if (!query) return section;
        const matchingItems = section.items.filter(
          (item) =>
            item.englishName.toLowerCase().includes(query) ||
            item.creoleName.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query) ||
            item.aisleNote.toLowerCase().includes(query)
        );
        return { ...section, items: matchingItems };
      })
      .filter((section) => section.items.length > 0);
  }, [activeCategory, searchQuery, visibleSectionsBase]);

  return (
    <div className="bg-[#F7F8F6] pb-16">
      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#07170E] py-12 text-white sm:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={produceHeroBg}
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
            Pwodwi ak Reyon Nou Yo · Products &amp; Aisles
          </p>
          <h1 className="font-display mt-2 text-balance text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_3px_14px_rgba(7,23,14,0.95)] sm:text-4xl">
            Browse What’s In Stock at Karibe Food Market
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#E3EFE7] drop-shadow-[0_2px_10px_rgba(7,23,14,0.95)]">
            Explore our fresh meats, imported Haitian &amp; Caribbean pantry
            staples, tropical produce, everyday family deals, and chilled island
            drinks.
          </p>
        </div>
      </section>

      {/* Editable Weekly Specials / Nouvo Pwodwi Banner */}
      <section className="relative z-10 mx-auto -mt-5 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-xl border border-[#0F1F16]/12 bg-white shadow-sm">
          <div className="h-1 w-full bg-[#059669]" />

          <div className="p-5 sm:p-7">
            {!isEditingSpecial ? (
              <div className="grid items-center gap-6 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B45309]">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      {special.badgeText}
                    </span>
                    <span className="text-xs font-medium text-[#4A5D52]">
                      {special.updatedLabel}
                    </span>
                  </div>

                  <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#0F1F16] sm:text-3xl">
                    {special.headline}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#2A3F32] sm:text-base">
                    {special.creoleSubtitle}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-[#059669] sm:text-sm">
                    {special.highlights}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setDraftSpecial(special);
                        setIsEditingSpecial(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-4 py-2 text-xs font-bold text-[#0F1F16] hover:bg-[#EAEFEA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit Specials Banner
                    </button>
                    <a
                      href={STORE_INFO.phoneHref}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5C518] px-4 py-2 text-xs font-bold text-[#07170E] hover:bg-[#FFD43B] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      Check Today’s Deals: {STORE_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <ImagePlaceholder
                    slotId="products-weekly-special-flyer"
                    title="Weekly Specials / Nouvo Pwodwi Photo"
                    subtitle="Upload this week’s flyer or new arrival photo"
                    aspectClass="aspect-[4/3]"
                    recommendedSize="800×600"
                    imageFit="contain"
                    variant="light"
                  />
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveSpecial} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0F1F16]/10 pb-3">
                  <h2 className="font-display text-lg font-extrabold text-[#0F1F16]">
                    Edit Weekly Specials / Nouvo Pwodwi Banner
                  </h2>
                  <button
                    type="button"
                    onClick={handleResetSpecial}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C81E2B] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset to Default
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="special-badge"
                      className="block text-xs font-bold text-[#0F1F16]"
                    >
                      Banner Label (Creole / English)
                    </label>
                    <input
                      id="special-badge"
                      type="text"
                      required
                      value={draftSpecial.badgeText}
                      onChange={(e) =>
                        setDraftSpecial({
                          ...draftSpecial,
                          badgeText: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-white px-3 py-2 text-sm text-[#0F1F16] focus:border-[#059669] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="special-highlights"
                      className="block text-xs font-bold text-[#0F1F16]"
                    >
                      Featured Items Strip
                    </label>
                    <input
                      id="special-highlights"
                      type="text"
                      required
                      value={draftSpecial.highlights}
                      onChange={(e) =>
                        setDraftSpecial({
                          ...draftSpecial,
                          highlights: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-white px-3 py-2 text-sm text-[#0F1F16] focus:border-[#059669] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="special-headline"
                    className="block text-xs font-bold text-[#0F1F16]"
                  >
                    Main Specials Headline
                  </label>
                  <input
                    id="special-headline"
                    type="text"
                    required
                    value={draftSpecial.headline}
                    onChange={(e) =>
                      setDraftSpecial({
                        ...draftSpecial,
                        headline: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-white px-3 py-2 text-sm text-[#0F1F16] focus:border-[#059669] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="special-creole"
                    className="block text-xs font-bold text-[#0F1F16]"
                  >
                    Creole &amp; English Announcement Details
                  </label>
                  <textarea
                    id="special-creole"
                    rows={2}
                    required
                    value={draftSpecial.creoleSubtitle}
                    onChange={(e) =>
                      setDraftSpecial({
                        ...draftSpecial,
                        creoleSubtitle: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-white px-3 py-2 text-sm text-[#0F1F16] focus:border-[#059669] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-5 py-2 text-sm font-bold text-white hover:bg-[#047857] transition-colors cursor-pointer"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Save Banner Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingSpecial(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F1F16]/20 px-4 py-2 text-sm font-semibold text-[#0F1F16] hover:bg-[#F7F8F6] transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Filter Tabs & Quick Search */}
      <section className="mx-auto mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#0F1F16]/10 bg-white p-4 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Filter products by store aisle"
            className="flex flex-wrap items-center gap-1.5"
          >
            {visibleTabs.map((tab) => {
              const isSelected = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:text-sm ${
                    isSelected
                      ? 'bg-[#07170E] text-[#F5C518]'
                      : 'bg-[#F2F5F2] text-[#2A3F32] hover:bg-[#E4EBE4] hover:text-[#0F1F16]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5D52]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search diri, goat, plantains..."
              aria-label="Search products in stock"
              className="w-full rounded-lg border border-[#0F1F16]/15 bg-[#F7F8F6] py-2 pl-9 pr-3 text-sm text-[#0F1F16] placeholder:text-[#5B6E62] focus:border-[#059669] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Product Sections */}
      <div className="mx-auto mt-10 max-w-6xl space-y-14 px-4 sm:px-6 lg:px-8">
        {filteredSections.length === 0 ? (
          <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-10 text-center">
            <h2 className="font-display text-xl font-bold text-[#0F1F16]">
              No matching products in this filter
            </h2>
            <p className="mt-2 text-sm text-[#4A5D52]">
              Try clearing your search or ask us directly if we have a specific
              item in stock today.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="rounded-lg bg-[#07170E] px-4 py-2 text-sm font-bold text-white hover:bg-[#113320] transition-colors cursor-pointer"
              >
                Show All Aisles
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="rounded-lg bg-[#F5C518] px-4 py-2 text-sm font-bold text-[#07170E] hover:bg-[#FFD43B] transition-colors cursor-pointer"
              >
                Ask If We Have It In Stock
              </button>
            </div>
          </div>
        ) : (
          filteredSections.map((section) => (
            <section key={section.id} aria-labelledby={`heading-${section.id}`}>
              <div className="flex flex-col justify-between gap-3 border-b border-[#0F1F16]/10 pb-4 sm:flex-row sm:items-end">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`h-3 w-3 rounded-sm ${section.accentBarClass}`}
                    />
                    <span
                      className={`text-sm font-bold ${section.accentTextClass}`}
                    >
                      {section.englishTitle}
                    </span>
                  </div>
                  <h2
                    id={`heading-${section.id}`}
                    className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#0F1F16] sm:text-3xl"
                  >
                    {section.creoleTitle}
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#374B3F]">
                    {section.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="self-start text-sm font-bold text-[#059669] hover:underline whitespace-nowrap shrink-0 cursor-pointer sm:self-end"
                >
                  Looking for a specific item? Ask us →
                </button>
              </div>

              <div
                className={`mt-6 grid gap-6 sm:grid-cols-2 ${
                  section.items.length >= 3 ? 'lg:grid-cols-3' : ''
                }`}
              >
                {section.items.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-[#0F1F16]/10 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <ImagePlaceholder
                      slotId={`product-${item.id}`}
                      title={item.placeholderLabel}
                      aspectClass="aspect-[16/10] rounded-none border-0 border-b border-[#0F1F16]/8"
                      recommendedSize="16:10"
                      defaultImageSrc={PRODUCT_DEFAULT_IMAGES[item.id]}
                      framelessWhenLoaded
                      onImageChange={(hasCustom) => {
                        setUploadedIds((prev) => {
                          const next = new Set(prev);
                          if (hasCustom) {
                            next.add(item.id);
                          } else {
                            next.delete(item.id);
                          }
                          return next;
                        });
                      }}
                      variant="light"
                    />

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-semibold text-[#4A5D52]">
                        {item.aisleNote}
                      </p>
                      <h3 className="font-display mt-1 text-lg font-extrabold leading-snug text-[#0F1F16]">
                        {item.creoleName}
                      </h3>
                      <p
                        className={`text-xs font-bold ${section.accentTextClass}`}
                      >
                        {item.englishName}
                      </p>
                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#374B3F]">
                        {item.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))
        )}

        <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-6 text-center sm:p-8">
          <p className="font-display text-lg font-extrabold text-[#0F1F16]">
            More Products, Bulk Deals &amp; Caribbean Drinks In Store
          </p>
          <p className="mx-auto mt-1.5 max-w-xl text-sm text-[#374B3F]">
            We carry rice bags, dried beans, Haitian drinks, and much more inside
            our aisles at {STORE_INFO.fullAddress}. Call{' '}
            <a
              href={STORE_INFO.phoneHref}
              className="font-bold text-[#059669] hover:underline tabular-nums"
            >
              {STORE_INFO.phoneDisplay}
            </a>{' '}
            or send a quick stock check anytime.
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowEmptySlots((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-4 py-2 text-xs font-bold text-[#0F1F16] hover:bg-[#EAEFEA] transition-colors cursor-pointer"
            >
              <ImagePlus className="h-4 w-4 text-[#059669]" aria-hidden="true" />
              {showEmptySlots
                ? 'Hide Products Without Photos'
                : 'Show Slots to Add More Product Photos'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
