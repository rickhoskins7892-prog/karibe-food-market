import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Delete,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_WEEKLY_SPECIAL, PRODUCT_SECTIONS } from '../data/storeData';
import { isSafeImageUrl } from '../lib/supabase';
import { PageRoute, PillarId, ProductItem, WeeklySpecial } from '../types/store';
import {
  createProductInSupabase,
  deleteProductInSupabase,
  fetchLiveProducts,
  fetchLiveWeeklySpecial,
  ProductUpsertPayload,
  saveWeeklySpecialInSupabase,
  seedFallbackProductsToSupabase,
  SUPABASE_SETUP_SQL,
  toggleProductStockInSupabase,
  updateProductInSupabase,
  uploadProductImageToBucket,
  verifyAdminPin,
} from '../utils/supabaseStore';

interface AdminPageProps {
  onNavigate: (page: PageRoute) => void;
}

const CATEGORY_OPTIONS: { id: PillarId; label: string }[] = [
  { id: 'meats', label: 'Meats / Vyann' },
  { id: 'groceries', label: 'Groceries / Pwodwi' },
  { id: 'produce', label: 'Produce / Fri ak Legim' },
  { id: 'deals', label: 'Deals / Pi Bon Pri' },
  { id: 'drinks', label: 'Drinks / Bwason' },
];

const EMPTY_FORM: ProductUpsertPayload = {
  categoryId: 'produce',
  creoleName: '',
  englishName: '',
  description: '',
  aisleNote: '',
  priceText: '',
  imageUrl: '',
  inStock: true,
  sortOrder: 50,
};

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate }) => {
  // Unlocked state lives strictly in memory for the current view session
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState('');
  const [checkingPin, setCheckingPin] = useState(false);

  // Admin workspace state
  const [activeTab, setActiveTab] = useState<'products' | 'banner'>('products');
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [productsSource, setProductsSource] = useState<'supabase' | 'fallback'>(
    'fallback'
  );
  const [dbError, setDbError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<PillarId | 'all'>('all');

  // Product editor drawer/panel
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<ProductUpsertPayload>(EMPTY_FORM);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Fresh Arrival / Weekly Specials banner editor
  const [bannerForm, setBannerForm] = useState<WeeklySpecial>({
    ...DEFAULT_WEEKLY_SPECIAL,
    imageUrl: '/assets/karibe/inside-spices-oils.jpg',
  });
  const [uploadingBannerPhoto, setUploadingBannerPhoto] = useState(false);
  const [savingBanner, setSavingBanner] = useState(false);

  // SQL helper toggle
  const [showSqlHelper, setShowSqlHelper] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const loadAdminData = useCallback(async () => {
    setIsLoading(true);
    setDbError(null);
    const [productsRes, bannerRes] = await Promise.all([
      fetchLiveProducts(),
      fetchLiveWeeklySpecial(),
    ]);

    setProducts(productsRes.items);
    setProductsSource(productsRes.source);
    setBannerForm(bannerRes.special);

    if (productsRes.error || bannerRes.error) {
      setDbError(productsRes.error || bannerRes.error || null);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (unlocked) {
      loadAdminData();
    }
  }, [unlocked, loadAdminData]);

  const attemptUnlock = async (candidatePin: string) => {
    if (!candidatePin.trim()) {
      setPinError('Enter your 4-digit store PIN.');
      return;
    }
    setCheckingPin(true);
    setPinError('');
    const ok = await verifyAdminPin(candidatePin);
    setCheckingPin(false);
    if (ok) {
      setUnlocked(true);
      setPinInput('');
    } else {
      setPinError('Incorrect PIN. Please try again.');
      setPinInput('');
    }
  };

  const handleDigitTap = (digit: string) => {
    if (pinInput.length >= 6) return;
    const next = `${pinInput}${digit}`;
    setPinInput(next);
    setPinError('');
    if (next.length === 4) {
      void attemptUnlock(next);
    }
  };

  const handlePinFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void attemptUnlock(pinInput);
  };

  const openAddProduct = () => {
    setEditingId(null);
    setFormState({
      ...EMPTY_FORM,
      sortOrder: products.length + 1,
    });
    setErrorNotice(null);
    setStatusNotice(null);
    setEditorOpen(true);
  };

  const openEditProduct = (item: ProductItem) => {
    // If editing while table is still on client fallback, allow saving as a new live row
    setEditingId(productsSource === 'supabase' ? item.id : null);
    setFormState({
      categoryId: item.categoryId,
      creoleName: item.creoleName,
      englishName: item.englishName,
      description: item.description,
      aisleNote: item.aisleNote,
      priceText: item.priceText ?? '',
      imageUrl: item.imageUrl ?? '',
      inStock: item.inStock !== false,
      sortOrder: item.sortOrder ?? 50,
    });
    setErrorNotice(null);
    setStatusNotice(null);
    setEditorOpen(true);
  };

  const handleProductPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingPhoto(true);
    setErrorNotice(null);
    try {
      const publicUrl = await uploadProductImageToBucket(file, 'products');
      setFormState((prev) => ({ ...prev, imageUrl: publicUrl }));
      setStatusNotice('Photo uploaded permanently to product-images storage.');
    } catch (err) {
      setErrorNotice(
        err instanceof Error
          ? `Photo upload failed: ${err.message}`
          : 'Photo upload failed.'
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleBannerPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingBannerPhoto(true);
    setErrorNotice(null);
    try {
      const publicUrl = await uploadProductImageToBucket(file, 'banners');
      setBannerForm((prev) => ({ ...prev, imageUrl: publicUrl }));
      setStatusNotice(
        'Banner photo uploaded! Click "Save Fresh Arrival Banner" to publish.'
      );
    } catch (err) {
      setErrorNotice(
        err instanceof Error
          ? `Banner upload failed: ${err.message}`
          : 'Banner upload failed.'
      );
    } finally {
      setUploadingBannerPhoto(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.creoleName.trim() || !formState.englishName.trim()) {
      setErrorNotice('Please enter both a Creole/Display name and English name.');
      return;
    }

    setSavingProduct(true);
    setErrorNotice(null);
    setStatusNotice(null);

    try {
      if (editingId) {
        const updated = await updateProductInSupabase(editingId, formState);
        setProducts((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p))
        );
        setStatusNotice(`Updated "${updated.creoleName}" in Supabase.`);
      } else {
        const created = await createProductInSupabase(formState);
        if (productsSource === 'fallback') {
          await loadAdminData();
        } else {
          setProducts((prev) => [...prev, created]);
        }
        setProductsSource('supabase');
        setStatusNotice(`Added "${created.creoleName}" to the live store.`);
      }
      setEditorOpen(false);
      setEditingId(null);
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : 'Unable to save product.'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleStock = async (item: ProductItem) => {
    if (productsSource !== 'supabase') {
      setErrorNotice(
        'Import the starter products into Supabase first so you can toggle live stock status.'
      );
      return;
    }
    const nextInStock = item.inStock === false;
    setTogglingId(item.id);
    setErrorNotice(null);
    try {
      await toggleProductStockInSupabase(item.id, nextInStock);
      setProducts((prev) =>
        prev.map((p) =>
          p.id === item.id ? { ...p, inStock: nextInStock } : p
        )
      );
      setStatusNotice(
        `${item.creoleName} marked as ${nextInStock ? 'In Stock' : 'Sold Out'}.`
      );
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : 'Failed to update stock status.'
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (productsSource !== 'supabase') return;
    setErrorNotice(null);
    try {
      await deleteProductInSupabase(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      setStatusNotice('Product removed from live catalog.');
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : 'Failed to delete product.'
      );
    }
  };

  const handleSeedStarterItems = async () => {
    setSeeding(true);
    setErrorNotice(null);
    setStatusNotice(null);
    try {
      await seedFallbackProductsToSupabase();
      await loadAdminData();
      setStatusNotice(
        'Imported all starter store items into Supabase! You can now edit, upload photos, or toggle Sold Out.'
      );
    } catch (err) {
      setErrorNotice(
        err instanceof Error
          ? `Could not import items: ${err.message}`
          : 'Could not import starter items.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerForm.headline.trim()) {
      setErrorNotice('Please enter a Fresh Arrival headline.');
      return;
    }
    setSavingBanner(true);
    setErrorNotice(null);
    setStatusNotice(null);
    try {
      const saved = await saveWeeklySpecialInSupabase(bannerForm);
      setBannerForm(saved);
      setStatusNotice('Fresh Arrival / Weekly Specials banner updated live!');
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : 'Failed to update banner.'
      );
    } finally {
      setSavingBanner(false);
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setShowSqlHelper(true);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (filterCategory !== 'all' && item.categoryId !== filterCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.creoleName.toLowerCase().includes(q) ||
        item.englishName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.aisleNote.toLowerCase().includes(q)
      );
    });
  }, [products, filterCategory, searchQuery]);

  const inStockCount = useMemo(
    () => products.filter((p) => p.inStock !== false).length,
    [products]
  );
  const soldOutCount = products.length - inStockCount;

  // PIN Lock Screen
  if (!unlocked) {
    return (
      <div className="min-h-[calc(100vh-140px)] bg-[#F7F8F6] px-4 py-10 sm:py-16">
        <div className="mx-auto max-w-sm rounded-2xl border border-[#0F1F16]/12 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#07170E] text-[#F5C518]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#374B3F] hover:text-[#0F1F16] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Store
            </button>
          </div>

          <h1 className="font-display mt-4 text-2xl font-extrabold tracking-tight text-[#0F1F16]">
            Karibe Store Admin
          </h1>
          <p className="mt-1 text-sm text-[#4A5D52]">
            Enter your 4-digit store PIN to manage products, upload photos, and
            update the Fresh Arrival banner.
          </p>

          <form onSubmit={handlePinFormSubmit} className="mt-5">
            <label htmlFor="admin-pin-input" className="sr-only">
              Store PIN
            </label>
            <div className="relative">
              <input
                id="admin-pin-input"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="off"
                value={pinInput}
                onChange={(e) => {
                  const clean = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setPinInput(clean);
                  setPinError('');
                }}
                placeholder="Enter PIN"
                className="w-full rounded-xl border border-[#0F1F16]/20 bg-[#F7F8F6] py-3 pl-4 pr-11 text-center text-xl font-extrabold tracking-[0.35em] text-[#0F1F16] placeholder:tracking-normal placeholder:text-sm placeholder:font-medium focus:border-[#059669] focus:bg-white focus:outline-none tabular-nums"
              />
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5D52] hover:text-[#0F1F16] cursor-pointer"
              >
                {showPin ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {pinError && (
              <p className="mt-2 text-center text-xs font-semibold text-[#C81E2B]">
                {pinError}
              </p>
            )}

            {/* Mobile-Friendly Touch Keypad */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigitTap(digit)}
                  className="flex h-12 items-center justify-center rounded-xl border border-[#0F1F16]/10 bg-[#F7F8F6] text-lg font-bold text-[#0F1F16] hover:bg-[#E7EDE8] active:scale-[0.98] transition-all cursor-pointer tabular-nums"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setPinInput('');
                  setPinError('');
                }}
                className="flex h-12 items-center justify-center rounded-xl border border-[#0F1F16]/10 bg-[#F7F8F6] text-xs font-bold text-[#4A5D52] hover:bg-[#E7EDE8] cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleDigitTap('0')}
                className="flex h-12 items-center justify-center rounded-xl border border-[#0F1F16]/10 bg-[#F7F8F6] text-lg font-bold text-[#0F1F16] hover:bg-[#E7EDE8] active:scale-[0.98] transition-all cursor-pointer tabular-nums"
              >
                0
              </button>
              <button
                type="button"
                aria-label="Backspace"
                onClick={() => {
                  setPinInput((prev) => prev.slice(0, -1));
                  setPinError('');
                }}
                className="flex h-12 items-center justify-center rounded-xl border border-[#0F1F16]/10 bg-[#F7F8F6] text-[#4A5D52] hover:bg-[#E7EDE8] cursor-pointer"
              >
                <Delete className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="submit"
              disabled={checkingPin}
              className="mt-4 w-full rounded-xl bg-[#059669] py-3 text-sm font-bold text-white hover:bg-[#047857] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {checkingPin ? 'Checking PIN...' : 'Unlock Store Admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F6] pb-20">
      {/* Admin Top Header */}
      <section className="bg-[#07170E] py-6 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#F5C518]">
              Karibe Food Market · Supabase Store Manager
            </p>
            <h1 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Inventory, Photos &amp; Fresh Arrivals
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Live Products
            </button>
            <button
              type="button"
              onClick={() => setShowSqlHelper((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3.5 py-2 text-xs font-bold text-[#F5C518] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              Supabase SQL
            </button>
            <button
              type="button"
              onClick={() => {
                setUnlocked(false);
                setEditorOpen(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E2B] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#DC2626] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Lock
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-6 max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Database Setup Error / SQL Helper */}
        {(dbError || showSqlHelper) && (
          <div className="rounded-xl border border-[#D97706]/35 bg-[#FFFBEB] p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-base font-extrabold text-[#78350F]">
                    {dbError
                      ? 'Supabase Tables Need Setup'
                      : 'Supabase SQL Setup Script'}
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#92400E]">
                    {dbError
                      ? `Supabase returned: "${dbError}". Paste this SQL into your Supabase SQL Editor once to create the products table, weekly_specials table, and product-images bucket.`
                      : 'Run this script in Supabase SQL Editor if you ever need to recreate the tables, public storage bucket, or permissions.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#07170E] px-3.5 py-2 text-xs font-bold text-[#F5C518] hover:bg-[#113320] cursor-pointer"
                >
                  {copiedSql ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied SQL
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy SQL
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={loadAdminData}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#78350F]/25 bg-white px-3 py-2 text-xs font-bold text-[#78350F] hover:bg-[#FEF3C7] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
              </div>
            </div>

            {showSqlHelper && (
              <pre className="mt-4 max-h-64 overflow-auto rounded-lg bg-[#07170E] p-3.5 text-xs text-[#E3EFE7]">
                {SUPABASE_SETUP_SQL}
              </pre>
            )}
          </div>
        )}

        {/* Fallback Table Empty Prompt */}
        {!dbError && productsSource === 'fallback' && !isLoading && (
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#059669]/25 bg-[#ECFDF5] p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#064E3B]">
                Supabase Connected — Products Table Is Empty
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#065F46]">
                The storefront is currently displaying the 7 built-in fallback
                items. Click below to copy them into Supabase so you can edit
                items, upload photos, or toggle Sold Out.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSeedStarterItems}
              disabled={seeding}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#059669] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#047857] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {seeding ? 'Importing...' : 'Import Built-In Items'}
            </button>
          </div>
        )}

        {/* Feedback Alerts */}
        {statusNotice && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#059669]/30 bg-[#ECFDF5] px-4 py-3 text-sm font-medium text-[#065F46]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{statusNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              aria-label="Dismiss notice"
              className="text-[#065F46] hover:text-[#047857] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {errorNotice && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#C81E2B]/30 bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#991B1B]">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorNotice(null)}
              aria-label="Dismiss error"
              className="text-[#991B1B] hover:text-[#7F1D1D] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Workspace Navigation Tabs + Metrics */}
        <div className="flex flex-col gap-4 rounded-xl border border-[#0F1F16]/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-[#07170E] text-[#F5C518]'
                  : 'bg-[#F2F5F2] text-[#2A3F32] hover:bg-[#E4EBE4]'
              }`}
            >
              Products &amp; Stock
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('banner')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'banner'
                  ? 'bg-[#07170E] text-[#F5C518]'
                  : 'bg-[#F2F5F2] text-[#2A3F32] hover:bg-[#E4EBE4]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Fresh Arrival Banner
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#4A5D52] tabular-nums">
            <span>Total: {products.length}</span>
            <span className="text-[#059669]">In Stock: {inStockCount}</span>
            <span className="text-[#C81E2B]">Sold Out: {soldOutCount}</span>
          </div>
        </div>

        {/* TAB 1: PRODUCTS & STOCK */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            {/* Toolbar */}
            <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-sm">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5D52]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search items..."
                    aria-label="Search store items"
                    className="w-full rounded-lg border border-[#0F1F16]/15 bg-[#F7F8F6] py-2 pl-9 pr-3 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={openAddProduct}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#059669] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add New Item
                </button>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2 border-t border-[#0F1F16]/8 pt-3.5">
                <button
                  type="button"
                  onClick={() => setFilterCategory('all')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterCategory === 'all'
                      ? 'bg-[#07170E] text-[#F5C518]'
                      : 'bg-[#F2F5F2] text-[#2A3F32] hover:bg-[#E4EBE4]'
                  }`}
                >
                  All Aisles
                </button>
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFilterCategory(cat.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filterCategory === cat.id
                        ? 'bg-[#07170E] text-[#F5C518]'
                        : 'bg-[#F2F5F2] text-[#2A3F32] hover:bg-[#E4EBE4]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Add / Edit Form Panel */}
            {editorOpen && (
              <form
                onSubmit={handleSaveProduct}
                className="rounded-2xl border border-[#059669]/35 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex items-center justify-between border-b border-[#0F1F16]/10 pb-3">
                  <h2 className="font-display text-xl font-extrabold text-[#0F1F16]">
                    {editingId ? 'Edit Product' : 'Add New Store Product'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    aria-label="Close product form"
                    className="rounded-lg p-1.5 text-[#4A5D52] hover:bg-[#F2F5F2] cursor-pointer"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-5 grid gap-5 lg:grid-cols-12">
                  {/* Photo Upload Column */}
                  <div className="lg:col-span-4">
                    <span className="block text-xs font-bold text-[#0F1F16]">
                      Product Photo (Saved to Supabase Storage)
                    </span>
                    <div className="mt-2 aspect-[16/10] overflow-hidden rounded-xl border border-[#0F1F16]/15 bg-[#F2F5F2]">
                      {isSafeImageUrl(formState.imageUrl) ? (
                        <img
                          src={formState.imageUrl}
                          alt="Product preview"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-[#4A5D52]">
                          <Store className="mb-1.5 h-6 w-6 text-[#059669]" aria-hidden="true" />
                          <span className="text-xs font-medium">
                            No photo uploaded yet
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <label className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#07170E] px-3.5 py-2.5 text-xs font-bold text-[#F5C518] hover:bg-[#113320] transition-colors cursor-pointer">
                        <Camera className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {uploadingPhoto
                            ? 'Uploading...'
                            : 'Take / Upload Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingPhoto}
                          onChange={handleProductPhotoUpload}
                          className="sr-only"
                        />
                      </label>

                      {formState.imageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setFormState((prev) => ({ ...prev, imageUrl: '' }))
                          }
                          className="rounded-lg border border-[#0F1F16]/15 px-3 py-2 text-xs font-bold text-[#4A5D52] hover:bg-[#F2F5F2] cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Product Fields Column */}
                  <div className="space-y-4 lg:col-span-8">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="prod-category"
                          className="block text-xs font-bold text-[#0F1F16]"
                        >
                          Store Aisle / Category *
                        </label>
                        <select
                          id="prod-category"
                          value={formState.categoryId}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              categoryId: e.target.value as PillarId,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3 py-2.5 text-sm font-medium text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                        >
                          {PRODUCT_SECTIONS.map((sec) => (
                            <option key={sec.id} value={sec.id}>
                              {sec.creoleTitle} — {sec.englishTitle}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="prod-price"
                          className="block text-xs font-bold text-[#0F1F16]"
                        >
                          Price Label (Optional)
                        </label>
                        <input
                          id="prod-price"
                          type="text"
                          value={formState.priceText}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              priceText: e.target.value,
                            })
                          }
                          placeholder="e.g. $5.99 / lb or 2 for $3"
                          className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="prod-creole"
                          className="block text-xs font-bold text-[#0F1F16]"
                        >
                          Display / Creole Title *
                        </label>
                        <input
                          id="prod-creole"
                          type="text"
                          required
                          value={formState.creoleName}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              creoleName: e.target.value,
                            })
                          }
                          placeholder="e.g. Bannann Fre · Plátanos"
                          className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="prod-english"
                          className="block text-xs font-bold text-[#0F1F16]"
                        >
                          English / Spanish Subtitle *
                        </label>
                        <input
                          id="prod-english"
                          type="text"
                          required
                          value={formState.englishName}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              englishName: e.target.value,
                            })
                          }
                          placeholder="e.g. Fresh Green & Sweet Plantains"
                          className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="prod-aisle"
                          className="block text-xs font-bold text-[#0F1F16]"
                        >
                          Aisle Note
                        </label>
                        <input
                          id="prod-aisle"
                          type="text"
                          value={formState.aisleNote}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              aisleNote: e.target.value,
                            })
                          }
                          placeholder="e.g. Produce Table · Fresh Daily"
                          className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <span className="block text-xs font-bold text-[#0F1F16]">
                          Availability Status
                        </span>
                        <div className="mt-1 flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setFormState({ ...formState, inStock: true })
                            }
                            className={`flex-1 rounded-lg py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                              formState.inStock
                                ? 'bg-[#059669] text-white'
                                : 'bg-[#F2F5F2] text-[#2A3F32]'
                            }`}
                          >
                            In Stock
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setFormState({ ...formState, inStock: false })
                            }
                            className={`flex-1 rounded-lg py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                              !formState.inStock
                                ? 'bg-[#C81E2B] text-white'
                                : 'bg-[#F2F5F2] text-[#2A3F32]'
                            }`}
                          >
                            Sold Out
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="prod-desc"
                        className="block text-xs font-bold text-[#0F1F16]"
                      >
                        Description
                      </label>
                      <textarea
                        id="prod-desc"
                        rows={2}
                        value={formState.description}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            description: e.target.value,
                          })
                        }
                        placeholder="Short description of this item or cut..."
                        className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3 py-2 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditorOpen(false)}
                        className="rounded-lg border border-[#0F1F16]/15 px-4 py-2.5 text-xs font-bold text-[#374B3F] hover:bg-[#F2F5F2] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingProduct || uploadingPhoto}
                        className="rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#047857] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {savingProduct
                          ? 'Saving...'
                          : editingId
                            ? 'Save Changes'
                            : 'Publish Product'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* Product List */}
            {isLoading ? (
              <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-8 text-center text-sm text-[#4A5D52]">
                Loading live store inventory...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-[#0F1F16]/10 bg-white p-8 text-center">
                <p className="text-sm font-semibold text-[#0F1F16]">
                  No items match your search.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterCategory('all');
                  }}
                  className="mt-3 rounded-lg bg-[#07170E] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredProducts.map((item) => {
                  const isInStock = item.inStock !== false;
                  const isConfirmingDelete = confirmDeleteId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 rounded-xl border border-[#0F1F16]/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-[#0F1F16]/10 bg-[#F2F5F2]">
                          {isSafeImageUrl(item.imageUrl) ? (
                            <img
                              src={item.imageUrl}
                              alt={item.englishName}
                              referrerPolicy="no-referrer"
                              className={`h-full w-full object-cover ${
                                isInStock ? '' : 'opacity-50 grayscale'
                              }`}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[#059669]">
                              <Store className="h-5 w-5" aria-hidden="true" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5D52]">
                            <span className="font-bold uppercase tracking-wider text-[#059669]">
                              {item.categoryId}
                            </span>
                            {item.priceText && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-[#0F1F16] tabular-nums">
                                  {item.priceText}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="font-display truncate text-base font-extrabold text-[#0F1F16]">
                            {item.creoleName}
                          </h3>
                          <p className="truncate text-xs font-medium text-[#374B3F]">
                            {item.englishName}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 border-t border-[#0F1F16]/8 pt-3 sm:border-t-0 sm:pt-0 shrink-0">
                        <button
                          type="button"
                          disabled={togglingId === item.id}
                          onClick={() => handleToggleStock(item)}
                          className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isInStock
                              ? 'bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5]'
                              : 'bg-[#FEF2F2] text-[#C81E2B] hover:bg-[#FEE2E2]'
                          }`}
                        >
                          {togglingId === item.id
                            ? 'Saving...'
                            : isInStock
                              ? 'In Stock'
                              : 'Sold Out'}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditProduct(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F1F16]/15 bg-white px-3 py-2 text-xs font-bold text-[#0F1F16] hover:bg-[#F7F8F6] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>

                        {productsSource === 'supabase' && (
                          <>
                            {isConfirmingDelete ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(item.id)}
                                  className="rounded-lg bg-[#C81E2B] px-3 py-2 text-xs font-bold text-white hover:bg-[#DC2626] cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-lg border border-[#0F1F16]/15 px-2.5 py-2 text-xs font-bold text-[#4A5D52] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                aria-label={`Delete ${item.creoleName}`}
                                className="inline-flex items-center justify-center rounded-lg border border-[#0F1F16]/15 p-2 text-[#4A5D52] hover:border-[#C81E2B]/30 hover:text-[#C81E2B] cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: FRESH ARRIVAL / WEEKLY SPECIALS BANNER */}
        {activeTab === 'banner' && (
          <form
            onSubmit={handleSaveBanner}
            className="rounded-2xl border border-[#0F1F16]/10 bg-white p-5 shadow-xs sm:p-7"
          >
            <h2 className="font-display text-xl font-extrabold text-[#0F1F16]">
              Update Fresh Arrival &amp; Weekly Specials Banner
            </h2>
            <p className="mt-1 text-sm text-[#4A5D52]">
              Changes saved here appear immediately at the top of the Products
              page for every customer.
            </p>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="banner-badge"
                      className="block text-xs font-bold text-[#0F1F16]"
                    >
                      Banner Kicker
                    </label>
                    <input
                      id="banner-badge"
                      type="text"
                      value={bannerForm.badgeText}
                      onChange={(e) =>
                        setBannerForm({
                          ...bannerForm,
                          badgeText: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3.5 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="banner-updated"
                      className="block text-xs font-bold text-[#0F1F16]"
                    >
                      Freshness Label
                    </label>
                    <input
                      id="banner-updated"
                      type="text"
                      value={bannerForm.updatedLabel}
                      onChange={(e) =>
                        setBannerForm({
                          ...bannerForm,
                          updatedLabel: e.target.value,
                        })
                      }
                      placeholder="e.g. Fresh Arrival · Today"
                      className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3.5 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="banner-headline"
                    className="block text-xs font-bold text-[#0F1F16]"
                  >
                    Main Headline *
                  </label>
                  <input
                    id="banner-headline"
                    type="text"
                    required
                    value={bannerForm.headline}
                    onChange={(e) =>
                      setBannerForm({
                        ...bannerForm,
                        headline: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3.5 py-2.5 text-sm font-semibold text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="banner-subtitle"
                    className="block text-xs font-bold text-[#0F1F16]"
                  >
                    Creole &amp; Spanish Subtitle
                  </label>
                  <textarea
                    id="banner-subtitle"
                    rows={3}
                    value={bannerForm.creoleSubtitle}
                    onChange={(e) =>
                      setBannerForm({
                        ...bannerForm,
                        creoleSubtitle: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3.5 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="banner-highlights"
                    className="block text-xs font-bold text-[#0F1F16]"
                  >
                    Deal Highlights Line
                  </label>
                  <input
                    id="banner-highlights"
                    type="text"
                    value={bannerForm.highlights}
                    onChange={(e) =>
                      setBannerForm({
                        ...bannerForm,
                        highlights: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3.5 py-2.5 text-sm text-[#0F1F16] focus:border-[#059669] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="lg:col-span-4">
                <span className="block text-xs font-bold text-[#0F1F16]">
                  Fresh Arrival Feature Photo
                </span>
                <div className="mt-2 aspect-[4/3] overflow-hidden rounded-xl border border-[#0F1F16]/15 bg-[#F2F5F2]">
                  <img
                    src={
                      isSafeImageUrl(bannerForm.imageUrl)
                        ? bannerForm.imageUrl
                        : '/assets/karibe/inside-spices-oils.jpg'
                    }
                    alt="Fresh arrival banner preview"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>

                <label className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#07170E] px-4 py-2.5 text-xs font-bold text-[#F5C518] hover:bg-[#113320] transition-colors cursor-pointer">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {uploadingBannerPhoto
                      ? 'Uploading Photo...'
                      : 'Upload New Banner Photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingBannerPhoto}
                    onChange={handleBannerPhotoUpload}
                    className="sr-only"
                  />
                </label>

                <button
                  type="submit"
                  disabled={savingBanner || uploadingBannerPhoto}
                  className="mt-3 w-full rounded-lg bg-[#059669] px-5 py-3 text-sm font-bold text-white hover:bg-[#047857] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingBanner
                    ? 'Publishing...'
                    : 'Save Fresh Arrival Banner'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
