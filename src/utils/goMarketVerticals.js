/**
 * Shared Go Market vertical configuration, category type mapping,
 * and smart product-form helpers (pricing, auto-SEO, image URL check).
 *
 * NOTE: `categoryType` values MUST match GoMarketCategory model enum
 * (sonuserver/models/goMarketCategory.model.js) — underscores, NOT hyphens!
 */

export const GO_MARKET_SHOP_ROLES = [
  'GROCERY_SELLER',
  'FASHION_SELLER',
  'ELECTRONICS_SELLER',
  'MEDICAL_SELLER',
  'BEAUTY_SELLER',
  'HOME_KITCHEN_SELLER',
  'GIFTS_TOYS_SELLER',
  'BOOKS_STATIONERY_SELLER',
  'JEWELLERY_SELLER',
  'HARDWARE_SELLER',
  'AUTOMOBILE_SELLER',
];

export const LEGACY_UNITS = [
  { value: 'piece', label: 'Per Piece' },
  { value: 'kg', label: 'Per Kg' },
  { value: 'g', label: 'Per Gram' },
  { value: 'L', label: 'Per Litre' },
  { value: 'ml', label: 'Per ml' },
  { value: 'dozen', label: 'Per Dozen' },
  { value: 'pack', label: 'Per Pack' },
  { value: 'bundle', label: 'Per Bundle' },
];

export const GO_MARKET_VERTICALS = {
  GROCERY_SELLER: {
    role: 'GROCERY_SELLER',
    categoryType: 'grocery',
    theme: 'green',
    accent: '#059669',
    accent2: '#0ea5e9',
    heroGradient: 'linear-gradient(120deg, #059669 0%, #10b981 42%, #0ea5e9 78%, #14b8a6 100%)',
    badge: 'Grocery Seller',
    label: 'grocery',
    addTitle: 'Add Grocery Product',
    editTitle: 'Edit Grocery Product',
    addSub: 'Listed in your Go Market grocery store. Changes go live instantly.',
    editSub: 'Update freshness, pricing, stock and photos for your grocery store.',
    shopFallback: 'My Grocery Shop',
    namePlaceholder: 'e.g. Fresh Tomatoes, Amul Milk 1L',
    descPlaceholder: 'Freshness, origin, weight details, storage tips…',
    typePlaceholder: 'Organic, Farm Fresh, Daily Essentials…',
    seoPh: {
      searchKeywords: 'tomato, fresh tomato, red tomato, daily grocery',
      tags: 'organic, fresh, local, daily',
      keywords: 'grocery, vegetables, fresh produce, go market',
      seoDescription: 'Short description for search engines (150-160 characters)',
      attributes: 'brand: Amul\norigin: India\nstorage: refrigerated',
    },
    units: LEGACY_UNITS,
  },
  FASHION_SELLER: {
    role: 'FASHION_SELLER',
    categoryType: 'fashion',
    theme: 'green',
    accent: '#db2777',
    accent2: '#8b5cf6',
    heroGradient: 'linear-gradient(120deg, #be185d 0%, #ec4899 42%, #8b5cf6 78%, #6366f1 100%)',
    badge: 'Fashion Seller',
    label: 'fashion',
    addTitle: 'Add Fashion Product',
    editTitle: 'Edit Fashion Product',
    addSub: 'List apparel, footwear or accessories in your Go Market fashion store.',
    editSub: 'Update fabric, sizes, pricing and photos for your fashion listing.',
    shopFallback: 'My Fashion Store',
    namePlaceholder: 'e.g. Cotton Slim Fit Shirt, Festive Kurti',
    descPlaceholder: 'Fabric, fit, wash care instructions, occasion…',
    typePlaceholder: 'Men, Women, Ethnic, Casual, Footwear…',
    seoPh: {
      searchKeywords: 'cotton shirt, mens wear, slim fit, casual shirt',
      tags: 'trending, cotton, summer, new arrival',
      keywords: 'fashion, clothing, apparel, go market',
      seoDescription: 'Short fashion listing description for search (150-160 chars)',
      attributes: 'fabric: 100% Cotton\nfit: Slim\ncare: Machine Wash',
    },
    units: [
      { value: 'piece', label: 'Per Piece' },
      { value: 'pair', label: 'Per Pair' },
      { value: 'set', label: 'Per Set' },
      { value: 'pack', label: 'Per Pack' },
    ],
  },
  ELECTRONICS_SELLER: {
    role: 'ELECTRONICS_SELLER',
    categoryType: 'electronics',
    theme: 'green',
    accent: '#2563eb',
    accent2: '#06b6d4',
    heroGradient: 'linear-gradient(120deg, #1d4ed8 0%, #2563eb 38%, #0ea5e9 75%, #06b6d4 100%)',
    badge: 'Electronics Seller',
    label: 'electronics',
    addTitle: 'Add Electronics Product',
    editTitle: 'Edit Electronics Product',
    addSub: 'Add gadgets, appliances or accessories with specs & warranty info.',
    editSub: 'Update specs, pricing, stock and gallery for your electronics store.',
    shopFallback: 'My Electronics Store',
    namePlaceholder: 'e.g. Wireless Earbuds Pro, 65W Fast Charger',
    descPlaceholder: 'Key features, compatibility, warranty, box contents…',
    typePlaceholder: 'Audio, Mobile Accessories, Appliances…',
    seoPh: {
      searchKeywords: 'wireless earbuds, bluetooth headphones, fast charger',
      tags: 'wireless, warranty, bestseller, original',
      keywords: 'electronics, gadgets, accessories, go market',
      seoDescription: 'Key specs & warranty summary for search engines (150-160 chars)',
      attributes: 'warranty: 1 Year\nconnectivity: Bluetooth 5.3\ncolor: Black',
    },
    units: [
      { value: 'piece', label: 'Per Piece' },
      { value: 'unit', label: 'Per Unit' },
      { value: 'box', label: 'Per Box' },
      { value: 'set', label: 'Per Set' },
      { value: 'pack', label: 'Per Pack' },
    ],
  },
  MEDICAL_SELLER: {
    role: 'MEDICAL_SELLER',
    categoryType: 'medical',
    theme: 'green',
    accent: '#0d9488',
    accent2: '#0284c7',
    heroGradient: 'linear-gradient(120deg, #0f766e 0%, #0d9488 42%, #0284c7 80%, #22d3ee 100%)',
    badge: 'Medical Seller',
    label: 'medical',
    addTitle: 'Add Medical / Pharmacy Item',
    editTitle: 'Edit Medical / Pharmacy Item',
    addSub: 'Add healthcare, wellness or pharmacy products with dosage & storage details.',
    editSub: 'Update packaging, stock, pricing and safety details.',
    shopFallback: 'My Medical Store',
    namePlaceholder: 'e.g. Digital Thermometer, Vitamin D3 Capsules',
    descPlaceholder: 'Usage guidance, pack size, storage conditions, safety note…',
    typePlaceholder: 'Wellness, First Aid, Healthcare Device…',
    seoPh: {
      searchKeywords: 'thermometer, vitamin d3, first aid, wellness',
      tags: 'healthcare, pharmacy, genuine, safety',
      keywords: 'medical, pharmacy, health, go market',
      seoDescription: 'Accurate healthcare summary for search (150-160 chars)',
      attributes: 'brand: Omron\nstorage: Cool dry place\ntype: OTC',
    },
    units: [
      { value: 'strip', label: 'Per Strip' },
      { value: 'bottle', label: 'Per Bottle' },
      { value: 'box', label: 'Per Box' },
      { value: 'pack', label: 'Per Pack' },
      { value: 'piece', label: 'Per Piece' },
      { value: 'ml', label: 'Per ml' },
      { value: 'g', label: 'Per Gram' },
    ],
  },
  BEAUTY_SELLER: {
    role: 'BEAUTY_SELLER',
    categoryType: 'beauty',
    theme: 'green',
    accent: '#e11d48',
    accent2: '#f472b6',
    heroGradient: 'linear-gradient(120deg, #be123c 0%, #e11d48 40%, #ec4899 74%, #a855f7 100%)',
    badge: 'Beauty Seller',
    label: 'beauty',
    addTitle: 'Add Beauty Product',
    editTitle: 'Edit Beauty Product',
    addSub: 'Add skincare, haircare or cosmetic products to your Go Market shop.',
    editSub: 'Update shades, ingredients, pricing and photos.',
    shopFallback: 'My Beauty Studio',
    namePlaceholder: 'e.g. Vitamin C Face Serum 30ml, Matte Lipstick',
    descPlaceholder: 'Skin type, key ingredients, benefits, how to apply…',
    typePlaceholder: 'Skincare, Haircare, Makeup, Fragrance…',
    seoPh: {
      searchKeywords: 'face serum, vitamin c, skincare, glow',
      tags: 'paraben free, dermatology tested, skincare',
      keywords: 'beauty, cosmetics, skincare, go market',
      seoDescription: 'Beauty benefits & skin type summary (150-160 chars)',
      attributes: 'skinType: All\nvolume: 30ml\nfinish: Dewy',
    },
    units: [
      { value: 'piece', label: 'Per Piece' },
      { value: 'bottle', label: 'Per Bottle' },
      { value: 'ml', label: 'Per ml' },
      { value: 'g', label: 'Per Gram' },
      { value: 'set', label: 'Per Set' },
      { value: 'pack', label: 'Per Pack' },
    ],
  },
  HOME_KITCHEN_SELLER: {
    role: 'HOME_KITCHEN_SELLER',
    categoryType: 'home_kitchen',
    theme: 'green',
    accent: '#d97706',
    accent2: '#0d9488',
    heroGradient: 'linear-gradient(120deg, #b45309 0%, #d97706 42%, #0d9488 85%, #10b981 100%)',
    badge: 'Home & Kitchen',
    label: 'home & kitchen',
    addTitle: 'Add Home & Kitchen Product',
    editTitle: 'Edit Home & Kitchen Product',
    addSub: 'Add cookware, decor, storage or home essentials to your store.',
    editSub: 'Update dimensions, material, pricing and photos.',
    shopFallback: 'My Home & Kitchen Store',
    namePlaceholder: 'e.g. Stainless Steel Pressure Cooker 5L',
    descPlaceholder: 'Material, capacity, dimensions, induction compatibility…',
    typePlaceholder: 'Cookware, Storage, Decor, Cleaning…',
    seoPh: {
      searchKeywords: 'pressure cooker, steel cookware, kitchen essentials',
      tags: 'durable, steel, home, kitchen',
      keywords: 'home and kitchen, cookware, decor, go market',
      seoDescription: 'Material & usage summary for search (150-160 chars)',
      attributes: 'material: Stainless Steel\ncapacity: 5L\ndishwasher: Safe',
    },
    units: [
      { value: 'piece', label: 'Per Piece' },
      { value: 'set', label: 'Per Set' },
      { value: 'pair', label: 'Per Pair' },
      { value: 'box', label: 'Per Box' },
      { value: 'pack', label: 'Per Pack' },
    ],
  },
  GIFTS_TOYS_SELLER: {
    role: 'GIFTS_TOYS_SELLER',
    categoryType: 'gifts_toys',
    theme: 'green',
    accent: '#7c3aed',
    accent2: '#f59e0b',
    heroGradient: 'linear-gradient(120deg, #6d28d9 0%, #8b5cf6 40%, #ec4899 74%, #f59e0b 100%)',
    badge: 'Gifts & Toys',
    label: 'gifts & toys',
    addTitle: 'Add Gift or Toy',
    editTitle: 'Edit Gift or Toy',
    addSub: 'Add toys, gift hampers, cards or party items to your Go Market shop.',
    editSub: 'Update age suitability, contents, pricing and photos.',
    shopFallback: 'My Gifts & Toys Shop',
    namePlaceholder: 'e.g. Soft Teddy Bear 40cm, Birthday Gift Hamper',
    descPlaceholder: 'Age group, material safety, gift wrap options, box size…',
    typePlaceholder: 'Soft Toys, Educational, Gift Hamper, Party…',
    seoPh: {
      searchKeywords: 'birthday gift, teddy bear, kids toy, gift hamper',
      tags: 'gift, kids, safe, birthday',
      keywords: 'gifts, toys, celebration, go market',
      seoDescription: 'Fun & safe gift description for search (150-160 chars)',
      attributes: 'ageGroup: 3+ years\nmaterial: Plush\noccasion: Birthday',
    },
    units: [
      { value: 'piece', label: 'Per Piece' },
      { value: 'set', label: 'Per Set' },
      { value: 'box', label: 'Per Box' },
      { value: 'pack', label: 'Per Pack' },
    ],
  },
  BOOKS_STATIONERY_SELLER: {
    role: 'BOOKS_STATIONERY_SELLER',
    categoryType: 'books_stationery',
    theme: 'green',
    accent: '#4f46e5',
    accent2: '#0ea5e9',
    heroGradient: 'linear-gradient(120deg, #3730a3 0%, #4f46e5 45%, #0ea5e9 85%, #38bdf8 100%)',
    badge: 'Books & Stationery',
    label: 'books & stationery',
    addTitle: 'Add Book or Stationery Item',
    editTitle: 'Edit Book or Stationery Item',
    addSub: 'List books, notebooks, pens, art supplies or office items.',
    editSub: 'Update edition, pages, pack quantity and pricing.',
    shopFallback: 'My Books & Stationery Shop',
    namePlaceholder: 'e.g. Spiral Notebook A4 300 Pages, Gel Pen Set',
    descPlaceholder: 'Author/brand, paper GSM, binding, page count or edition…',
    typePlaceholder: 'Notebook, Textbook, Fiction, Art Supply…',
    seoPh: {
      searchKeywords: 'spiral notebook, gel pen, study supplies, books',
      tags: 'school, office, stationery, bestseller',
      keywords: 'books, stationery, notebooks, go market',
      seoDescription: 'Edition, brand & specs summary for search (150-160 chars)',
      attributes: 'pages: 300\nsize: A4\nbinding: Spiral',
    },
    units: [
      { value: 'piece', label: 'Per Piece' },
      { value: 'pack', label: 'Per Pack' },
      { value: 'box', label: 'Per Box' },
      { value: 'set', label: 'Per Set' },
      { value: 'dozen', label: 'Per Dozen' },
    ],
  },
  JEWELLERY_SELLER: {
    role: 'JEWELLERY_SELLER',
    categoryType: 'jewellery',
    theme: 'green',
    accent: '#b45309',
    accent2: '#ec4899',
    heroGradient: 'linear-gradient(120deg, #92400e 0%, #d97706 42%, #f59e0b 74%, #ec4899 100%)',
    badge: 'Jewellery Seller',
    label: 'jewellery',
    addTitle: 'Add Jewellery Piece',
    editTitle: 'Edit Jewellery Piece',
    addSub: 'Add necklaces, earrings, bangles or gifting jewellery with purity & care info.',
    editSub: 'Update metal finish, weight, pricing and close-up photos.',
    shopFallback: 'My Jewellery Boutique',
    namePlaceholder: 'e.g. Gold Plated Jhumka Earrings, Kundan Set',
    descPlaceholder: 'Metal base, plating, stone type, weight, care instructions…',
    typePlaceholder: 'Earrings, Necklace, Bridal Set, Bangles…',
    seoPh: {
      searchKeywords: 'jhumka earrings, gold plated, kundan necklace, bridal',
      tags: 'ethnic, festive, lightweight, jewellery',
      keywords: 'jewellery, earrings, necklace, go market',
      seoDescription: 'Craftsmanship & finish details for search (150-160 chars)',
      attributes: 'material: Brass\nplating: Gold Plated\nweight: 28g',
    },
    units: [
      { value: 'piece', label: 'Per Piece' },
      { value: 'pair', label: 'Per Pair' },
      { value: 'set', label: 'Per Set' },
      { value: 'g', label: 'Per Gram' },
      { value: 'box', label: 'Per Box' },
    ],
  },
  HARDWARE_SELLER: {
    role: 'HARDWARE_SELLER',
    categoryType: 'hardware',
    theme: 'green',
    accent: '#475569',
    accent2: '#f97316',
    heroGradient: 'linear-gradient(120deg, #334155 0%, #475569 42%, #ea580c 82%, #f59e0b 100%)',
    badge: 'Hardware Seller',
    label: 'hardware',
    addTitle: 'Add Hardware Product',
    editTitle: 'Edit Hardware Product',
    addSub: 'List tools, electricals, plumbing or building supplies.',
    editSub: 'Update grade, dimensions, pricing and stock.',
    shopFallback: 'My Hardware Store',
    namePlaceholder: 'e.g. Cordless Drill 12V, Brass Padlock 50mm',
    descPlaceholder: 'Material grade, size, compatibility, safety standards…',
    typePlaceholder: 'Power Tools, Plumbing, Electrical, Paint…',
    seoPh: {
      searchKeywords: 'cordless drill, padlock, wrench set, hardware tools',
      tags: 'heavy duty, industrial, durable, tools',
      keywords: 'hardware, tools, construction, go market',
      seoDescription: 'Specs & durability summary for search (150-160 chars)',
      attributes: 'brand: Bosch\nsize: 50mm\nmaterial: Hardened Steel',
    },
    units: [
      { value: 'piece', label: 'Per Piece' },
      { value: 'set', label: 'Per Set' },
      { value: 'box', label: 'Per Box' },
      { value: 'kg', label: 'Per Kg' },
      { value: 'L', label: 'Per Litre' },
      { value: 'pack', label: 'Per Pack' },
    ],
  },
  AUTOMOBILE_SELLER: {
    role: 'AUTOMOBILE_SELLER',
    categoryType: 'automobile',
    theme: 'green',
    accent: '#dc2626',
    accent2: '#334155',
    heroGradient: 'linear-gradient(120deg, #991b1b 0%, #dc2626 42%, #f97316 78%, #1e293b 100%)',
    badge: 'Automobile Seller',
    label: 'automobile',
    addTitle: 'Add Automobile Part / Accessory',
    editTitle: 'Edit Automobile Part / Accessory',
    addSub: 'List bike/car accessories, oils, helmets or spare parts.',
    editSub: 'Update vehicle compatibility, specs, stock and pricing.',
    shopFallback: 'My Auto Store',
    namePlaceholder: 'e.g. Engine Oil 5W-30 1L, Full Face Helmet',
    descPlaceholder: 'Vehicle compatibility, grade, safety certification, warranty…',
    typePlaceholder: 'Car Accessory, Bike Part, Engine Oil, Helmet…',
    seoPh: {
      searchKeywords: 'engine oil 5w30, bike helmet, car charger, auto parts',
      tags: 'genuine, bike, car, protective',
      keywords: 'automobile, spare parts, accessories, go market',
      seoDescription: 'Vehicle compatibility & specs for search (150-160 chars)',
      attributes: 'grade: 5W-30\nvolume: 1L\nfit: Universal',
    },
    units: [
      { value: 'piece', label: 'Per Piece' },
      { value: 'L', label: 'Per Litre' },
      { value: 'ml', label: 'Per ml' },
      { value: 'pair', label: 'Per Pair' },
      { value: 'set', label: 'Per Set' },
      { value: 'pack', label: 'Per Pack' },
    ],
  },
  RESTAURANT_SELLER: {
    role: 'RESTAURANT_SELLER',
    categoryType: 'restaurant',
    theme: 'orange',
    accent: '#ea580c',
    accent2: '#f43f5e',
    heroGradient: 'linear-gradient(120deg, #c2410c 0%, #f97316 42%, #f43f5e 78%, #f59e0b 100%)',
    badge: 'Restaurant Seller',
    label: 'restaurant',
    addTitle: 'Add Menu Item',
    editTitle: 'Edit Menu Item',
    addSub: 'Add a dish to your Go Market restaurant menu with photos & offer pricing.',
    editSub: 'Update dish details, food type, menu category and photos.',
    shopFallback: 'My Restaurant',
    namePlaceholder: 'e.g. Butter Chicken, Margherita Pizza',
    descPlaceholder: 'Ingredients, spice level, serving size, chef note…',
    typePlaceholder: 'Starter, Main Course, Dessert, Beverage…',
    seoPh: {
      searchKeywords: 'butter chicken, chicken curry, mughlai, dinner',
      tags: 'spicy, authentic, chef special, north indian',
      keywords: 'restaurant, food delivery, fresh meal, go market',
      seoDescription: 'Appetizing dish description for search (150-160 chars)',
      attributes: 'cuisine: North Indian\nspiceLevel: Medium\nserves: 2',
    },
    units: [
      { value: 'plate', label: 'Per Plate' },
      { value: 'portion', label: 'Per Portion' },
      { value: 'piece', label: 'Per Piece' },
    ],
  },
};

export const getGoMarketVertical = (role) =>
  GO_MARKET_VERTICALS[role] || GO_MARKET_VERTICALS.GROCERY_SELLER;

/** Merge vertical-specific units with legacy units without duplicating values */
export const mergeVerticalUnits = (vertical) => {
  const seen = new Set();
  const list = [];
  [...(vertical?.units || []), ...LEGACY_UNITS].forEach((u) => {
    if (!seen.has(u.value)) {
      seen.add(u.value);
      list.push(u);
    }
  });
  return list;
};

/** Safe discount percentage calculator (returns 0..99) */
export const calcDiscountPercent = (mrpVal, sellingVal) => {
  const mrp = Number(mrpVal);
  const selling = Number(sellingVal);
  if (!Number.isFinite(mrp) || !Number.isFinite(selling) || mrp <= 0 || selling <= 0 || selling >= mrp) {
    return 0;
  }
  return Math.min(99, Math.round(((mrp - selling) / mrp) * 100));
};

/** Compute selling price from MRP and discount % */
export const calcSellingFromDiscount = (mrpVal, pct) => {
  const mrp = Number(mrpVal);
  const p = Number(pct);
  if (!Number.isFinite(mrp) || mrp <= 0 || !Number.isFinite(p) || p < 0) return '';
  if (p === 0) return Math.round(mrp);
  return Math.max(1, Math.round(mrp * (1 - p / 100)));
};

/** Auto-generate clean, deduplicated SEO fields from existing product inputs */
export const generateAutoSeo = ({
  name = '',
  brand = '',
  description = '',
  categoryName = '',
  productType = '',
  foodType = '',
  verticalLabel = '',
}) => {
  const cleanName = String(name || '').trim();
  const cleanBrand = String(brand || '').trim();
  const cleanCat = String(categoryName || '').trim();
  const cleanType = String(productType || '').trim();
  const cleanFood = String(foodType || '').trim();
  const cleanVert = String(verticalLabel || '').trim();

  const dedupe = (arr) => {
    const out = [];
    const seen = new Set();
    arr.forEach((raw) => {
      const s = String(raw || '').trim();
      if (!s) return;
      const key = s.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      out.push(s);
    });
    return out;
  };

  const nameWords = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const searchList = dedupe([
    cleanName,
    cleanBrand && cleanName ? `${cleanBrand} ${cleanName}` : cleanBrand,
    cleanCat,
    cleanType,
    cleanFood,
    ...nameWords.slice(0, 6),
  ]).slice(0, 10);

  const tagList = dedupe([
    cleanFood,
    cleanType,
    cleanCat,
    cleanBrand,
    cleanVert,
    'best quality',
    'fast delivery',
  ]).slice(0, 7);

  const keywordList = dedupe([
    cleanName.toLowerCase(),
    cleanBrand.toLowerCase(),
    cleanCat.toLowerCase(),
    cleanType.toLowerCase(),
    cleanVert.toLowerCase(),
    'buy online',
    'zeedaddy',
  ]).slice(0, 8);

  const baseDesc = String(description || '').replace(/\s+/g, ' ').trim();
  const parts = [];
  if (cleanName) parts.push(`Buy ${cleanName}`);
  if (cleanBrand) parts.push(`by ${cleanBrand}`);
  if (cleanCat) parts.push(`in ${cleanCat}`);
  let seoDesc = baseDesc
    ? (baseDesc.length <= 158 ? baseDesc : `${baseDesc.slice(0, 155).trim()}…`)
    : `${parts.join(' ')}. Best price, genuine quality & fast delivery on ZeeDaddy.`;
  if (seoDesc.length > 160) seoDesc = `${seoDesc.slice(0, 157).trim()}…`;

  return {
    title: cleanName,
    searchKeywords: searchList.join(', '),
    tags: tagList.join(', '),
    keywords: keywordList.join(', '),
    seoDescription: seoDesc,
  };
};

export const isValidImageUrl = (raw) => {
  const s = String(raw || '').trim();
  if (!s) return false;
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};
