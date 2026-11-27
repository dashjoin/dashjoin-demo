// Code 39 barcodes as SVG - a small ES module library for the product-label widget, loaded with
// sdk.useLibrary('/assets/lib/code39-1.0.0.mjs'). Supports digits, '-' and space.
//
//   import { svg } from './code39-1.0.0.mjs';
//   svg('10248', { height: 60 })  ->  '<svg ...>...</svg>'

// bar, space, bar, ... (9 elements, 3 of them wide)
const PATTERNS = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn',
  '-': 'nwnnnnwnw', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn',
};

/** the bars of a text: [{x, width}] in modules (narrow = 1, wide = 3) and the total width */
export function bars(text) {
  const chars = '*' + String(text) + '*'; // start and stop character
  const result = [];
  let x = 0;
  for (const c of chars) {
    const pattern = PATTERNS[c];
    if (!pattern) throw new Error(`Code 39: cannot encode "${c}"`);
    [...pattern].forEach((e, i) => {
      const width = e === 'w' ? 3 : 1;
      if (i % 2 === 0) result.push({ x, width });
      x += width;
    });
    x += 1; // gap between characters
  }
  return { bars: result, width: x - 1 };
}

/** an SVG barcode; bars use currentColor, so it follows the text color */
export function svg(text, { height = 60 } = {}) {
  const { bars: b, width } = bars(text);
  const rects = b.map((r) => `<rect x="${r.x}" y="0" width="${r.width}" height="${height}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" fill="currentColor">${rects}</svg>`;
}
