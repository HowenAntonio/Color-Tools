// Generator palet per section halaman (hero, about, dst). Semua warna dibuat lewat HSL,
// lalu lightness-nya digeser sampai lolos kontras WCAG supaya hasilnya langsung layak pakai.
import { rgbToHsl, hslToRgb, toHex, contrast, luminance, mix } from './color.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const hsl = (h, s, l) => ({ ...hslToRgb(h, clamp(s, 0, 100), clamp(l, 0, 100)), a: 1 });

// Geser lightness `c` menjauhi `bg` sampai kontrasnya >= min
function fit(c, bg, min) {
  const { h, s, l } = rgbToHsl(c);
  const dir = luminance(bg) > 0.5 ? -1 : 1;
  let out = c, L = l;
  for (let i = 0; i < 60 && contrast(out, bg) < min; i++) {
    L += dir * 2;
    out = hsl(h, s, L);
  }
  return out;
}
// Geser lightness `c` menjauhi warna teks `on` sampai kontrasnya >= min
function fitOn(c, on, min) {
  const { h, s, l } = rgbToHsl(c);
  const dir = luminance(on) > 0.5 ? -1 : 1;
  let out = c, L = l;
  for (let i = 0; i < 60 && contrast(out, on) < min; i++) { L += dir * 1.5; out = hsl(h, s, L); }
  return out;
}
const pickOn = (c, h) => {
  const w = { r: 255, g: 255, b: 255, a: 1 }, k = hsl(h, 25, 8);
  return contrast(c, w) >= contrast(c, k) ? w : k;
};
function rng(seed) { // mulberry32
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export const SECTIONS = [
  { id: 'hero', name: 'Hero', tone: 'bold' },
  { id: 'about', name: 'About me', tone: 'light' },
  { id: 'features', name: 'Fitur / Layanan', tone: 'light' },
  { id: 'cta', name: 'Call to action', tone: 'bold' },
  { id: 'footer', name: 'Footer', tone: 'dark' },
];
export const TONES = [['light', 'Terang'], ['dark', 'Gelap'], ['bold', 'Berani']];
export const HARMONIES = [['analog', 'Analog'], ['complement', 'Komplementer'], ['triad', 'Triadik'], ['mono', 'Monokrom']];
const OFFSETS = { analog: [30, -30], complement: [180, 210], triad: [120, 240], mono: [0, 15] };

export function generate(base, { section = 'hero', tone = 'light', harmony = 'analog', seed = 0 } = {}) {
  const { h, s: s0, l: l0 } = rgbToHsl(base);
  const r = rng(seed * 7919 + 13);
  const jit = seed ? (r() - 0.5) * 24 : 0; // variasi hue untuk tombol "Variasi lain"
  const s = clamp(s0, 30, 92);
  const [o1, o2] = OFFSETS[harmony];
  const hs = h + o1 + jit, ha = h + o2 - jit;
  const dark = tone !== 'light';

  let bg, surface, border, text, muted;
  if (tone === 'light') {
    bg = hsl(h, 30, 98); surface = hsl(h, 25, 94); border = hsl(h, 20, 86); text = hsl(h, 30, 11); muted = hsl(h, 12, 40);
  } else if (tone === 'dark') {
    bg = hsl(h, 25, 8); surface = hsl(h, 22, 13); border = hsl(h, 18, 22); text = hsl(h, 15, 94); muted = hsl(h, 10, 66);
  } else {
    bg = hsl(h, s * 0.8, 15); surface = hsl(h, s * 0.65, 21); border = hsl(h, s * 0.5, 31); text = hsl(h, 20, 96); muted = hsl(h, 20, 78);
  }
  muted = fit(muted, bg, 4.5);

  const pl = dark ? clamp(l0, 58, 70) : clamp(l0, 36, 50);
  let primary = fit(hsl(h, s, pl), bg, 3);
  let secondary = fit(hsl(hs, clamp(s - 8, 30, 90), pl), bg, 3);
  let accent = fit(hsl(ha, clamp(s + 5, 40, 95), dark ? 66 : 46), bg, 3);
  let onPrimary = pickOn(primary, h);
  primary = fitOn(primary, onPrimary, 4.5);
  let bg2 = null;
  let btn = primary, onBtn = onPrimary;

  if (section === 'hero') bg2 = mix(bg, secondary, dark ? 0.28 : 0.16);
  if (section === 'cta') {
    // latar pakai warna brand penuh, tombol dibalik supaya menonjol
    const brand = fit(hsl(h, s, clamp(l0, 32, 46)), { r: 255, g: 255, b: 255, a: 1 }, 4.5);
    const on0 = pickOn(brand, h);
    bg = fitOn(brand, on0, 6); // sisakan ruang kontras untuk kartu yang sedikit lebih terang/gelap
    const on = pickOn(bg, h);
    const brand2 = bg;
    text = on; surface = mix(brand2, on, 0.1); border = mix(brand2, on, 0.28); muted = mix(on, brand2, 0.22);
    muted = fit(muted, bg, 4.5);
    primary = on; onPrimary = brand2;
    btn = on; onBtn = brand2;
    secondary = fit(secondary, bg, 3); accent = fit(accent, bg, 3);
  }
  if (section === 'footer') surface = mix(bg, text, 0.06);

  const roles = [
    ['bg', 'Latar', bg],
    ...(bg2 ? [['bg2', 'Latar (ujung gradien)', bg2]] : []),
    ['surface', 'Kartu / surface', surface],
    ['border', 'Border', border],
    ['text', 'Teks', text],
    ['muted', 'Teks sekunder', muted],
    ['primary', 'Primary (tombol)', primary],
    ['onPrimary', 'Teks di atas primary', onPrimary],
    ['secondary', 'Secondary', secondary],
    ['accent', 'Accent', accent],
  ];
  const c = Object.fromEntries(roles.map(([k, , v]) => [k, v]));
  const checks = [
    ['Teks / latar', contrast(text, bg), 4.5],
    ['Teks sekunder / latar', contrast(muted, bg), 4.5],
    ['Teks tombol / tombol', contrast(onBtn, btn), 4.5],
    ['Tombol / latar', contrast(btn, bg), 3],
    ['Teks / kartu', contrast(text, surface), 4.5],
  ];
  return { roles, c, btn, onBtn, checks, gradient: bg2 ? `linear-gradient(135deg, ${toHex(bg)}, ${toHex(bg2)})` : toHex(bg) };
}

const slug = (k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
export function exportTheme(roles, kind) {
  const hex = ([k, , v]) => [k, toHex(v).toUpperCase()];
  if (kind === 'css') return ':root {\n' + roles.map((r) => { const [k, v] = hex(r); return `  --${slug(k)}: ${v};`; }).join('\n') + '\n}';
  if (kind === 'tailwind') return '// tailwind.config.js → theme.extend.colors\n{\n' + roles.map((r) => { const [k, v] = hex(r); return `  '${slug(k)}': '${v}',`; }).join('\n') + '\n}';
  return JSON.stringify(Object.fromEntries(roles.map(hex)), null, 2);
}
