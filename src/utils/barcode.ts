/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Generate a deterministic crisp barcode pattern for any code string (e.g. 89640001001)
export function generateBarcodeBars(code: string): number[] {
  const bars: number[] = [2, 1, 1, 2]; // Start sentinel
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    const charCode = code.charCodeAt(i);
    hash = (hash * 31 + charCode) % 100000;
    // Map charCode into 4-bar alternating black & white widths
    const b1 = (charCode % 3) + 1;
    const s1 = ((charCode >> 1) % 2) + 1;
    const b2 = ((charCode >> 2) % 3) + 1;
    const s2 = ((charCode >> 3) % 2) + 1;
    bars.push(b1, s1, b2, s2);
  }
  bars.push(2, 1, 2, 2); // Stop sentinel
  return bars;
}

export function renderBarcodeSvg(code: string, width = 180, height = 50, showText = true): string {
  const bars = generateBarcodeBars(code);
  const totalUnits = bars.reduce((a, b) => a + b, 0);
  const unitWidth = width / totalUnits;

  let currentX = 0;
  const rects: string[] = [];

  for (let i = 0; i < bars.length; i++) {
    const barWidth = bars[i] * unitWidth;
    // Even indices are dark bars, odd are white spaces
    if (i % 2 === 0) {
      rects.push(`<rect x="${currentX.toFixed(2)}" y="0" width="${barWidth.toFixed(2)}" height="${height - (showText ? 14 : 0)}" fill="#111827" />`);
    }
    currentX += barWidth;
  }

  const textElement = showText
    ? `<text x="${width / 2}" y="${height - 2}" text-anchor="middle" font-family="monospace" font-size="11" font-weight="600" fill="#111827">${code}</text>`
    : '';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-width: 100%; height: auto;">
      ${rects.join('')}
      ${textElement}
    </svg>
  `;
}
