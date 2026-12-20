import React from 'react';
import type {
  HbbLabelFormState,
  HostTier,
  LabelItem,
  LabelLayoutId,
  PaperConfig,
  ThemeId,
} from '../types/print';
import {
  LAYOUT_MAP,
  THEME_OPTIONS,
  formatAllergenDisplayList,
} from '../data/labelPresets';
import {
  type PdfFontKind,
  truncateToWidthPt,
  wrapTextToLines,
} from '../utils/svgTextWrap';

const FONT_SANS = '"Helvetica", Arial, sans-serif';
const FONT_SERIF = '"Times", Georgia, serif';
const FONT_MONO = '"Courier", monospace';

interface ThemePalette {
  pageFill: string;
  labelFill: string;
  labelBorder: string;
  labelBorderWidth: number;
  cutLineStroke: string;
  accentStroke: string;
  softRuleStroke: string;
  topAccentBarFill: string | null;
  headerBandFill: string | null;
  headerBandTitleFill: string;
  headerBandMetaFill: string;
  shopFill: string;
  headingFill: string;
  bodyFill: string;
  mutedFill: string;
  orderTagFill: string;
  allergenBgFill: string;
  allergenBorderStroke: string;
  allergenBorderWidth: number;
  allergenTitleFill: string;
  allergenTextFill: string;
  headingFont: string;
  headingFontKind: PdfFontKind;
  bodyFont: string;
  metaFont: string;
  showBotanicalMotif: boolean;
}

const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    labelFill: '#FFFFFF',
    labelBorder: '#1A1A1A',
    labelBorderWidth: 0.75,
    cutLineStroke: '#94A3B8',
    accentStroke: '#1A1A1A',
    softRuleStroke: '#D4D4D4',
    topAccentBarFill: null,
    headerBandFill: null,
    headerBandTitleFill: '#111111',
    headerBandMetaFill: '#111111',
    shopFill: '#111111',
    headingFill: '#111111',
    bodyFill: '#222222',
    mutedFill: '#555555',
    orderTagFill: '#111111',
    allergenBgFill: '#FFFFFF',
    allergenBorderStroke: '#111111',
    allergenBorderWidth: 0.9,
    allergenTitleFill: '#111111',
    allergenTextFill: '#111111',
    headingFont: FONT_SANS,
    headingFontKind: 'sans',
    bodyFont: FONT_SANS,
    metaFont: FONT_MONO,
    showBotanicalMotif: false,
  },
  'warm-bakery': {
    pageFill: '#FFFFFF',
    labelFill: '#FBF7F0',
    labelBorder: '#DECBB7',
    labelBorderWidth: 0.8,
    cutLineStroke: '#C2A88D',
    accentStroke: '#B87344',
    softRuleStroke: '#E8D9C8',
    topAccentBarFill: '#B87344',
    headerBandFill: null,
    headerBandTitleFill: '#3A261D',
    headerBandMetaFill: '#9B5930',
    shopFill: '#8B4F2B',
    headingFill: '#3A261D',
    bodyFill: '#4A362C',
    mutedFill: '#7A6356',
    orderTagFill: '#8B4F2B',
    allergenBgFill: '#F3E7D8',
    allergenBorderStroke: '#B87344',
    allergenBorderWidth: 0.8,
    allergenTitleFill: '#3A261D',
    allergenTextFill: '#4A362C',
    headingFont: FONT_SERIF,
    headingFontKind: 'serif',
    bodyFont: FONT_SANS,
    metaFont: FONT_MONO,
    showBotanicalMotif: false,
  },
  'botanical-pantry': {
    pageFill: '#FFFFFF',
    labelFill: '#F5F8F3',
    labelBorder: '#C7D6CA',
    labelBorderWidth: 0.8,
    cutLineStroke: '#9DB5A3',
    accentStroke: '#5A7D65',
    softRuleStroke: '#D8E3DA',
    topAccentBarFill: null,
    headerBandFill: null,
    headerBandTitleFill: '#1F362B',
    headerBandMetaFill: '#4A6B55',
    shopFill: '#3D5E49',
    headingFill: '#1F362B',
    bodyFill: '#2E4439',
    mutedFill: '#5F7568',
    orderTagFill: '#3D5E49',
    allergenBgFill: '#E7F0E8',
    allergenBorderStroke: '#5A7D65',
    allergenBorderWidth: 0.8,
    allergenTitleFill: '#1F362B',
    allergenTextFill: '#2E4439',
    headingFont: FONT_SERIF,
    headingFontKind: 'serif',
    bodyFont: FONT_SANS,
    metaFont: FONT_MONO,
    showBotanicalMotif: true,
  },
  'modern-bistro': {
    pageFill: '#FFFFFF',
    labelFill: '#FFFFFF',
    labelBorder: '#CBD2D9',
    labelBorderWidth: 0.75,
    cutLineStroke: '#94A3B8',
    accentStroke: '#A6834B',
    softRuleStroke: '#E2E8F0',
    topAccentBarFill: null,
    headerBandFill: '#1E242B',
    headerBandTitleFill: '#FFFFFF',
    headerBandMetaFill: '#E2C792',
    shopFill: '#1E242B',
    headingFill: '#1E242B',
    bodyFill: '#333C46',
    mutedFill: '#64707D',
    orderTagFill: '#A6834B',
    allergenBgFill: '#F8F5EE',
    allergenBorderStroke: '#A6834B',
    allergenBorderWidth: 0.85,
    allergenTitleFill: '#1E242B',
    allergenTextFill: '#333C46',
    headingFont: FONT_SANS,
    headingFontKind: 'sans',
    bodyFont: FONT_SANS,
    metaFont: FONT_MONO,
    showBotanicalMotif: false,
  },
};

interface LayoutTypographySpec {
  padX: number;
  padY: number;
  headerBandH: number;
  shopFont: number;
  contactFont: number;
  orderFont: number;
  productFont: number;
  productLineH: number;
  productMaxLines: number;
  metaFont: number;
  metaLineH: number;
  dateFont: number;
  ingFont: number;
  ingLineH: number;
  noteFont: number;
  noteLineH: number;
  allergenFont: number;
  allergenLineH: number;
  sharedFont: number;
  sharedLineH: number;
  cottageFont: number;
  cottageLineH: number;
  cottageMaxLines: number;
  showContactInHeader: boolean;
}

const LAYOUT_SPECS: Record<LabelLayoutId, LayoutTypographySpec> = {
  '4-up': {
    padX: 14,
    padY: 12,
    headerBandH: 28,
    shopFont: 8.6,
    contactFont: 7.0,
    orderFont: 8.2,
    productFont: 14.0,
    productLineH: 17.0,
    productMaxLines: 2,
    metaFont: 8.4,
    metaLineH: 11.2,
    dateFont: 7.8,
    ingFont: 7.8,
    ingLineH: 10.6,
    noteFont: 7.6,
    noteLineH: 10.2,
    allergenFont: 8.2,
    allergenLineH: 10.6,
    sharedFont: 6.8,
    sharedLineH: 8.6,
    cottageFont: 6.6,
    cottageLineH: 8.5,
    cottageMaxLines: 2,
    showContactInHeader: true,
  },
  '6-up': {
    padX: 11,
    padY: 9,
    headerBandH: 22,
    shopFont: 7.8,
    contactFont: 6.4,
    orderFont: 7.4,
    productFont: 11.5,
    productLineH: 13.8,
    productMaxLines: 2,
    metaFont: 7.5,
    metaLineH: 9.8,
    dateFont: 7.0,
    ingFont: 7.0,
    ingLineH: 9.2,
    noteFont: 6.8,
    noteLineH: 8.8,
    allergenFont: 7.3,
    allergenLineH: 9.2,
    sharedFont: 6.1,
    sharedLineH: 7.6,
    cottageFont: 5.9,
    cottageLineH: 7.3,
    cottageMaxLines: 2,
    showContactInHeader: true,
  },
  '8-up': {
    padX: 10,
    padY: 7,
    headerBandH: 18,
    shopFont: 7.2,
    contactFont: 5.8,
    orderFont: 6.8,
    productFont: 10.2,
    productLineH: 11.8,
    productMaxLines: 1,
    metaFont: 6.8,
    metaLineH: 8.6,
    dateFont: 6.4,
    ingFont: 6.4,
    ingLineH: 8.2,
    noteFont: 6.2,
    noteLineH: 7.8,
    allergenFont: 6.7,
    allergenLineH: 8.2,
    sharedFont: 5.6,
    sharedLineH: 6.8,
    cottageFont: 5.4,
    cottageLineH: 6.5,
    cottageMaxLines: 2,
    showContactInHeader: false,
  },
};

export interface LabelSheetCanvasProps {
  formState: HbbLabelFormState;
  paper: PaperConfig;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function getSheetPages(formState: HbbLabelFormState): (LabelItem | null)[][] {
  const layout = LAYOUT_MAP[formState.layoutId];
  const slotsPerPage = layout.slotsPerPage;

  if (formState.labelMode === 'batch') {
    return [Array.from({ length: slotsPerPage }, () => formState.batchLabel)];
  }

  const items = formState.orderItems;
  const pageCount = Math.max(1, Math.ceil(items.length / slotsPerPage));
  const pages: (LabelItem | null)[][] = [];

  for (let p = 0; p < pageCount; p += 1) {
    const slice: (LabelItem | null)[] = [];
    for (let s = 0; s < slotsPerPage; s += 1) {
      const item = items[p * slotsPerPage + s] ?? null;
      slice.push(item);
    }
    pages.push(slice);
  }

  return pages;
}

function renderBotanicalDivider(
  x: number,
  y: number,
  width: number,
  stroke: string
) {
  const midX = x + width / 2;
  const gapHalf = 11;
  return (
    <g>
      <line
        x1={x}
        y1={y}
        x2={midX - gapHalf}
        y2={y}
        stroke={stroke}
        strokeWidth={0.65}
      />
      <line
        x1={midX + gapHalf}
        y1={y}
        x2={x + width}
        y2={y}
        stroke={stroke}
        strokeWidth={0.65}
      />
      {/* Pure vector twin leaf sprig */}
      <path
        d={`M ${midX - 7} ${y} C ${midX - 5} ${y - 3.2}, ${midX - 1.5} ${y - 3.2}, ${midX - 0.5} ${y} C ${midX - 2.5} ${y + 2.2}, ${midX - 5.5} ${y + 1.8}, ${midX - 7} ${y} Z`}
        fill={stroke}
      />
      <path
        d={`M ${midX + 7} ${y} C ${midX + 5} ${y - 3.2}, ${midX + 1.5} ${y - 3.2}, ${midX + 0.5} ${y} C ${midX + 2.5} ${y + 2.2}, ${midX + 5.5} ${y + 1.8}, ${midX + 7} ${y} Z`}
        fill={stroke}
      />
    </g>
  );
}

interface RenderLabelCardParams {
  keyId: string;
  item: LabelItem | null;
  x: number;
  y: number;
  w: number;
  h: number;
  layoutId: LabelLayoutId;
  palette: ThemePalette;
  formState: HbbLabelFormState;
}

function renderLabelCard({
  keyId,
  item,
  x,
  y,
  w,
  h,
  layoutId,
  palette,
  formState,
}: RenderLabelCardParams) {
  const spec = LAYOUT_SPECS[layoutId];
  const contentX = x + spec.padX;
  const contentW = w - spec.padX * 2;
  const rightX = x + w - spec.padX;

  const shopLabel = formState.businessName.trim() || 'Home Kitchen';
  const contactLabel = formState.businessContact.trim();
  const showCottage =
    formState.showCottageNotice && formState.cottageNoticeText.trim().length > 0;

  // Build cottage food footer text (append contact on 8-up if space is tight)
  const rawCottageText = showCottage
    ? !spec.showContactInHeader && contactLabel
      ? `${formState.cottageNoticeText.trim()} · ${contactLabel}`
      : formState.cottageNoticeText.trim()
    : !spec.showContactInHeader && contactLabel
      ? contactLabel
      : '';

  const cottageLines = rawCottageText
    ? wrapTextToLines(
        rawCottageText,
        contentW,
        spec.cottageFont,
        spec.cottageMaxLines,
        'sans',
        false
      )
    : [];

  // Anchor cottage notice cleanly at bottom of card
  const bottomEdgeY = y + h - spec.padY;
  let bottomAnchorTopY = bottomEdgeY;

  if (cottageLines.length > 0) {
    bottomAnchorTopY = bottomEdgeY - cottageLines.length * spec.cottageLineH;
  }

  // Blank write-in card for unused slots in Order List mode
  if (!item) {
    const headerBottomY = palette.headerBandFill
      ? y + spec.headerBandH
      : y + spec.padY + spec.shopFont + 8;
    const writeStartY = headerBottomY + (layoutId === '4-up' ? 24 : 16);
    const writeGap = layoutId === '4-up' ? 38 : layoutId === '6-up' ? 26 : 20;
    const writeFields =
      layoutId === '8-up'
        ? ['Item / Qty:', 'Customer / Date:', 'Allergens:']
        : ['Product / Qty:', 'Customer / Pickup:', 'Ingredients / Notes:', 'Allergens:'];

    return (
      <g key={keyId}>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          fill={palette.labelFill}
          stroke={palette.labelBorder}
          strokeWidth={palette.labelBorderWidth}
        />

        {palette.topAccentBarFill ? (
          <rect x={x} y={y} width={w} height={3} fill={palette.topAccentBarFill} />
        ) : null}

        {palette.headerBandFill ? (
          <g>
            <rect
              x={x}
              y={y}
              width={w}
              height={spec.headerBandH}
              fill={palette.headerBandFill}
            />
            <line
              x1={x}
              y1={y + spec.headerBandH}
              x2={x + w}
              y2={y + spec.headerBandH}
              stroke={palette.accentStroke}
              strokeWidth={1.25}
            />
            <text
              x={contentX}
              y={y + spec.headerBandH / 2 + spec.shopFont * 0.34}
              fill={palette.headerBandTitleFill}
              fontFamily={palette.bodyFont}
              fontSize={spec.shopFont}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {truncateToWidthPt(shopLabel, contentW * 0.68, spec.shopFont, 'sans', true)}
            </text>
            <text
              x={rightX}
              y={y + spec.headerBandH / 2 + spec.orderFont * 0.34}
              fill={palette.headerBandMetaFill}
              fontFamily={palette.metaFont}
              fontSize={spec.orderFont}
              fontWeight={700}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              ORDER # _____
            </text>
          </g>
        ) : (
          <g>
            <text
              x={contentX}
              y={y + spec.padY + spec.shopFont + (palette.topAccentBarFill ? 2 : 0)}
              fill={palette.shopFill}
              fontFamily={palette.bodyFont}
              fontSize={spec.shopFont}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {truncateToWidthPt(shopLabel, contentW * 0.68, spec.shopFont, 'sans', true)}
            </text>
            <text
              x={rightX}
              y={y + spec.padY + spec.shopFont + (palette.topAccentBarFill ? 2 : 0)}
              fill={palette.mutedFill}
              fontFamily={palette.metaFont}
              fontSize={spec.orderFont}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              ORDER # _____
            </text>
            {palette.showBotanicalMotif ? (
              renderBotanicalDivider(
                contentX,
                y + spec.padY + spec.shopFont + 7,
                contentW,
                palette.accentStroke
              )
            ) : (
              <line
                x1={contentX}
                y1={y + spec.padY + spec.shopFont + 6}
                x2={rightX}
                y2={y + spec.padY + spec.shopFont + 6}
                stroke={palette.accentStroke}
                strokeWidth={0.65}
              />
            )}
          </g>
        )}

        {writeFields.map((fieldLabel, idx) => {
          const lineY = writeStartY + idx * writeGap;
          if (lineY > bottomAnchorTopY - 8) {
            return null;
          }
          return (
            <g key={fieldLabel}>
              <text
                x={contentX}
                y={lineY}
                fill={palette.mutedFill}
                fontFamily={palette.bodyFont}
                fontSize={spec.metaFont}
                fontWeight={600}
                dominantBaseline="alphabetic"
              >
                {fieldLabel}
              </text>
              <line
                x1={contentX}
                y1={lineY + 6}
                x2={rightX}
                y2={lineY + 6}
                stroke={palette.softRuleStroke}
                strokeWidth={0.65}
                strokeDasharray="2 2"
              />
            </g>
          );
        })}

        {cottageLines.map((line, idx) => (
          <text
            key={`blank-cottage-${idx}`}
            x={contentX}
            y={bottomAnchorTopY + (idx + 1) * spec.cottageLineH - 1}
            fill={palette.mutedFill}
            fontFamily={palette.bodyFont}
            fontSize={spec.cottageFont}
            dominantBaseline="alphabetic"
          >
            {line}
          </text>
        ))}
      </g>
    );
  }

  // --- POPULATED LABEL CARD ---

  // 1. Compute Bottom Allergen Callout Box (anchored above cottage food notice)
  const allergenList = formatAllergenDisplayList(
    item.allergens,
    item.customAllergens
  );
  const allergenHeadline = allergenList
    ? `CONTAINS: ${allergenList.toUpperCase()}`
    : 'NO TOP-9 ALLERGENS LISTED';
  const allergenBoxPadX = 6;
  const allergenBoxPadY = layoutId === '8-up' ? 3.5 : 4.5;
  const allergenInnerW = contentW - allergenBoxPadX * 2;
  const allergenLines = wrapTextToLines(
    allergenHeadline,
    allergenInnerW,
    spec.allergenFont,
    2,
    'sans',
    true
  );

  const sharedNote = formState.sharedKitchenNote.trim();
  const sharedLines = sharedNote
    ? wrapTextToLines(
        `Shared kitchen: ${sharedNote}`,
        allergenInnerW,
        spec.sharedFont,
        1,
        'sans',
        false
      )
    : [];

  const allergenBoxH =
    allergenBoxPadY * 2 +
    allergenLines.length * spec.allergenLineH +
    (sharedLines.length > 0 ? sharedLines.length * spec.sharedLineH + 1.5 : 0);

  const allergenGapAboveCottage = cottageLines.length > 0 ? 4.5 : 0;
  const allergenBoxY = bottomAnchorTopY - allergenGapAboveCottage - allergenBoxH;
  const middleLimitY = allergenBoxY - (layoutId === '8-up' ? 4 : 6);

  // 2. Top Header Strip (Shop Name + Order # + Optional Contact)
  const orderText = item.orderNumber.trim();
  const orderWidthAllowance = orderText ? Math.min(contentW * 0.36, 94) : 0;
  const shopMaxW = orderText ? contentW - orderWidthAllowance - 6 : contentW;

  let cursorY = y;
  const headerElements: React.ReactNode[] = [];

  if (palette.headerBandFill) {
    headerElements.push(
      <rect
        key="h-band"
        x={x}
        y={y}
        width={w}
        height={spec.headerBandH}
        fill={palette.headerBandFill}
      />,
      <line
        key="h-brass"
        x1={x}
        y1={y + spec.headerBandH}
        x2={x + w}
        y2={y + spec.headerBandH}
        stroke={palette.accentStroke}
        strokeWidth={1.35}
      />
    );

    const hasSubContact = spec.showContactInHeader && contactLabel.length > 0 && layoutId === '4-up';
    const shopBaselineY = hasSubContact
      ? y + 11.5
      : y + spec.headerBandH / 2 + spec.shopFont * 0.34;

    headerElements.push(
      <text
        key="h-shop"
        x={contentX}
        y={shopBaselineY}
        fill={palette.headerBandTitleFill}
        fontFamily={palette.bodyFont}
        fontSize={spec.shopFont}
        fontWeight={700}
        letterSpacing={0.35}
        dominantBaseline="alphabetic"
      >
        {truncateToWidthPt(shopLabel.toUpperCase(), shopMaxW, spec.shopFont, 'sans', true)}
      </text>
    );

    if (hasSubContact) {
      headerElements.push(
        <text
          key="h-contact"
          x={contentX}
          y={y + 21.5}
          fill="#CBD5E1"
          fontFamily={palette.bodyFont}
          fontSize={spec.contactFont}
          dominantBaseline="alphabetic"
        >
          {truncateToWidthPt(contactLabel, shopMaxW, spec.contactFont, 'sans', false)}
        </text>
      );
    }

    if (orderText) {
      headerElements.push(
        <text
          key="h-order"
          x={rightX}
          y={y + spec.headerBandH / 2 + spec.orderFont * 0.34}
          fill={palette.headerBandMetaFill}
          fontFamily={palette.metaFont}
          fontSize={spec.orderFont}
          fontWeight={700}
          textAnchor="end"
          dominantBaseline="alphabetic"
        >
          {truncateToWidthPt(orderText, orderWidthAllowance, spec.orderFont, 'mono', true)}
        </text>
      );
    }

    cursorY = y + spec.headerBandH + (layoutId === '8-up' ? 5.5 : 8);
  } else {
    const topOffset = palette.topAccentBarFill ? 3 : 0;
    const shopY = y + topOffset + spec.padY + spec.shopFont * 0.85;

    headerElements.push(
      <text
        key="h-shop"
        x={contentX}
        y={shopY}
        fill={palette.shopFill}
        fontFamily={palette.bodyFont}
        fontSize={spec.shopFont}
        fontWeight={700}
        letterSpacing={0.3}
        dominantBaseline="alphabetic"
      >
        {truncateToWidthPt(shopLabel.toUpperCase(), shopMaxW, spec.shopFont, 'sans', true)}
      </text>
    );

    if (orderText) {
      headerElements.push(
        <text
          key="h-order"
          x={rightX}
          y={shopY}
          fill={palette.orderTagFill}
          fontFamily={palette.metaFont}
          fontSize={spec.orderFont}
          fontWeight={700}
          textAnchor="end"
          dominantBaseline="alphabetic"
        >
          {truncateToWidthPt(orderText, orderWidthAllowance, spec.orderFont, 'mono', true)}
        </text>
      );
    }

    let ruleY = shopY + 4.5;
    if (spec.showContactInHeader && contactLabel) {
      const contactY = shopY + spec.contactFont + 2.5;
      headerElements.push(
        <text
          key="h-contact"
          x={contentX}
          y={contactY}
          fill={palette.mutedFill}
          fontFamily={palette.bodyFont}
          fontSize={spec.contactFont}
          dominantBaseline="alphabetic"
        >
          {truncateToWidthPt(contactLabel, contentW, spec.contactFont, 'sans', false)}
        </text>
      );
      ruleY = contactY + 4.5;
    }

    if (palette.showBotanicalMotif) {
      headerElements.push(
        <g key="h-botanical">
          {renderBotanicalDivider(contentX, ruleY, contentW, palette.accentStroke)}
        </g>
      );
    } else {
      headerElements.push(
        <line
          key="h-rule"
          x1={contentX}
          y1={ruleY}
          x2={rightX}
          y2={ruleY}
          stroke={palette.accentStroke}
          strokeWidth={0.7}
        />
      );
    }

    cursorY = ruleY + (layoutId === '8-up' ? 5 : 7);
  }

  // 3. Product Name (Primary Visual Anchor)
  const productTitle = item.productName.trim() || 'Homemade Item';
  const productLines = wrapTextToLines(
    productTitle,
    contentW,
    spec.productFont,
    spec.productMaxLines,
    palette.headingFontKind,
    true
  );

  const productStartY = cursorY + spec.productFont * 0.85;
  cursorY =
    productStartY +
    (productLines.length - 1) * spec.productLineH +
    (layoutId === '8-up' ? 3.5 : 5);

  // 4. Variant / Weight, Quantity & Customer Row
  const leftMetaParts = [
    item.variantOrWeight.trim(),
    item.quantityLabel.trim(),
  ].filter(Boolean);
  const leftMetaText = leftMetaParts.join(' · ');
  const customerText = item.customerName.trim()
    ? `For: ${item.customerName.trim()}`
    : '';

  const hasMetaRow = leftMetaText.length > 0 || customerText.length > 0;
  let metaRowY = cursorY;
  if (hasMetaRow) {
    metaRowY = cursorY + spec.metaFont * 0.85;
    cursorY = metaRowY + (layoutId === '8-up' ? 3.5 : 4.5);
  }

  // 5. Dates & Storage Row
  const dateParts: string[] = [];
  if (item.madeDate.trim()) {
    dateParts.push(`Made: ${item.madeDate.trim()}`);
  }
  if (item.bestByDate.trim()) {
    dateParts.push(`Best By: ${item.bestByDate.trim()}`);
  }
  const dateSummary = dateParts.join('  ·  ');
  const storageText = item.storageNote.trim();

  let dateRowY: number | null = null;
  let storageSeparateY: number | null = null;

  if (layoutId === '4-up') {
    if (dateSummary) {
      dateRowY = cursorY + spec.dateFont * 0.85;
      cursorY = dateRowY + 4;
    }
    if (storageText) {
      storageSeparateY = cursorY + spec.dateFont * 0.85;
      cursorY = storageSeparateY + 5;
    }
  } else {
    const combinedDatesStorage = [dateSummary, storageText]
      .filter(Boolean)
      .join(' · ');
    if (combinedDatesStorage) {
      dateRowY = cursorY + spec.dateFont * 0.85;
      cursorY = dateRowY + (layoutId === '8-up' ? 4 : 5);
    }
  }

  // Soft hairline separator before Ingredients block
  const showMiddleRule = cursorY + 4 < middleLimitY - spec.ingLineH;
  const middleRuleY = cursorY;
  if (showMiddleRule) {
    cursorY = middleRuleY + (layoutId === '8-up' ? 5 : 6.5);
  }

  // 6. Flexible Middle Zone: Ingredients + Optional Order Note (strictly clamped to middleLimitY)
  const rawOrderNote = item.orderNote.trim();
  const rawIngredients = item.ingredients.trim();
  const availableMiddleH = Math.max(0, middleLimitY - cursorY);

  let noteLines: string[] = [];
  let reservedNoteH = 0;

  if (rawOrderNote && availableMiddleH >= spec.noteLineH + (rawIngredients ? spec.ingLineH + 3 : 0)) {
    const noteMaxLines = layoutId === '4-up' ? 2 : 1;
    noteLines = wrapTextToLines(
      `Note: ${rawOrderNote}`,
      contentW,
      spec.noteFont,
      noteMaxLines,
      'sans',
      false
    );
    reservedNoteH = noteLines.length * spec.noteLineH + 3;
  }

  const availIngH = Math.max(0, availableMiddleH - reservedNoteH);
  const maxIngLines = Math.max(0, Math.floor((availIngH + 1.5) / spec.ingLineH));
  const ingredientLines =
    rawIngredients && maxIngLines > 0
      ? wrapTextToLines(
          `Ingredients: ${rawIngredients}`,
          contentW,
          spec.ingFont,
          maxIngLines,
          'sans',
          false
        )
      : [];

  const ingStartY = cursorY + spec.ingFont * 0.85;
  const noteStartY =
    ingredientLines.length > 0
      ? ingStartY + ingredientLines.length * spec.ingLineH + 2
      : cursorY + spec.noteFont * 0.85;

  return (
    <g key={keyId}>
      {/* Label background & frame */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={palette.labelFill}
        stroke={palette.labelBorder}
        strokeWidth={palette.labelBorderWidth}
      />

      {/* Warm Bakery top accent bar */}
      {palette.topAccentBarFill ? (
        <rect x={x} y={y} width={w} height={3} fill={palette.topAccentBarFill} />
      ) : null}

      {/* Top Header Strip */}
      {headerElements}

      {/* Product Title */}
      {productLines.map((line, idx) => (
        <text
          key={`prod-${idx}`}
          x={contentX}
          y={productStartY + idx * spec.productLineH}
          fill={palette.headingFill}
          fontFamily={palette.headingFont}
          fontSize={spec.productFont}
          fontWeight={700}
          dominantBaseline="alphabetic"
        >
          {line}
        </text>
      ))}

      {/* Variant / Net Wt + Customer Row */}
      {hasMetaRow ? (
        <g>
          {leftMetaText ? (
            <text
              x={contentX}
              y={metaRowY}
              fill={palette.bodyFill}
              fontFamily={palette.bodyFont}
              fontSize={spec.metaFont}
              fontWeight={600}
              dominantBaseline="alphabetic"
            >
              {truncateToWidthPt(
                leftMetaText,
                customerText ? contentW * 0.56 : contentW,
                spec.metaFont,
                'sans',
                true
              )}
            </text>
          ) : null}
          {customerText ? (
            <text
              x={rightX}
              y={metaRowY}
              fill={palette.headingFill}
              fontFamily={palette.bodyFont}
              fontSize={spec.metaFont}
              fontWeight={700}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              {truncateToWidthPt(
                customerText,
                leftMetaText ? contentW * 0.42 : contentW,
                spec.metaFont,
                'sans',
                true
              )}
            </text>
          ) : null}
        </g>
      ) : null}

      {/* Dates & Storage */}
      {layoutId === '4-up' ? (
        <>
          {dateRowY !== null && dateSummary ? (
            <text
              x={contentX}
              y={dateRowY}
              fill={palette.mutedFill}
              fontFamily={palette.metaFont}
              fontSize={spec.dateFont}
              dominantBaseline="alphabetic"
            >
              {truncateToWidthPt(dateSummary, contentW, spec.dateFont, 'mono', false)}
            </text>
          ) : null}
          {storageSeparateY !== null && storageText ? (
            <text
              x={contentX}
              y={storageSeparateY}
              fill={palette.mutedFill}
              fontFamily={palette.bodyFont}
              fontSize={spec.dateFont}
              dominantBaseline="alphabetic"
            >
              {truncateToWidthPt(storageText, contentW, spec.dateFont, 'sans', false)}
            </text>
          ) : null}
        </>
      ) : dateRowY !== null ? (
        <text
          x={contentX}
          y={dateRowY}
          fill={palette.mutedFill}
          fontFamily={palette.bodyFont}
          fontSize={spec.dateFont}
          dominantBaseline="alphabetic"
        >
          {truncateToWidthPt(
            [dateSummary, storageText].filter(Boolean).join(' · '),
            contentW,
            spec.dateFont,
            'sans',
            false
          )}
        </text>
      ) : null}

      {/* Subtle hairline divider above Ingredients */}
      {showMiddleRule ? (
        <line
          x1={contentX}
          y1={middleRuleY}
          x2={rightX}
          y2={middleRuleY}
          stroke={palette.softRuleStroke}
          strokeWidth={0.55}
        />
      ) : null}

      {/* Ingredients Lines */}
      {ingredientLines.map((line, idx) => (
        <text
          key={`ing-${idx}`}
          x={contentX}
          y={ingStartY + idx * spec.ingLineH}
          fill={palette.bodyFill}
          fontFamily={palette.bodyFont}
          fontSize={spec.ingFont}
          fontWeight={400}
          dominantBaseline="alphabetic"
        >
          {line}
        </text>
      ))}

      {/* Optional Order / Handling Note */}
      {noteLines.map((line, idx) => (
        <text
          key={`note-${idx}`}
          x={contentX}
          y={noteStartY + idx * spec.noteLineH}
          fill={palette.mutedFill}
          fontFamily={palette.bodyFont}
          fontSize={spec.noteFont}
          fontWeight={600}
          dominantBaseline="alphabetic"
        >
          {line}
        </text>
      ))}

      {/* Anchored US FDA Allergen Callout Box */}
      <g>
        <rect
          x={contentX}
          y={allergenBoxY}
          width={contentW}
          height={allergenBoxH}
          fill={palette.allergenBgFill}
          stroke={palette.allergenBorderStroke}
          strokeWidth={palette.allergenBorderWidth}
        />
        {allergenLines.map((line, idx) => (
          <text
            key={`alg-${idx}`}
            x={contentX + allergenBoxPadX}
            y={
              allergenBoxY +
              allergenBoxPadY +
              spec.allergenFont * 0.85 +
              idx * spec.allergenLineH
            }
            fill={palette.allergenTitleFill}
            fontFamily={palette.bodyFont}
            fontSize={spec.allergenFont}
            fontWeight={700}
            dominantBaseline="alphabetic"
          >
            {line}
          </text>
        ))}
        {sharedLines.map((line, idx) => (
          <text
            key={`shared-${idx}`}
            x={contentX + allergenBoxPadX}
            y={
              allergenBoxY +
              allergenBoxPadY +
              allergenLines.length * spec.allergenLineH +
              spec.sharedFont * 0.85 +
              1 +
              idx * spec.sharedLineH
            }
            fill={palette.allergenTextFill}
            fontFamily={palette.bodyFont}
            fontSize={spec.sharedFont}
            fontWeight={400}
            dominantBaseline="alphabetic"
          >
            {line}
          </text>
        ))}
      </g>

      {/* Anchored Cottage Food Compliance Notice */}
      {cottageLines.map((line, idx) => (
        <text
          key={`cot-${idx}`}
          x={contentX}
          y={bottomAnchorTopY + (idx + 1) * spec.cottageLineH - 1}
          fill={palette.mutedFill}
          fontFamily={palette.bodyFont}
          fontSize={spec.cottageFont}
          dominantBaseline="alphabetic"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

export function LabelSheetCanvas({
  formState,
  paper,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: LabelSheetCanvasProps) {
  const palette = THEME_PALETTES[formState.themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === formState.themeId) ??
    THEME_OPTIONS[0];
  const layout = LAYOUT_MAP[formState.layoutId];
  const pages = getSheetPages(formState);
  const pageCount = pages.length;

  // Strictly enforce Conditional Footer Watermark Rule:
  // Render ONLY when user is free AND selected theme is free. NEVER on Pro themes.
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const sheetHeaderY = innerY + 8;
  const gridTopY = innerY + 18;
  const gridBottomY = innerY + innerH - 18;
  const gridH = gridBottomY - gridTopY;
  const footerY = innerY + innerH - 4;

  const colGap = 12;
  const rowGap = 10;
  const cellW = (innerW - colGap * (layout.cols - 1)) / layout.cols;
  const cellH = (gridH - rowGap * (layout.rows - 1)) / layout.rows;

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  const sheetLabelTitle = formState.businessName.trim() || 'Home-Based Business';
  const modeSummary =
    formState.labelMode === 'batch'
      ? `Single Batch · ${layout.name}`
      : `Order List (${formState.orderItems.length} ${formState.orderItems.length === 1 ? 'order' : 'orders'}) · ${layout.name}`;

  return (
    <>
      {pages.map((pageSlots, pageIndex) => {
        const pageNumber = pageIndex + 1;

        return (
          <div
            key={`${paper.id}-${formState.layoutId}-${pageNumber}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={`${sheetLabelTitle} ${layout.name} - Page ${pageNumber} of ${pageCount}`}
            >
              {/* Full-bleed flat page background */}
              <rect
                x={0}
                y={0}
                width={widthPt}
                height={heightPt}
                fill={palette.pageFill}
              />

              {/* Subtle Sheet Micro-Header (outside cut lines, inside 36pt safe margin) */}
              <text
                x={innerX}
                y={sheetHeaderY}
                fill="#64748B"
                fontFamily={FONT_SANS}
                fontSize={7.5}
                fontWeight={600}
                dominantBaseline="alphabetic"
              >
                {truncateToWidthPt(
                  `${sheetLabelTitle}  ·  ${modeSummary}`,
                  innerW * 0.78,
                  7.5,
                  'sans',
                  true
                )}
              </text>
              <text
                x={innerX + innerW}
                y={sheetHeaderY}
                fill="#64748B"
                fontFamily={FONT_MONO}
                fontSize={7.2}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {paper.id === 'a4' ? layout.approxSizeMm : layout.approxSizeIn}
              </text>

              {/* Optional Dashed Outer Cut Guides between & around labels */}
              {formState.showCutLines ? (
                <g>
                  {/* Vertical center cut line */}
                  <line
                    x1={innerX + cellW + colGap / 2}
                    y1={gridTopY - 4}
                    x2={innerX + cellW + colGap / 2}
                    y2={gridBottomY + 4}
                    stroke={palette.cutLineStroke}
                    strokeWidth={0.5}
                    strokeDasharray="3 3"
                  />
                  {/* Horizontal cut lines between rows */}
                  {Array.from({ length: layout.rows - 1 }, (_, r) => {
                    const cutY = gridTopY + (r + 1) * cellH + r * rowGap + rowGap / 2;
                    return (
                      <line
                        key={`hcut-${r}`}
                        x1={innerX - 4}
                        y1={cutY}
                        x2={innerX + innerW + 4}
                        y2={cutY}
                        stroke={palette.cutLineStroke}
                        strokeWidth={0.5}
                        strokeDasharray="3 3"
                      />
                    );
                  })}
                  {/* Outer corner crop ticks */}
                  {[
                    [innerX - 4, gridTopY, innerX - 1, gridTopY],
                    [innerX, gridTopY - 4, innerX, gridTopY - 1],
                    [innerX + innerW + 1, gridTopY, innerX + innerW + 4, gridTopY],
                    [innerX + innerW, gridTopY - 4, innerX + innerW, gridTopY - 1],
                    [innerX - 4, gridBottomY, innerX - 1, gridBottomY],
                    [innerX, gridBottomY + 1, innerX, gridBottomY + 4],
                    [innerX + innerW + 1, gridBottomY, innerX + innerW + 4, gridBottomY],
                    [innerX + innerW, gridBottomY + 1, innerX + innerW, gridBottomY + 4],
                  ].map(([x1, y1, x2, y2], idx) => (
                    <line
                      key={`tick-${idx}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={palette.cutLineStroke}
                      strokeWidth={0.6}
                    />
                  ))}
                </g>
              ) : null}

              {/* Label Grid Cards */}
              {pageSlots.map((slotItem, slotIndex) => {
                const col = slotIndex % layout.cols;
                const row = Math.floor(slotIndex / layout.cols);
                const cellX = innerX + col * (cellW + colGap);
                const cellY = gridTopY + row * (cellH + rowGap);

                return renderLabelCard({
                  keyId: `p${pageNumber}-s${slotIndex}`,
                  item: slotItem,
                  x: cellX,
                  y: cellY,
                  w: cellW,
                  h: cellH,
                  layoutId: formState.layoutId,
                  palette,
                  formState,
                });
              })}

              {/* Footer Metadata & Conditional Free-Theme Centered Watermark */}
              <text
                x={innerX}
                y={footerY}
                fill="#64748B"
                fontFamily={FONT_MONO}
                fontSize={7.2}
                dominantBaseline="alphabetic"
              >
                {`${paper.shortLabel} · ${formState.showCutLines ? 'Trim along dashed guides' : 'Print at 100% scale'}`}
              </text>

              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill="#999999"
                  fontFamily={FONT_SANS}
                  fontSize={7.5}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              <text
                x={innerX + innerW}
                y={footerY}
                fill="#334155"
                fontFamily={FONT_MONO}
                fontSize={7.2}
                fontWeight={700}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {`Page ${pageNumber} of ${pageCount}`}
              </text>
            </svg>
          </div>
        );
      })}
    </>
  );
}
