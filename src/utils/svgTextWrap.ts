export type PdfFontKind = 'sans' | 'serif' | 'mono';

/**
 * Deterministic average character width ratio relative to font size for PDF-safe
 * standard fonts (Helvetica, Times, Courier). Slightly conservative so wrapped
 * text never overflows vector label cells in either browser preview or svg2pdf.js.
 */
function estimateCharWidthPt(
  char: string,
  fontSize: number,
  fontKind: PdfFontKind,
  isBold: boolean
): number {
  const boldFactor = isBold ? 1.06 : 1.0;

  if (fontKind === 'mono') {
    return fontSize * 0.61 * boldFactor;
  }

  const baseScale = fontKind === 'serif' ? 0.51 : 0.54;

  if (char === ' ') {
    return fontSize * 0.28;
  }
  if ('ilI1|!.,;:\'`·'.includes(char)) {
    return fontSize * 0.27 * boldFactor;
  }
  if ('fjrt()-/[]'.includes(char)) {
    return fontSize * 0.36 * boldFactor;
  }
  if ('mwMW@#%&'.includes(char)) {
    return fontSize * 0.82 * boldFactor;
  }
  if (char >= 'A' && char <= 'Z') {
    return fontSize * (baseScale + 0.14) * boldFactor;
  }
  if (char >= '0' && char <= '9') {
    return fontSize * 0.56 * boldFactor;
  }
  return fontSize * baseScale * boldFactor;
}

export function estimateTextWidthPt(
  text: string,
  fontSize: number,
  fontKind: PdfFontKind = 'sans',
  isBold = false
): number {
  let width = 0;
  for (let i = 0; i < text.length; i += 1) {
    width += estimateCharWidthPt(text[i], fontSize, fontKind, isBold);
  }
  return width;
}

export function truncateToWidthPt(
  text: string,
  maxWidthPt: number,
  fontSize: number,
  fontKind: PdfFontKind = 'sans',
  isBold = false
): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return '';
  }
  if (estimateTextWidthPt(cleaned, fontSize, fontKind, isBold) <= maxWidthPt) {
    return cleaned;
  }

  const ellipsis = '…';
  const ellipsisW = estimateTextWidthPt(ellipsis, fontSize, fontKind, isBold);
  let out = '';
  let accW = 0;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    const chW = estimateCharWidthPt(ch, fontSize, fontKind, isBold);
    if (accW + chW + ellipsisW > maxWidthPt) {
      break;
    }
    out += ch;
    accW += chW;
  }

  return `${out.trimEnd()}${ellipsis}`;
}

/**
 * Wrap text cleanly onto at most `maxLines` lines that fit inside `maxWidthPt`.
 * If text exceeds `maxLines`, the final line is cleanly truncated with an ellipsis.
 */
export function wrapTextToLines(
  rawText: string,
  maxWidthPt: number,
  fontSize: number,
  maxLines: number,
  fontKind: PdfFontKind = 'sans',
  isBold = false
): string[] {
  if (maxLines <= 0 || maxWidthPt <= 0) {
    return [];
  }

  const normalized = rawText.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return [];
  }

  const words = normalized.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    const candidateWidth = estimateTextWidthPt(candidate, fontSize, fontKind, isBold);

    if (candidateWidth <= maxWidthPt) {
      currentLine = candidate;
      continue;
    }

    if (currentLine) {
      lines.push(currentLine);
      if (lines.length === maxLines) {
        const remaining = words.slice(i).join(' ');
        const lastIdx = lines.length - 1;
        lines[lastIdx] = truncateToWidthPt(
          `${lines[lastIdx]} ${remaining}`,
          maxWidthPt,
          fontSize,
          fontKind,
          isBold
        );
        return lines;
      }
      currentLine = word;
    } else {
      // Single long word wider than maxWidthPt
      lines.push(truncateToWidthPt(word, maxWidthPt, fontSize, fontKind, isBold));
      if (lines.length === maxLines) {
        return lines;
      }
      currentLine = '';
    }
  }

  if (currentLine) {
    if (lines.length < maxLines) {
      lines.push(
        estimateTextWidthPt(currentLine, fontSize, fontKind, isBold) <= maxWidthPt
          ? currentLine
          : truncateToWidthPt(currentLine, maxWidthPt, fontSize, fontKind, isBold)
      );
    } else {
      const lastIdx = lines.length - 1;
      lines[lastIdx] = truncateToWidthPt(
        `${lines[lastIdx]} ${currentLine}`,
        maxWidthPt,
        fontSize,
        fontKind,
        isBold
      );
    }
  }

  return lines;
}
