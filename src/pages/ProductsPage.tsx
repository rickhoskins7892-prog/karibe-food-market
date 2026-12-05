import React, { useEffect, useMemo, useState } from 'react';
import { Phone, Search, Sparkles, Store } from 'lucide-react';
import produceHeroBg from '../assets/images/products_caribbean_produce_bg_1796433684912.jpg';
import {
  DEFAULT_WEEKLY_SPECIAL,
  PRODUCT_SECTIONS,
  STORE_INFO,
} from '../data/storeData';
import { PageRoute, PillarId, ProductItem, WeeklySpecial } from '../types/store';
import {
  fetchLiveProducts,
  fetchLiveWeeklySpecial,
  getFallbackPicturedProducts,
} from '../utils/supabaseStore';

interface ProductsPageProps {
  initialCategory?: PillarId | 'all';
  onNavigate: (page: PageRoute) => void;
}

const ALL_TAB_LABELS: { id: PillarId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Pictured / Tout Ak Foto / Todos' },
  { id: 'meats', label: 'Meats / Vyann / Carnes' },
  { id: 'groceries', label: 'Groceries / Pwodwi / Víveres' },
  { id: 'produce', label: 'Produce / Fri ak Legim / Frutas' },
  { id: 'deals', label: 'Deals / Pi Bon Pri / Ofertas' },
  { id: 'drinks', label: 'Drinks / Bwason / Bebidas' },
];

export const ProductsPage: React.FC<ProductsPageProps> = ({
  initialCategory = 'all',
  onNavigate,
}) => {
  const [liveItems, setLiveItems] = useState<ProductItem[]>(
    getFallbackPicturedProducts
  );
  const [usingLiveCatalog, setUsingLiveCatalog] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activeCategory, setActiveCategory] = useState<PillarId | 'all'>(
    initialCategory
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Weekly Specials / Fresh Arrival Banner state
  const [special, setSpecial] = useState<WeeklySpecial>({
    ...DEFAULT_WEEKLY_SPECIAL,
    imageUrl: '/assets/karibe/inside-spices-oils.jpg',
  });

  useEffect(() => {
    let active = true;

    Promise.all([fetchLiveProducts(), fetchLiveWeeklySpecial()]).then(
      ([productsResult, specialResult]) => {
        if (!active) return;
        setLiveItems(productsResult.items);
        setUsingLiveCatalog(productsResult.source === 'supabase');
        setSpecial(specialResult.special);
      }
    );

    return () => {
      active = false;
    };
  }, []);

  const visibleSectionsBase = useMemo(() => {
    const itemsByCategory = new Map<PillarId, ProductItem[]>();
    for (const item of liveItems) {
      const list = itemsByCategory.get(item.categoryId) ?? [];
      list.push(item);
      itemsByCategory.set(item.categoryId, list);
    }

    return PRODUCT_SECTIONS.map((section) => ({
      ...section,
      items: itemsByCategory.get(section.id) ?? [],
    })).filter((section) => section.items.length > 0);
  }, [liveItems]);

  const visibleTabs = useMemo(() => {
    const activeIds = new Set(visibleSectionsBase.map((s) => s.id));
    const baseTabs = ALL_TAB_LABELS.map((tab) =>
      tab.id === 'all' && usingLiveCatalog
        ? { ...tab, label: 'All Items / Tout Pwodwi / Todos' }
        : tab
    );
    return baseTabs.filter(
      (tab) => tab.id === 'all' || activeIds.has(tab.id)
    );
  }, [visibleSectionsBase, usingLiveCatalog]);

  useEffect(() => {
    const activeIds = new Set(visibleSectionsBase.map((s) => s.id));
    setActiveCategory(
      initialCategory !== 'all' && activeIds.has(initialCategory)
        ? initialCategory
        : 'all'
    );
  }, [initialCategory, visibleSectionsBase]);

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
            item.aisleNote.toLowerCase().includes(query) ||
            (item.priceText ?? '').toLowerCase().includes(query)
        );
        return { ...section, items: matchingItems };
      })
      .filter((section) => section.items.length > 0);
  }, [activeCategory, searchQuery, visibleSectionsBase]);

  const specialImageSrc =
    !failedImages['weekly-special'] && special.imageUrl
      ? special.imageUrl
      : '/assets/karibe/inside-spices-oils.jpg';

  return (
    <div className="bg-[#F7F8F6] pb-16">
      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#07170E] py-12 text-white sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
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
            Pwodwi ak Reyon Nou Yo · Productos y Pasillos · Products &amp; Aisles
          </p>
          <h1 className="font-display mt-2 text-balance text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_3px_14px_rgba(7,23,14,0.95)] sm:text-4xl">
            Browse What’s In Stock at Karibe Food Market
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#E3EFE7] drop-shadow-[0_2px_10px_rgba(7,23,14,0.95)]">
            Explore our fresh meats, imported Haitian, Latin &amp; Caribbean pantry
            staples, tropical produce, everyday family deals, and chilled island
            drinks.
          </p>
        </div>
      </section>

      {/* Weekly Specials / Fresh Arrival Banner */}
      <section className="relative z-10 mx-auto -mt-5 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-xl border border-[#0F1F16]/12 bg-white shadow-sm">
          <div className="h-1 w-full bg-[#059669]" />

          <div className="p-5 sm:p-7">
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
                {special.creoleSubtitle && (
                  <p className="mt-2 text-sm leading-relaxed text-[#2A3F32] sm:text-base">
                    {special.creoleSubtitle}
                  </p>
                )}
                {special.highlights && (
                  <p className="mt-3 text-xs font-semibold text-[#059669] sm:text-sm">
                    {special.highlights}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-3">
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
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#0F1F16]/10 bg-[#F2F5F2]">
                  <img
                    src={specialImageSrc}
                    alt={special.headline}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        'weekly-special': true,
                      }))
                    }
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Tabs & Quick Search */}
      <section className="mx-auto mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4A5D52]">
              Filter by Aisle · Chwazi Reyon · Pasillos
            </p>

            <div className="relative w-full sm:w-80">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5D52]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search goat, diri, plátanos..."
                aria-label="Search products in stock"
                className="w-full rounded-lg border border-[#0F1F16]/15 bg-[#F7F8F6] py-2 pl-9 pr-3 text-sm text-[#0F1F16] placeholder:text-[#5B6E62] focus:border-[#059669] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter products by store aisle"
            className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#0F1F16]/8 pt-3.5"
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
                {section.items.map((item) => {
                  const isInStock = item.inStock !== false;
                  const showImage =
                    Boolean(item.imageUrl) && !failedImages[item.id];

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col overflow-hidden rounded-xl border border-[#0F1F16]/10 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#0F1F16]/8 bg-[#F2F5F2]">
                        {showImage ? (
                          <img
                            src={item.imageUrl}
                            alt={item.englishName || item.creoleName}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [item.id]: true,
                              }))
                            }
                            className={`h-full w-full object-cover transition-opacity ${
                              isInStock ? '' : 'opacity-55 grayscale-[35%]'
                            }`}
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                            <Store
                              className="mb-2 h-6 w-6 text-[#059669]"
                              aria-hidden="true"
                            />
                            <span className="text-sm font-semibold leading-snug text-[#0F1F16]">
                              {item.englishName || item.creoleName}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <p className="font-semibold text-[#4A5D52]">
                            {item.aisleNote || section.englishTitle}
                          </p>
                          {!isInStock ? (
                            <span className="font-bold text-[#C81E2B]">
                              Sold Out · Epwize · Agotado
                            </span>
                          ) : item.priceText ? (
                            <span className="font-bold text-[#059669] tabular-nums">
                              {item.priceText}
                            </span>
                          ) : null}
                        </div>

                        <h3 className="font-display mt-1.5 text-lg font-extrabold leading-snug text-[#0F1F16]">
                          {item.creoleName}
                        </h3>
                        <p
                          className={`text-xs font-bold ${section.accentTextClass}`}
                        >
                          {item.englishName}
                        </p>

                        {!isInStock && item.priceText && (
                          <p className="mt-1 text-xs font-semibold text-[#4A5D52] tabular-nums">
                            {item.priceText}
                          </p>
                        )}

                        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#374B3F]">
                          {item.description}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}

        <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-6 text-center sm:p-8">
          <p className="font-display text-lg font-extrabold text-[#0F1F16]">
            More Products, Bulk Deals &amp; Caribbean Drinks In Store
          </p>
          <p className="mx-auto mt-1.5 max-w-xl text-sm text-[#374B3F]">
            We carry rice bags, habichuelas, Sazón, Haitian &amp; Latin drinks,
            and much more inside our aisles at {STORE_INFO.fullAddress}. Call{' '}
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
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#047857] transition-colors cursor-pointer sm:text-sm"
            >
              Ask If We Have It In Stock
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
