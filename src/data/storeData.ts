import { ProductSection, StorePillar, WeeklySpecial } from '../types/store';

export const STORE_INFO = {
  name: 'Karibe Food Market',
  taglineCreole: 'Premye Haitian Caribbean Store nan Bradenton!',
  subheadlineCreole: 'Gou Karayib la toupre lakay ou!',
  subheadlineEnglish: 'The taste of the Caribbean right near your home!',
  subheadlineSpanish: '¡El sabor del Caribe cerca de tu hogar!',
  ctaCreole: 'Vini Dekouvri!',
  ctaEnglish: 'Come discover authentic Caribbean flavors in Bradenton.',
  addressLine: '1719 9th St W',
  cityStateZip: 'Bradenton, FL 34205',
  fullAddress: '1719 9th St W, Bradenton, FL 34205',
  phoneDisplay: '(941) 761-4641',
  phoneHref: 'tel:+19417614641',
  hoursDisplay: 'Open Daily · Until 9:30 PM',
  hoursFull: 'Monday – Sunday: 8:00 AM – 9:30 PM',
  directionsHref:
    'https://www.google.com/maps/dir/?api=1&destination=1719+9th+St+W,+Bradenton,+FL+34205',
  mapsSearchHref:
    'https://www.google.com/maps/search/?api=1&query=1719+9th+St+W,+Bradenton,+FL+34205',
};

export const STORE_PILLARS: StorePillar[] = [
  {
    id: 'meats',
    creoleTitle: 'Tout Kalite Vyann',
    englishTitle: 'All Kinds of Meats',
    description:
      'Fresh cuts prepared the Caribbean way — goat meat, oxtail, beef, whole & cut poultry, pork shoulder for griot, and smoked seafood.',
    creoleNote: 'Vyann fre chak jou pou bon manje lakay.',
    accentHex: '#C81E2B',
    accentBgClass: 'bg-[#C81E2B]',
    accentTextClass: 'text-[#C81E2B]',
    accentBorderClass: 'border-[#C81E2B]/25',
    highlights: ['Fresh Goat (Kabrit)', 'Oxtail & Beef', 'Poultry & Griot Cuts'],
  },
  {
    id: 'groceries',
    creoleTitle: 'Tout Kalite Pwodwi Alimantè',
    englishTitle: 'All Kinds of Groceries',
    description:
      'Imported Haitian & Caribbean pantry staples including jasmine and parboiled rice, dried beans, Maggi, Goya, coconut milk, and spices.',
    creoleNote: 'Diri, pwa, epis ak pwodwi natif natal.',
    accentHex: '#D97706',
    accentBgClass: 'bg-[#D97706]',
    accentTextClass: 'text-[#B45309]',
    accentBorderClass: 'border-[#D97706]/25',
    highlights: ['Rice & Beans', 'Maggi & Epis', 'Goya & Coconut Milk'],
  },
  {
    id: 'produce',
    creoleTitle: 'Fri ak Legim',
    englishTitle: 'Fruits & Vegetables',
    description:
      'Crisp green and sweet plantains, yellow and white yams, Scotch bonnet peppers, avocados, breadfruit, and seasonal tropical fruits.',
    creoleNote: 'Bannann, yanm, piman ak fri tropikal fre.',
    accentHex: '#059669',
    accentBgClass: 'bg-[#059669]',
    accentTextClass: 'text-[#047857]',
    accentBorderClass: 'border-[#059669]/25',
    highlights: ['Plantains (Bannann)', 'Yams & Malanga', 'Scotch Bonnet & Tropical Fruit'],
  },
  {
    id: 'deals',
    creoleTitle: 'Nou Gen Pi Bon Pri',
    englishTitle: 'We Have the Best Prices',
    description:
      'Honest everyday low prices, family-size rice and oil bundles, and weekly community specials designed for Bradenton households.',
    creoleNote: 'Bon pri chak jou pou tout fanmi an.',
    accentHex: '#0E7490',
    accentBgClass: 'bg-[#0E7490]',
    accentTextClass: 'text-[#0E7490]',
    accentBorderClass: 'border-[#0E7490]/25',
    highlights: ['Family Value Packs', 'Weekly Specials', 'Everyday Low Prices'],
  },
];

export const DEFAULT_WEEKLY_SPECIAL: WeeklySpecial = {
  badgeText: 'Weekly Specials · Nouvo Pwodwi · Especiales',
  headline: 'Fresh Limes 10 for $1.99, Avocados $1.00 & Fresh Spices In Stock!',
  creoleSubtitle:
    'Sitwon 10 pou $1.99, zaboka $1.00 — ¡Limones 10 por $1.99 y aguacates a $1.00! Kanèl ak jiwòf, mayi moulen, pwa ak lwil pou kwit manje nan 1719 9th St W!',
  highlights:
    'Limes / Limones 10 for $1.99 · Avocados / Aguacates $1.00 · Whole Cinnamon (Canela) & Cloves · Cornmeal, Beans & Cooking Oils',
  updatedLabel: 'In-Store Specials',
};

export const PRODUCT_SECTIONS: ProductSection[] = [
  {
    id: 'meats',
    creoleTitle: 'Tout Kalite Vyann',
    englishTitle: 'All Kinds of Meats & Seafood',
    subtitle:
      'Fresh-cut meats, poultry, and traditional Haitian & Latin Caribbean cuts ready for Sunday soup joumou, griot, sancocho, or chivo guisado.',
    accentHex: '#C81E2B',
    accentBarClass: 'bg-[#C81E2B]',
    accentTextClass: 'text-[#C81E2B]',
    items: [
      {
        id: 'meat-goat',
        categoryId: 'meats',
        creoleName: 'Vyann Kabrit Fre & Poul · Chivo y Pollo',
        englishName: 'Fresh Goat, Beef & Poultry Cuts',
        description:
          'Tender cuts ready for kabrit nan sòs, chivo guisado, griot, slow braises, and weekend family meals.',
        aisleNote: 'Butcher Counter · Carnicería · Fresh Daily',
        placeholderLabel: 'Fresh Meats & Poultry Photo',
      },
      {
        id: 'meat-oxtail',
        categoryId: 'meats',
        creoleName: 'Ke Bèf & Vyann Bèf · Rabo de Res',
        englishName: 'Butcher Meat Case · Oxtail, Beef & Stew Cuts',
        description:
          'Freshly packed beef cuts, oxtail (rabo encendido), and sancocho soup meats stocked daily in our refrigerated meat case.',
        aisleNote: 'Meat Case · Fresh Daily',
        placeholderLabel: 'Butcher Meat Case Photo',
      },
      {
        id: 'meat-pork-poultry',
        categoryId: 'meats',
        creoleName: 'Poul & Vyann Kochon (Griyò)',
        englishName: 'Pork Shoulder for Griot & Fresh Poultry',
        description:
          'Bone-in pork shoulder cubes, whole chickens, drumsticks, and seasoned leg quarters.',
        aisleNote: 'Poultry & Pork Case',
        placeholderLabel: 'Upload Poultry & Griot Cuts Photo',
      },
      {
        id: 'meat-seafood',
        categoryId: 'meats',
        creoleName: 'Aransò, Lanmori & Pwason',
        englishName: 'Smoked Herring, Salted Cod & Whole Fish',
        description:
          'Authentic cured smoked herring (aransò), salted codfish (lanmori), and frozen snapper.',
        aisleNote: 'Seafood & Cured Fish',
        placeholderLabel: 'Upload Smoked Herring & Fish Photo',
      },
    ],
  },
  {
    id: 'groceries',
    creoleTitle: 'Tout Kalite Pwodwi Alimantè',
    englishTitle: 'Haitian, Latin & Caribbean Groceries',
    subtitle:
      'Authentic pantry essentials imported for Haitian, Dominican, Cuban, Puerto Rican, Jamaican, and West Indian kitchens.',
    accentHex: '#D97706',
    accentBarClass: 'bg-[#D97706]',
    accentTextClass: 'text-[#B45309]',
    items: [
      {
        id: 'grocery-rice',
        categoryId: 'groceries',
        creoleName: 'Mayi Moulen, Diri ak Pwa · Arroz y Habichuelas',
        englishName: 'Bulk Cornmeal, Rice, Black Beans & Island Snacks',
        description:
          'Well-stocked shelves of Haitian cornmeal (mayi moulen), bagged rice, dried black and red beans (habichuelas), sauces, and traditional snacks.',
        aisleNote: 'Main Grocery Aisle · Bulk & Bagged',
        placeholderLabel: 'Cornmeal, Beans & Grocery Aisle Photo',
      },
      {
        id: 'grocery-beans',
        categoryId: 'groceries',
        creoleName: 'Pwa Wouj, Pwa Nwa & Pwa Kongo',
        englishName: 'Red Kidney, Black & Pigeon Peas',
        description:
          'Dry bagged beans and canned Goya beans for classic sòs pwa and diri ak pwa.',
        aisleNote: 'Aisle 1 · Beans & Legumes',
        placeholderLabel: 'Upload Beans & Canned Goods Photo',
      },
      {
        id: 'grocery-seasoning',
        categoryId: 'groceries',
        creoleName: 'Maggi, Goya, Sazón, Lèt Kokoye & Epis',
        englishName: 'Maggi, Goya Sazón & Adobo, Coconut Milk & Seasonings',
        description:
          'Imported Haitian and Latin pantry staples including Maggi bouillon, Goya Sazón and Adobo, sofrito bases, coconut milk, and sauces.',
        aisleNote: 'Grocery Aisles · Sabores del Caribe',
        placeholderLabel: 'Caribbean Pantry Staples Photo',
      },
      {
        id: 'grocery-coconut-oil',
        categoryId: 'groceries',
        creoleName: 'Kanèl, Jiwòf, Epis & Lwil · Canela y Aceites',
        englishName: 'Whole Cinnamon, Cloves, Spices & Cooking Oils',
        description:
          'Packaged whole cinnamon sticks (canela), cloves, orégano, bulk spice jars, cooking oils, and fresh limes (10 for $1.99) right up front.',
        aisleNote: 'Spice Endcap & Cooking Oils',
        placeholderLabel: 'Spices & Cooking Oils Photo',
      },
    ],
  },
  {
    id: 'produce',
    creoleTitle: 'Fri ak Legim',
    englishTitle: 'Fresh Tropical Fruits & Vegetables',
    subtitle:
      'Hand-picked tropical produce delivered frequently so your plantains, roots, and herbs are always vibrant.',
    accentHex: '#059669',
    accentBarClass: 'bg-[#059669]',
    accentTextClass: 'text-[#047857]',
    items: [
      {
        id: 'produce-plantains',
        categoryId: 'produce',
        creoleName: 'Bannann, Anana ak Fri · Plátanos y Piña',
        englishName: 'Fresh Plantains, Pineapples & Tropical Fruits',
        description:
          'Fresh green & sweet plantains (plátanos verdes y maduros for tostones or bannann peze), pineapples, citrus, and seasonal tropical fruits.',
        aisleNote: 'Produce Table · Frutas Frescas',
        placeholderLabel: 'Tropical Fruit Display Photo',
      },
      {
        id: 'produce-roots',
        categoryId: 'produce',
        creoleName: 'Yanm, Malanga, Patat & Manyòk',
        englishName: 'Yellow Yams, Malanga, Sweet Potatoes & Yuca',
        description:
          'Hearty Caribbean root vegetables, pumpkin (joumou), and chayote (mirliton).',
        aisleNote: 'Produce Section · Roots',
        placeholderLabel: 'Upload Yams & Root Vegetables Photo',
      },
      {
        id: 'produce-peppers',
        categoryId: 'produce',
        creoleName: 'Piman, Pwavon, Tomat · Ajíes y Vegetales',
        englishName: 'Peppers, Tomatoes, Cilantro & Fresh Vegetables',
        description:
          'Crisp sweet & spicy peppers (ajíes), tomatoes, cilantro, carrots, cucumbers, and everyday produce for cooking.',
        aisleNote: 'Produce Cooler · Fresh Daily',
        placeholderLabel: 'Fresh Vegetables Photo',
      },
      {
        id: 'produce-fruits',
        categoryId: 'produce',
        creoleName: 'Zaboka, Mango, Lam Veritab & Sitwon',
        englishName: 'Caribbean Avocados, Mangoes, Breadfruit & Limes',
        description:
          'Creamy tropical avocados, sweet seasonal mangoes, fresh sour oranges, and key limes.',
        aisleNote: 'Tropical Fruit Display',
        placeholderLabel: 'Upload Tropical Fruits Photo',
      },
    ],
  },
  {
    id: 'deals',
    creoleTitle: 'Nou Gen Pi Bon Pri',
    englishTitle: 'Best Prices & Family Value Deals',
    subtitle:
      'Everyday community savings on bulk staples and multi-item family packs across the store.',
    accentHex: '#0E7490',
    accentBarClass: 'bg-[#0E7490]',
    accentTextClass: 'text-[#0E7490]',
    items: [
      {
        id: 'deal-rice-bags',
        categoryId: 'deals',
        creoleName: 'Gwo Sak Diri 25 lb ak 50 lb',
        englishName: '25 lb & 50 lb Family Bulk Rice Bags',
        description:
          'Stock the kitchen for less with large-format jasmine and parboiled rice sacks.',
        aisleNote: 'Bulk Value Aisle · Everyday Low Price',
        placeholderLabel: 'Upload Bulk Rice Bags Photo',
      },
      {
        id: 'deal-cooking-bundles',
        categoryId: 'deals',
        creoleName: 'Galon Lwil & Bwat Sòs Tomat',
        englishName: 'Family Oil Jugs & Multi-Pack Pantry Cases',
        description:
          'Value gallons of vegetable and corn oil, multi-pack tomato paste, and bulk seasoning tubs.',
        aisleNote: 'Value Center · Case Savings',
        placeholderLabel: 'Upload Cooking Oil & Bulk Deals Photo',
      },
      {
        id: 'deal-produce-crates',
        categoryId: 'deals',
        creoleName: 'Pakè Bannann ak Yanm Semèn nan',
        englishName: 'Weekly Produce & Root Value Bundles',
        description:
          'Multi-pound specials on green plantains, yams, limes, and onions every week.',
        aisleNote: 'Produce Specials',
        placeholderLabel: 'Upload Weekly Produce Specials Photo',
      },
      {
        id: 'deal-meat-packs',
        categoryId: 'deals',
        creoleName: 'Pakè Vyann pou Tout Fanmi an',
        englishName: 'Weekend Family Meat & Poultry Packs',
        description:
          'Generous family-tray pricing on chicken leg quarters, pork cuts, and stew meats.',
        aisleNote: 'Butcher Specials',
        placeholderLabel: 'Upload Family Meat Packs Photo',
      },
    ],
  },
  {
    id: 'drinks',
    creoleTitle: 'Bwason ak Ji Karayib',
    englishTitle: 'Caribbean Drinks & Juices',
    subtitle:
      'Ice-cold island sodas, rich malt beverages, and tropical fruit nectars straight from the cooler.',
    accentHex: '#10B981',
    accentBarClass: 'bg-[#10B981]',
    accentTextClass: 'text-[#047857]',
    items: [
      {
        id: 'drink-malta',
        categoryId: 'drinks',
        creoleName: 'Malta, Vitamalt & Malta India',
        englishName: 'Classic Caribbean Malta & Malt Drinks',
        description:
          'Cold single bottles and 6-packs of Malta India, Vitamalt, and non-alcoholic island malts.',
        aisleNote: 'Beverage Cooler · Singles & 6-Packs',
        placeholderLabel: 'Upload Malta Bottles Photo',
      },
      {
        id: 'drink-sodas',
        categoryId: 'drinks',
        creoleName: 'Cola Couronne, Cola Lacaye & Ting',
        englishName: 'Haitian Fruit Champagne & Island Sodas',
        description:
          'Sweet Haitian Cola Couronne, Cola Lacaye, Jamaican Ting grapefruit soda, and ginger beer.',
        aisleNote: 'Cold Drink Cooler',
        placeholderLabel: 'Upload Caribbean Sodas Photo',
      },
      {
        id: 'drink-juices',
        categoryId: 'drinks',
        creoleName: 'Ji Mango, Gwayav ak Grenadia',
        englishName: 'Tropical Mango, Guava & Passion Fruit Juices',
        description:
          'Refreshing tropical fruit nectars, soursop (kowosòl), tamarind, and guava juices.',
        aisleNote: 'Aisle 4 · Juices & Nectars',
        placeholderLabel: 'Upload Tropical Juices Photo',
      },
      {
        id: 'drink-coconut-sorrel',
        categoryId: 'drinks',
        creoleName: 'Dlo Kokoye, Ji Jenjanm & Sorrel',
        englishName: 'Pure Coconut Water, Ginger & Sorrel Drinks',
        description:
          'Chilled coconut water with pulp, spiced hibiscus sorrel, and bold Caribbean ginger drinks.',
        aisleNote: 'Grab-and-Go Cooler',
        placeholderLabel: 'Upload Coconut Water & Sorrel Photo',
      },
    ],
  },
];
