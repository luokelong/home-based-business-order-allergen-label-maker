export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId =
  | 'ink-saver'
  | 'warm-bakery'
  | 'botanical-pantry'
  | 'modern-bistro';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type LabelLayoutId = '4-up' | '6-up' | '8-up';

export interface LabelLayoutOption {
  id: LabelLayoutId;
  name: string;
  shortLabel: string;
  cols: number;
  rows: number;
  slotsPerPage: number;
  approxSizeIn: string;
  approxSizeMm: string;
  bestFor: string;
}

export type LabelMode = 'batch' | 'orders';

export type FdaAllergenId =
  | 'milk'
  | 'eggs'
  | 'fish'
  | 'shellfish'
  | 'tree-nuts'
  | 'peanuts'
  | 'wheat'
  | 'soy'
  | 'sesame';

export interface FdaAllergenOption {
  id: FdaAllergenId;
  label: string;
  shortLabel: string;
}

export interface LabelItem {
  id: string;
  orderNumber: string;
  customerName: string;
  productName: string;
  variantOrWeight: string;
  quantityLabel: string;
  madeDate: string;
  bestByDate: string;
  storageNote: string;
  ingredients: string;
  allergens: FdaAllergenId[];
  customAllergens: string;
  orderNote: string;
}

export interface HbbLabelFormState extends Record<string, unknown> {
  paperSize: PaperSize;
  layoutId: LabelLayoutId;
  labelMode: LabelMode;
  showCutLines: boolean;
  themeId: ThemeId;
  businessName: string;
  businessContact: string;
  showCottageNotice: boolean;
  cottageNoticeText: string;
  sharedKitchenNote: string;
  batchLabel: LabelItem;
  orderItems: LabelItem[];
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
  requestId?: string;
}

export interface ExportPayload extends ExportMeta {
  requestId: string;
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  requestId: string;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export type ExportCompleteStatus = 'success' | 'error' | 'cancelled';

export interface ExportCompleteEvent {
  requestId?: string;
  status: ExportCompleteStatus;
  message?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}
