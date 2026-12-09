// Semua warna direpresentasikan sebagai { r, g, b, a } (r,g,b: 0-255, a: 0-1)
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const hex2 = (n) => Math.round(n).toString(16).padStart(2, '0');

export function parseColor(input) {
  const s = input.trim().toLowerCase();
  let m;
  if ((m = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s))) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  const num = '(-?\\d*\\.?\\d+)(%?)';
  const sep = '[\\s,/]+';
  if ((m = new RegExp(`^rgba?\\(\\s*${num}${sep}${num}${sep}${num}(?:${sep}${num})?\\s*\\)$`).exec(s))) {
    const ch = (v, p) => clamp(p ? (parseFloat(v) * 255) / 100 : parseFloat(v), 0, 255);
    return { r: ch(m[1], m[2]), g: ch(m[3], m[4]), b: ch(m[5], m[6]), a: m[7] !== undefined ? clamp(m[8] ? parseFloat(m[7]) / 100 : parseFloat(m[7]), 0, 1) : 1 };
  }
  if ((m = new RegExp(`^hsla?\\(\\s*(-?\\d*\\.?\\d+)(?:deg)?${sep}${num}${sep}${num}(?:${sep}${num})?\\s*\\)$`).exec(s))) {
    const c = hslToRgb(parseFloat(m[1]), clamp(parseFloat(m[2]), 0, 100), clamp(parseFloat(m[4]), 0, 100));
    return { ...c, a: m[6] !== undefined ? clamp(m[7] ? parseFloat(m[6]) / 100 : parseFloat(m[6]), 0, 1) : 1 };
  }
  return null;
}

export function toHex({ r, g, b, a }) {
  return '#' + hex2(r) + hex2(g) + hex2(b) + (a < 1 ? hex2(a * 255) : '');
}

export function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return { h, s: s * 100, l: l * 100 };
}

export function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

export function rgbToHsv({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const { h } = rgbToHsl({ r: r * 255, g: g * 255, b: b * 255 });
  return { h, s: max ? (d / max) * 100 : 0, v: max * 100 };
}

export function rgbToCmyk({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return { c: ((1 - r - k) / (1 - k)) * 100, m: ((1 - g - k) / (1 - k)) * 100, y: ((1 - b - k) / (1 - k)) * 100, k: k * 100 };
}

const r0 = (n) => Math.round(n);
const r1 = (n) => Math.round(n * 10) / 10;

export function formats(c) {
  const hsl = rgbToHsl(c), hsv = rgbToHsv(c), cmyk = rgbToCmyk(c);
  const a = c.a < 1 ? r1(c.a * 100) / 100 : null;
  return [
    ['HEX', toHex(c).toUpperCase()],
    ['RGB', a === null ? `rgb(${r0(c.r)}, ${r0(c.g)}, ${r0(c.b)})` : `rgba(${r0(c.r)}, ${r0(c.g)}, ${r0(c.b)}, ${a})`],
    ['HSL', a === null ? `hsl(${r0(hsl.h)}, ${r0(hsl.s)}%, ${r0(hsl.l)}%)` : `hsla(${r0(hsl.h)}, ${r0(hsl.s)}%, ${r0(hsl.l)}%, ${a})`],
    ['HSV', `hsv(${r0(hsv.h)}, ${r0(hsv.s)}%, ${r0(hsv.v)}%)`],
    ['CMYK', `cmyk(${r0(cmyk.c)}%, ${r0(cmyk.m)}%, ${r0(cmyk.y)}%, ${r0(cmyk.k)}%)`],
  ];
}

// WCAG 2.x
export function luminance({ r, g, b }) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
export function contrast(c1, c2) {
  const a = luminance(c1), b = luminance(c2);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function mix(c, target, t) {
  return { r: c.r + (target.r - c.r) * t, g: c.g + (target.g - c.g) * t, b: c.b + (target.b - c.b) * t, a: c.a };
}
export function rotate(c, deg) {
  const { h, s, l } = rgbToHsl(c);
  return { ...hslToRgb(h + deg, s, l), a: c.a };
}
