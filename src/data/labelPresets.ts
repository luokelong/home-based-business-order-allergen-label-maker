import type {
  FdaAllergenId,
  FdaAllergenOption,
  HbbLabelFormState,
  LabelItem,
  LabelLayoutId,
  LabelLayoutOption,
  PaperSize,
  ThemeId,
  ThemeOption,
} from '../types/print';

export const TOOL_TITLE = 'Home-Based Business Order & Allergen Label Maker';
export const TOOL_SUBTITLE =
  'Customize label grids, orders, FDA allergens & cottage notices';
export const TOOL_SLUG = 'home-based-business-order-allergen-label-maker';

export const MAX_ORDER_ITEMS = 24;

export const FDA_ALLERGENS: FdaAllergenOption[] = [
  { id: 'milk', label: 'Milk', shortLabel: 'Milk' },
  { id: 'eggs', label: 'Eggs', shortLabel: 'Eggs' },
  { id: 'fish', label: 'Fish', shortLabel: 'Fish' },
  { id: 'shellfish', label: 'Crustacean Shellfish', shortLabel: 'Shellfish' },
  { id: 'tree-nuts', label: 'Tree Nuts', shortLabel: 'Tree Nuts' },
  { id: 'peanuts', label: 'Peanuts', shortLabel: 'Peanuts' },
  { id: 'wheat', label: 'Wheat', shortLabel: 'Wheat' },
  { id: 'soy', label: 'Soybeans', shortLabel: 'Soy' },
  { id: 'sesame', label: 'Sesame', shortLabel: 'Sesame' },
];

export const VALID_ALLERGEN_IDS = new Set<FdaAllergenId>(
  FDA_ALLERGENS.map((item) => item.id)
);

export const LAYOUT_OPTIONS: LabelLayoutOption[] = [
  {
    id: '4-up',
    name: '4-Up Box Labels',
    shortLabel: '4-Up Box',
    cols: 2,
    rows: 2,
    slotsPerPage: 4,
    approxSizeIn: '3.67 × 4.69 in',
    approxSizeMm: '90 × 128 mm',
    bestFor: 'Pastry boxes, cake lids & meal prep',
  },
  {
    id: '6-up',
    name: '6-Up Pouch Labels',
    shortLabel: '6-Up Pouch',
    cols: 2,
    rows: 3,
    slotsPerPage: 6,
    approxSizeIn: '3.67 × 3.08 in',
    approxSizeMm: '90 × 84 mm',
    bestFor: 'Cookie pouches, bakery bags & shipping boxes',
  },
  {
    id: '8-up',
    name: '8-Up Jar Labels',
    shortLabel: '8-Up Jar',
    cols: 2,
    rows: 4,
    slotsPerPage: 8,
    approxSizeIn: '3.67 × 2.28 in',
    approxSizeMm: '90 × 62 mm',
    bestFor: 'Jam jars, sauces, spreads & small tubs',
  },
];

export const LAYOUT_MAP: Record<LabelLayoutId, LabelLayoutOption> = {
  '4-up': LAYOUT_OPTIONS[0],
  '6-up': LAYOUT_OPTIONS[1],
  '8-up': LAYOUT_OPTIONS[2],
};

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white high-contrast layout for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#64748B]'],
  },
  {
    id: 'warm-bakery',
    name: 'Warm Bakery',
    description: 'Parchment tint, espresso serif titles & toasted cinnamon rules',
    isPro: true,
    swatchClasses: ['bg-[#FBF7F0]', 'bg-[#B87344]', 'bg-[#3A261D]'],
  },
  {
    id: 'botanical-pantry',
    name: 'Botanical Pantry',
    description: 'Soft sage cream surface, forest ink & minimalist leaf divider',
    isPro: true,
    swatchClasses: ['bg-[#F5F8F3]', 'bg-[#5A7D65]', 'bg-[#1F362B]'],
  },
  {
    id: 'modern-bistro',
    name: 'Modern Bistro',
    description: 'Charcoal header band, warm brass rule & crisp tabular type',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1E242B]', 'bg-[#A6834B]'],
  },
];

export const VALID_THEME_IDS = new Set<ThemeId>(
  THEME_OPTIONS.map((option) => option.id)
);

export const DEFAULT_COTTAGE_NOTICE =
  'Made in a home kitchen that is not subject to routine government food safety inspection.';

export const DEFAULT_BATCH_LABEL: LabelItem = {
  id: 'batch-main',
  orderNumber: 'BATCH #104',
  customerName: '',
  productName: 'Brown Butter Sea Salt Cookies',
  variantOrWeight: 'Net Wt 8 oz (227g)',
  quantityLabel: '6 Cookies',
  madeDate: 'Oct 24, 2026',
  bestByDate: 'Oct 31, 2026',
  storageNote: 'Store airtight at room temp',
  ingredients:
    'Unbleached wheat flour, cultured butter, dark brown sugar, organic cane sugar, pasture-raised eggs, semi-sweet chocolate chips (cocoa liquor, sugar, cocoa butter, soy lecithin), pure vanilla extract, baking soda, flaky sea salt.',
  allergens: ['milk', 'eggs', 'wheat', 'soy'],
  customAllergens: '',
  orderNote: 'Warm 10 sec before serving for a gooey center.',
};

export const SAMPLE_ORDER_ITEMS: LabelItem[] = [
  {
    id: 'ord-1',
    orderNumber: '#1041',
    customerName: 'Hannah Brooks',
    productName: 'Brown Butter Sea Salt Cookies',
    variantOrWeight: 'Net Wt 8 oz (227g)',
    quantityLabel: 'Box of 6',
    madeDate: 'Oct 24',
    bestByDate: 'Oct 31',
    storageNote: 'Store airtight at room temp',
    ingredients:
      'Unbleached wheat flour, butter, brown sugar, cane sugar, eggs, dark chocolate chips (soy lecithin), vanilla, baking soda, sea salt.',
    allergens: ['milk', 'eggs', 'wheat', 'soy'],
    customAllergens: '',
    orderNote: 'Porch pickup 2:00 PM · Extra napkins',
  },
  {
    id: 'ord-2',
    orderNumber: '#1042',
    customerName: 'Marcus Chen',
    productName: 'Country Sourdough Boule',
    variantOrWeight: 'Net Wt 28 oz (794g)',
    quantityLabel: '1 Whole Loaf',
    madeDate: 'Oct 24',
    bestByDate: 'Oct 28',
    storageNote: 'Slice & freeze for up to 30 days',
    ingredients:
      'Organic bread flour (wheat), whole wheat flour, filtered water, sea salt, natural sourdough culture.',
    allergens: ['wheat'],
    customAllergens: '',
    orderNote: 'Unsliced · Paper bread bag',
  },
  {
    id: 'ord-3',
    orderNumber: '#1043',
    customerName: 'Priya Patel',
    productName: 'Cardamom Pistachio Granola',
    variantOrWeight: 'Net Wt 12 oz (340g)',
    quantityLabel: '1 Pouch',
    madeDate: 'Oct 24',
    bestByDate: 'Nov 24',
    storageNote: 'Reseal tightly after opening',
    ingredients:
      'Rolled oats, roasted pistachios, pure maple syrup, cold-pressed olive oil, toasted sesame seeds, ground cardamom, cinnamon, sea salt.',
    allergens: ['tree-nuts', 'sesame'],
    customAllergens: 'Pistachios',
    orderNote: 'Dairy-free batch · Gift ribbon requested',
  },
  {
    id: 'ord-4',
    orderNumber: '#1044',
    customerName: 'Daniel Morales',
    productName: 'Spiced Apple Cinnamon Jam',
    variantOrWeight: 'Net Wt 9 oz (255g)',
    quantityLabel: '2 Jars',
    madeDate: 'Oct 23',
    bestByDate: 'Jan 23',
    storageNote: 'Refrigerate after opening',
    ingredients:
      'Honeycrisp apples, organic cane sugar, fresh lemon juice, fruit pectin, Ceylon cinnamon, nutmeg.',
    allergens: [],
    customAllergens: '',
    orderNote: 'Farmers market pre-order · Paid',
  },
  {
    id: 'ord-5',
    orderNumber: '#1045',
    customerName: 'Claire Bennett',
    productName: 'Peanut Butter Oat Energy Bites',
    variantOrWeight: 'Net Wt 10 oz (283g)',
    quantityLabel: '12 Bites',
    madeDate: 'Oct 24',
    bestByDate: 'Nov 03',
    storageNote: 'Keep refrigerated',
    ingredients:
      'Creamy roasted peanut butter, rolled oats, local wildflower honey, ground flaxseed, dark chocolate chips, vanilla, sea salt.',
    allergens: ['peanuts', 'soy'],
    customAllergens: '',
    orderNote: 'Local delivery · Leave in shaded cooler',
  },
  {
    id: 'ord-6',
    orderNumber: '#1046',
    customerName: 'Rachel Kim',
    productName: 'Lemon Poppy Seed Loaf Cake',
    variantOrWeight: 'Net Wt 16 oz (454g)',
    quantityLabel: '1 Loaf',
    madeDate: 'Oct 24',
    bestByDate: 'Oct 29',
    storageNote: 'Keep covered at cool room temp',
    ingredients:
      'Wheat flour, cane sugar, buttermilk, eggs, unsalted butter, fresh lemon zest and juice, poppy seeds, baking powder, salt.',
    allergens: ['milk', 'eggs', 'wheat'],
    customAllergens: '',
    orderNote: 'Glaze on top · Saturday 10:30 AM pickup',
  },
];

export const DEFAULT_FORM_STATE: HbbLabelFormState = {
  paperSize: 'letter',
  layoutId: '6-up',
  labelMode: 'batch',
  showCutLines: true,
  themeId: 'ink-saver',
  businessName: 'Cedar & Crumb Home Bakery',
  businessContact: '@cedarandcrumb · Portland, OR',
  showCottageNotice: true,
  cottageNoticeText: DEFAULT_COTTAGE_NOTICE,
  sharedKitchenNote: 'Tree nuts, peanuts & sesame handled in kitchen',
  batchLabel: DEFAULT_BATCH_LABEL,
  orderItems: SAMPLE_ORDER_ITEMS,
};

export function createBlankOrderItem(index: number): LabelItem {
  return {
    id: `ord-${Date.now()}-${index}`,
    orderNumber: `#${1041 + index}`,
    customerName: '',
    productName: 'New Homemade Item',
    variantOrWeight: 'Net Wt 8 oz (227g)',
    quantityLabel: '1 Pack',
    madeDate: '',
    bestByDate: '',
    storageNote: 'Store in a cool, dry place',
    ingredients: '',
    allergens: [],
    customAllergens: '',
    orderNote: '',
  };
}

function sanitizeString(
  value: unknown,
  fallback: string,
  maxLen: number
): string {
  return typeof value === 'string' ? value.slice(0, maxLen) : fallback;
}

function sanitizeAllergens(
  value: unknown,
  fallback: FdaAllergenId[]
): FdaAllergenId[] {
  if (!Array.isArray(value)) {
    return [...fallback];
  }
  const seen = new Set<FdaAllergenId>();
  const valid: FdaAllergenId[] = [];
  for (const entry of value) {
    if (
      typeof entry === 'string' &&
      VALID_ALLERGEN_IDS.has(entry as FdaAllergenId) &&
      !seen.has(entry as FdaAllergenId)
    ) {
      seen.add(entry as FdaAllergenId);
      valid.push(entry as FdaAllergenId);
    }
  }
  return valid;
}

function sanitizeLabelItem(raw: unknown, fallback: LabelItem): LabelItem {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...fallback, allergens: [...fallback.allergens] };
  }
  const rec = raw as Record<string, unknown>;
  return {
    id: sanitizeString(rec.id, fallback.id, 40) || fallback.id,
    orderNumber: sanitizeString(rec.orderNumber, fallback.orderNumber, 24),
    customerName: sanitizeString(rec.customerName, fallback.customerName, 44),
    productName: sanitizeString(rec.productName, fallback.productName, 64),
    variantOrWeight: sanitizeString(
      rec.variantOrWeight,
      fallback.variantOrWeight,
      40
    ),
    quantityLabel: sanitizeString(rec.quantityLabel, fallback.quantityLabel, 28),
    madeDate: sanitizeString(rec.madeDate, fallback.madeDate, 24),
    bestByDate: sanitizeString(rec.bestByDate, fallback.bestByDate, 24),
    storageNote: sanitizeString(rec.storageNote, fallback.storageNote, 60),
    ingredients: sanitizeString(rec.ingredients, fallback.ingredients, 320),
    allergens: sanitizeAllergens(rec.allergens, fallback.allergens),
    customAllergens: sanitizeString(
      rec.customAllergens,
      fallback.customAllergens,
      80
    ),
    orderNote: sanitizeString(rec.orderNote, fallback.orderNote, 90),
  };
}

export function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: HbbLabelFormState
): HbbLabelFormState {
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const layoutId: LabelLayoutId =
    raw.layoutId === '4-up' ||
    raw.layoutId === '6-up' ||
    raw.layoutId === '8-up'
      ? raw.layoutId
      : defaults.layoutId;

  const labelMode =
    raw.labelMode === 'batch' || raw.labelMode === 'orders'
      ? raw.labelMode
      : defaults.labelMode;

  const showCutLines =
    typeof raw.showCutLines === 'boolean'
      ? raw.showCutLines
      : defaults.showCutLines;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  const businessName = sanitizeString(
    raw.businessName,
    defaults.businessName,
    60
  );
  const businessContact = sanitizeString(
    raw.businessContact,
    defaults.businessContact,
    60
  );
  const showCottageNotice =
    typeof raw.showCottageNotice === 'boolean'
      ? raw.showCottageNotice
      : defaults.showCottageNotice;
  const cottageNoticeText = sanitizeString(
    raw.cottageNoticeText,
    defaults.cottageNoticeText,
    180
  );
  const sharedKitchenNote = sanitizeString(
    raw.sharedKitchenNote,
    defaults.sharedKitchenNote,
    100
  );

  const batchLabel = sanitizeLabelItem(raw.batchLabel, defaults.batchLabel);

  let orderItems: LabelItem[];
  if (Array.isArray(raw.orderItems)) {
    orderItems = raw.orderItems
      .slice(0, MAX_ORDER_ITEMS)
      .map((item, idx) =>
        sanitizeLabelItem(
          item,
          defaults.orderItems[idx] ?? createBlankOrderItem(idx)
        )
      );
  } else {
    orderItems = defaults.orderItems.map((item) => ({
      ...item,
      allergens: [...item.allergens],
    }));
  }

  return {
    paperSize,
    layoutId,
    labelMode,
    showCutLines,
    themeId,
    businessName,
    businessContact,
    showCottageNotice,
    cottageNoticeText,
    sharedKitchenNote,
    batchLabel,
    orderItems,
  };
}

export function formatAllergenDisplayList(
  allergens: FdaAllergenId[],
  customAllergens: string
): string {
  const names = allergens
    .map((id) => FDA_ALLERGENS.find((a) => a.id === id)?.shortLabel)
    .filter((label): label is string => Boolean(label));

  const customParts = customAllergens
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  const combined = [...names, ...customParts];
  return combined.join(', ');
}
