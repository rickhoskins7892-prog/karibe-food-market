export type PageRoute = 'home' | 'products' | 'about' | 'contact';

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
}
