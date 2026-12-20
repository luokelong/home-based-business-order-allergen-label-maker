import type { FdaAllergenId, LabelItem } from '../types/print';
import { FDA_ALLERGENS } from '../data/labelPresets';

interface LabelItemEditorProps {
  item: LabelItem;
  idPrefix: string;
  showCustomerPlaceholderHint?: boolean;
  onChange: <K extends keyof LabelItem>(field: K, value: LabelItem[K]) => void;
  onToggleAllergen: (allergenId: FdaAllergenId) => void;
  onClearAllergens: () => void;
}

const INPUT_CLASS =
  'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

export function LabelItemEditor({
  item,
  idPrefix,
  showCustomerPlaceholderHint = false,
  onChange,
  onToggleAllergen,
  onClearAllergens,
}: LabelItemEditorProps) {
  return (
    <div className="space-y-3.5">
      {/* Product Name */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`${idPrefix}-product`}
            className="text-xs font-medium text-slate-700"
          >
            Product / Item Name
          </label>
          <span className="text-[11px] text-slate-400 font-mono font-tabular">
            {item.productName.length}/64
          </span>
        </div>
        <input
          id={`${idPrefix}-product`}
          type="text"
          value={item.productName}
          maxLength={64}
          onChange={(e) => onChange('productName', e.target.value)}
          placeholder="Brown Butter Sea Salt Cookies"
          className={INPUT_CLASS}
        />
      </div>

      {/* Order # & Customer Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-order-num`}
              className="text-xs font-medium text-slate-700"
            >
              Order / Batch #
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {item.orderNumber.length}/24
            </span>
          </div>
          <input
            id={`${idPrefix}-order-num`}
            type="text"
            value={item.orderNumber}
            maxLength={24}
            onChange={(e) => onChange('orderNumber', e.target.value)}
            placeholder="#1041"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-customer`}
              className="text-xs font-medium text-slate-700"
            >
              Customer Name
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {item.customerName.length}/44
            </span>
          </div>
          <input
            id={`${idPrefix}-customer`}
            type="text"
            value={item.customerName}
            maxLength={44}
            onChange={(e) => onChange('customerName', e.target.value)}
            placeholder={
              showCustomerPlaceholderHint ? 'Hannah Brooks' : 'Optional'
            }
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {/* Net Weight & Quantity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-weight`}
              className="text-xs font-medium text-slate-700"
            >
              Net Weight / Size
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {item.variantOrWeight.length}/40
            </span>
          </div>
          <input
            id={`${idPrefix}-weight`}
            type="text"
            value={item.variantOrWeight}
            maxLength={40}
            onChange={(e) => onChange('variantOrWeight', e.target.value)}
            placeholder="Net Wt 8 oz (227g)"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-qty`}
              className="text-xs font-medium text-slate-700"
            >
              Quantity / Pack
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {item.quantityLabel.length}/28
            </span>
          </div>
          <input
            id={`${idPrefix}-qty`}
            type="text"
            value={item.quantityLabel}
            maxLength={28}
            onChange={(e) => onChange('quantityLabel', e.target.value)}
            placeholder="Box of 6"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {/* Made Date & Best By */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-made`}
              className="text-xs font-medium text-slate-700"
            >
              Made / Packed On
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {item.madeDate.length}/24
            </span>
          </div>
          <input
            id={`${idPrefix}-made`}
            type="text"
            value={item.madeDate}
            maxLength={24}
            onChange={(e) => onChange('madeDate', e.target.value)}
            placeholder="Oct 24, 2026"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-bestby`}
              className="text-xs font-medium text-slate-700"
            >
              Best By Date
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {item.bestByDate.length}/24
            </span>
          </div>
          <input
            id={`${idPrefix}-bestby`}
            type="text"
            value={item.bestByDate}
            maxLength={24}
            onChange={(e) => onChange('bestByDate', e.target.value)}
            placeholder="Oct 31, 2026"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {/* Storage Instructions */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`${idPrefix}-storage`}
            className="text-xs font-medium text-slate-700"
          >
            Storage Instructions
          </label>
          <span className="text-[11px] text-slate-400 font-mono font-tabular">
            {item.storageNote.length}/60
          </span>
        </div>
        <input
          id={`${idPrefix}-storage`}
          type="text"
          value={item.storageNote}
          maxLength={60}
          onChange={(e) => onChange('storageNote', e.target.value)}
          placeholder="Store airtight at room temp"
          className={INPUT_CLASS}
        />
      </div>

      {/* Ingredients */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`${idPrefix}-ingredients`}
            className="text-xs font-medium text-slate-700"
          >
            Ingredients List
          </label>
          <span className="text-[11px] text-slate-400 font-mono font-tabular">
            {item.ingredients.length}/320
          </span>
        </div>
        <textarea
          id={`${idPrefix}-ingredients`}
          rows={3}
          value={item.ingredients}
          maxLength={320}
          onChange={(e) => onChange('ingredients', e.target.value)}
          placeholder="Unbleached wheat flour, butter, brown sugar, eggs..."
          className="w-full px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-y leading-relaxed"
        />
      </div>

      {/* Order / Serving Note */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`${idPrefix}-note`}
            className="text-xs font-medium text-slate-700"
          >
            Order / Serving Note (Optional)
          </label>
          <span className="text-[11px] text-slate-400 font-mono font-tabular">
            {item.orderNote.length}/90
          </span>
        </div>
        <input
          id={`${idPrefix}-note`}
          type="text"
          value={item.orderNote}
          maxLength={90}
          onChange={(e) => onChange('orderNote', e.target.value)}
          placeholder="Porch pickup 2:00 PM · Warm 10 sec before serving"
          className={INPUT_CLASS}
        />
      </div>

      {/* US FDA Top 9 Allergens */}
      <div className="pt-2 space-y-2.5 border-t border-slate-100">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            US FDA Top 9 Allergens
          </span>
          <div className="flex items-center gap-2 text-[11px] font-tabular">
            <span className="text-slate-500">
              {item.allergens.length} selected
            </span>
            {item.allergens.length > 0 ? (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onClearAllergens}
                  className="font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1"
                >
                  Clear
                </button>
              </>
            ) : null}
          </div>
        </div>

        <div
          role="group"
          aria-label="US FDA Top 9 allergens"
          className="grid grid-cols-3 gap-1.5"
        >
          {FDA_ALLERGENS.map((allergen) => {
            const active = item.allergens.includes(allergen.id);
            return (
              <button
                key={allergen.id}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleAllergen(allergen.id)}
                className={`min-h-[34px] px-2 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap truncate transition-colors cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.12)]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {allergen.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-custom-allergens`}
              className="text-xs font-medium text-slate-700"
            >
              Custom Allergens (Optional)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {item.customAllergens.length}/80
            </span>
          </div>
          <input
            id={`${idPrefix}-custom-allergens`}
            type="text"
            value={item.customAllergens}
            maxLength={80}
            onChange={(e) => onChange('customAllergens', e.target.value)}
            placeholder="e.g., Pistachios, Coconut, Mustard"
            className={INPUT_CLASS}
          />
        </div>
      </div>
    </div>
  );
}
