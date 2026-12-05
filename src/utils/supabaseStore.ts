import {
  DEFAULT_WEEKLY_SPECIAL,
  PRODUCT_SECTIONS,
} from '../data/storeData';
import {
  isSafeImageUrl,
  PRODUCT_IMAGES_BUCKET,
  supabase,
} from '../lib/supabase';
import {
  PillarId,
  ProductItem,
  SupabaseProductRow,
  SupabaseWeeklySpecialRow,
  WeeklySpecial,
} from '../types/store';

export const PRODUCT_DEFAULT_IMAGES: Record<string, string> = {
  'meat-goat': '/assets/karibe/pillar-meats.jpg',
  'meat-oxtail': '/assets/karibe/store-meats.jpg',
  'grocery-rice': '/assets/karibe/inside-beans-grains.jpg',
  'grocery-seasoning': '/assets/karibe/pillar-groceries.jpg',
  'grocery-coconut-oil': '/assets/karibe/inside-spices-oils.jpg',
  'produce-plantains': '/assets/karibe/store-produce.jpg',
  'produce-peppers': '/assets/karibe/pillar-produce.jpg',
};

export const VALID_CATEGORIES: PillarId[] = [
  'meats',
  'groceries',
  'produce',
  'deals',
  'drinks',
];

const EXPECTED_ADMIN_PIN_HASH =
  '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';

export async function verifyAdminPin(pin: string): Promise<boolean> {
  const normalized = pin.trim();
  if (!normalized) return false;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return hex === EXPECTED_ADMIN_PIN_HASH;
  }
  return false;
}

export function getFallbackPicturedProducts(): ProductItem[] {
  let order = 1;
  return PRODUCT_SECTIONS.flatMap((section) =>
    section.items
      .filter((item) => Boolean(PRODUCT_DEFAULT_IMAGES[item.id]))
      .map((item) => ({
        ...item,
        imageUrl: PRODUCT_DEFAULT_IMAGES[item.id],
        inStock: true,
        priceText: '',
        sortOrder: order++,
      }))
  );
}

function normalizeCategory(raw: string): PillarId {
  return VALID_CATEGORIES.includes(raw as PillarId)
    ? (raw as PillarId)
    : 'groceries';
}

function mapRowToProduct(row: SupabaseProductRow): ProductItem {
  const slugOrId = row.slug || row.id;
  const candidateImage = isSafeImageUrl(row.image_url)
    ? row.image_url.trim()
    : PRODUCT_DEFAULT_IMAGES[slugOrId] ?? '';

  return {
    id: row.id,
    categoryId: normalizeCategory(row.category_id),
    creoleName: row.creole_name,
    englishName: row.english_name,
    description: row.description || '',
    aisleNote: row.aisle_note || '',
    placeholderLabel: row.english_name || row.creole_name,
    priceText: row.price_text || '',
    imageUrl: candidateImage,
    inStock: row.in_stock ?? true,
    sortOrder: row.sort_order ?? 0,
  };
}

export async function fetchLiveProducts(): Promise<{
  items: ProductItem[];
  source: 'supabase' | 'fallback';
  error?: string;
}> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      return {
        items: getFallbackPicturedProducts(),
        source: 'fallback',
        error: error.message,
      };
    }

    if (!data || data.length === 0) {
      return {
        items: getFallbackPicturedProducts(),
        source: 'fallback',
      };
    }

    return {
      items: (data as SupabaseProductRow[]).map(mapRowToProduct),
      source: 'supabase',
    };
  } catch (err) {
    return {
      items: getFallbackPicturedProducts(),
      source: 'fallback',
      error: err instanceof Error ? err.message : 'Unable to reach Supabase',
    };
  }
}

export async function fetchLiveWeeklySpecial(): Promise<{
  special: WeeklySpecial;
  source: 'supabase' | 'fallback';
  error?: string;
}> {
  try {
    const { data, error } = await supabase
      .from('weekly_specials')
      .select('*')
      .eq('is_active', true)
      .order('updated_at', { ascending: false })
      .limit(1);

    if (error) {
      return {
        special: {
          ...DEFAULT_WEEKLY_SPECIAL,
          imageUrl: '/assets/karibe/inside-spices-oils.jpg',
        },
        source: 'fallback',
        error: error.message,
      };
    }

    const row = (data as SupabaseWeeklySpecialRow[] | null)?.[0];
    if (!row) {
      return {
        special: {
          ...DEFAULT_WEEKLY_SPECIAL,
          imageUrl: '/assets/karibe/inside-spices-oils.jpg',
        },
        source: 'fallback',
      };
    }

    return {
      special: {
        badgeText: row.badge_text || DEFAULT_WEEKLY_SPECIAL.badgeText,
        headline: row.headline || DEFAULT_WEEKLY_SPECIAL.headline,
        creoleSubtitle: row.creole_subtitle || '',
        highlights: row.highlights || '',
        updatedLabel: row.updated_label || DEFAULT_WEEKLY_SPECIAL.updatedLabel,
        imageUrl: isSafeImageUrl(row.image_url)
          ? row.image_url
          : '/assets/karibe/inside-spices-oils.jpg',
      },
      source: 'supabase',
    };
  } catch (err) {
    return {
      special: {
        ...DEFAULT_WEEKLY_SPECIAL,
        imageUrl: '/assets/karibe/inside-spices-oils.jpg',
      },
      source: 'fallback',
      error: err instanceof Error ? err.message : 'Unable to reach Supabase',
    };
  }
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

async function prepareUploadBlob(
  file: File
): Promise<{ blob: Blob; contentType: string; ext: string }> {
  const mime = file.type.toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
    throw new Error('Please choose a JPG, PNG, WebP, or GIF image file.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Image must be smaller than 12 MB.');
  }

  // Keep GIF or smaller files untouched
  if (mime === 'image/gif' || file.size <= 1_400_000) {
    const ext =
      mime === 'image/png'
        ? 'png'
        : mime === 'image/webp'
          ? 'webp'
          : mime === 'image/gif'
            ? 'gif'
            : 'jpg';
    return { blob: file, contentType: mime, ext };
  }

  // Resize large phone camera photos cleanly to max 1600px JPEG for quick uploads
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(objectUrl);
        resolve({ blob: file, contentType: mime, ext: 'jpg' });
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (result) => {
          URL.revokeObjectURL(objectUrl);
          if (result) {
            resolve({
              blob: result,
              contentType: 'image/jpeg',
              ext: 'jpg',
            });
          } else {
            resolve({ blob: file, contentType: mime, ext: 'jpg' });
          }
        },
        'image/jpeg',
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ blob: file, contentType: mime, ext: 'jpg' });
    };
    img.src = objectUrl;
  });
}

export async function uploadProductImageToBucket(
  file: File,
  folder: 'products' | 'banners' = 'products'
): Promise<string> {
  const { blob, contentType, ext } = await prepareUploadBlob(file);
  const baseName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'karibe-item';

  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const objectPath = `${folder}/${uniqueSuffix}-${baseName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(objectPath, blob, {
      contentType,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(objectPath);

  if (!data?.publicUrl || !isSafeImageUrl(data.publicUrl)) {
    throw new Error('Uploaded file did not return a valid public URL.');
  }

  return data.publicUrl;
}

export interface ProductUpsertPayload {
  categoryId: PillarId;
  creoleName: string;
  englishName: string;
  description: string;
  aisleNote: string;
  priceText: string;
  imageUrl: string;
  inStock: boolean;
  sortOrder?: number;
}

export async function createProductInSupabase(
  payload: ProductUpsertPayload
): Promise<ProductItem> {
  const row = {
    category_id: normalizeCategory(payload.categoryId),
    creole_name: payload.creoleName.trim(),
    english_name: payload.englishName.trim(),
    description: payload.description.trim(),
    aisle_note: payload.aisleNote.trim(),
    price_text: payload.priceText.trim(),
    image_url: isSafeImageUrl(payload.imageUrl) ? payload.imageUrl.trim() : '',
    in_stock: payload.inStock,
    sort_order: payload.sortOrder ?? 100,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('products')
    .insert(row)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to add product.');
  }

  return mapRowToProduct(data as SupabaseProductRow);
}

export async function updateProductInSupabase(
  id: string,
  payload: ProductUpsertPayload
): Promise<ProductItem> {
  const row = {
    category_id: normalizeCategory(payload.categoryId),
    creole_name: payload.creoleName.trim(),
    english_name: payload.englishName.trim(),
    description: payload.description.trim(),
    aisle_note: payload.aisleNote.trim(),
    price_text: payload.priceText.trim(),
    image_url: isSafeImageUrl(payload.imageUrl) ? payload.imageUrl.trim() : '',
    in_stock: payload.inStock,
    sort_order: payload.sortOrder ?? 100,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('products')
    .update(row)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to update product.');
  }

  return mapRowToProduct(data as SupabaseProductRow);
}

export async function toggleProductStockInSupabase(
  id: string,
  inStock: boolean
): Promise<void> {
  const { error } = await supabase
    .from('products')
    .update({ in_stock: inStock, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteProductInSupabase(id: string): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) {
    throw new Error(error.message);
  }
}

export async function seedFallbackProductsToSupabase(): Promise<ProductItem[]> {
  const defaults = getFallbackPicturedProducts();
  const rows = defaults.map((item, idx) => ({
    slug: item.id,
    category_id: item.categoryId,
    creole_name: item.creoleName,
    english_name: item.englishName,
    description: item.description,
    aisle_note: item.aisleNote,
    price_text: item.priceText ?? '',
    image_url: item.imageUrl ?? '',
    in_stock: true,
    sort_order: idx + 1,
  }));

  const { data, error } = await supabase
    .from('products')
    .upsert(rows, { onConflict: 'slug' })
    .select('*');

  if (error) {
    throw new Error(error.message);
  }

  return ((data as SupabaseProductRow[] | null) ?? []).map(mapRowToProduct);
}

export async function saveWeeklySpecialInSupabase(
  special: WeeklySpecial
): Promise<WeeklySpecial> {
  const row = {
    id: 'fresh-arrival',
    badge_text: special.badgeText.trim(),
    headline: special.headline.trim(),
    creole_subtitle: special.creoleSubtitle.trim(),
    highlights: special.highlights.trim(),
    updated_label: special.updatedLabel.trim() || 'Fresh Arrival',
    image_url: isSafeImageUrl(special.imageUrl)
      ? (special.imageUrl ?? '').trim()
      : '/assets/karibe/inside-spices-oils.jpg',
    is_active: true,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('weekly_specials')
    .upsert(row, { onConflict: 'id' })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to update Fresh Arrival banner.');
  }

  const saved = data as SupabaseWeeklySpecialRow;
  return {
    badgeText: saved.badge_text,
    headline: saved.headline,
    creoleSubtitle: saved.creole_subtitle,
    highlights: saved.highlights,
    updatedLabel: saved.updated_label,
    imageUrl: saved.image_url,
  };
}

export const SUPABASE_SETUP_SQL = `-- 1. Create the live products catalog table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  category_id text not null check (category_id in ('meats', 'groceries', 'produce', 'deals', 'drinks')),
  creole_name text not null,
  english_name text not null,
  description text not null default '',
  aisle_note text not null default '',
  price_text text not null default '',
  image_url text not null default '',
  in_stock boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Create the Fresh Arrival / Weekly Specials banner table
create table if not exists public.weekly_specials (
  id text primary key default 'fresh-arrival',
  badge_text text not null default 'Weekly Specials · Nouvo Pwodwi · Especiales',
  headline text not null,
  creole_subtitle text not null default '',
  highlights text not null default '',
  updated_label text not null default 'Fresh Arrival',
  image_url text not null default '/assets/karibe/inside-spices-oils.jpg',
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 3. Enable Row Level Security (RLS) & policies for storefront + admin portal
alter table public.products enable row level security;
alter table public.weekly_specials enable row level security;

drop policy if exists "Public read products" on public.products;
create policy "Public read products"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "Store admin write products" on public.products;
create policy "Store admin write products"
  on public.products for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Public read weekly specials" on public.weekly_specials;
create policy "Public read weekly specials"
  on public.weekly_specials for select
  to anon, authenticated
  using (true);

drop policy if exists "Store admin write weekly specials" on public.weekly_specials;
create policy "Store admin write weekly specials"
  on public.weekly_specials for all
  to anon, authenticated
  using (true)
  with check (true);

-- 4. Create the public product-images Storage bucket & access policies
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public view product images" on storage.objects;
create policy "Public view product images"
  on storage.objects for select
  to public
  using (bucket_id = 'product-images');

drop policy if exists "Store admin upload product images" on storage.objects;
create policy "Store admin upload product images"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "Store admin update product images" on storage.objects;
create policy "Store admin update product images"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'product-images')
  with check (bucket_id = 'product-images');

drop policy if exists "Store admin delete product images" on storage.objects;
create policy "Store admin delete product images"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'product-images');`;
