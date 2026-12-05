export type PageRoute = 'home' | 'products' | 'about' | 'contact' | 'admin';

export type PillarId =
  | 'meats'
  | 'groceries'
  | 'produce'
  | 'deals'
  | 'drinks';

export interface StorePillar {
  id: Exclude<PillarId, 'drinks'>;
  creoleTitle: string;
  englishTitle: string;
  description: string;
  creoleNote: string;
  accentHex: string;
  accentBgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  highlights: string[];
}

export interface ProductItem {
  id: string;
  categoryId: PillarId;
  creoleName: string;
  englishName: string;
  description: string;
  aisleNote: string;
  placeholderLabel: string;
  priceText?: string;
  imageUrl?: string;
  inStock?: boolean;
  sortOrder?: number;
}

export interface ProductSection {
  id: PillarId;
  creoleTitle: string;
  englishTitle: string;
  subtitle: string;
  accentHex: string;
  accentBarClass: string;
  accentTextClass: string;
  items: ProductItem[];
}

export interface WeeklySpecial {
  badgeText: string;
  headline: string;
  creoleSubtitle: string;
  highlights: string;
  updatedLabel: string;
  imageUrl?: string;
}

export interface SupabaseProductRow {
  id: string;
  slug: string | null;
  category_id: string;
  creole_name: string;
  english_name: string;
  description: string;
  aisle_note: string;
  price_text: string;
  image_url: string;
  in_stock: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseWeeklySpecialRow {
  id: string;
  badge_text: string;
  headline: string;
  creole_subtitle: string;
  highlights: string;
  updated_label: string;
  image_url: string;
  is_active: boolean;
  updated_at?: string;
}

