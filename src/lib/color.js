// Fungsi warna dan acak yang dipakai semua game.
export const mod360 = (h) => ((h % 360) + 360) % 360;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const hsl = (h, s, l) => `hsl(${mod360(h).toFixed(1)}, ${s}%, ${Number(l).toFixed(1)}%)`;

// Selisih hue itu melingkar: 350 dan 10 berjarak 20, bukan 340.
export const hueDiff = (a, b) => {
  const d = Math.abs(mod360(a) - mod360(b));
  return Math.min(d, 360 - d);
};
// Arah terpendek dari hue "from" ke "to": positif = naikkan, negatif = turunkan.
export const hueDir = (from, to) => ((mod360(to) - mod360(from) + 540) % 360) - 180;

export function hsvCss(h, s, v) {
  const S = s / 100, V = v / 100;
  const k = (n) => (n + h / 60) % 6;
  const f = (n) => V - V * S * Math.max(0, Math.min(k(n), 4 - k(n), 1));
  return `rgb(${Math.round(f(5) * 255)}, ${Math.round(f(3) * 255)}, ${Math.round(f(1) * 255)})`;
}

export const rand = (min, max, rng = Math.random) => Math.floor(rng() * (max - min + 1)) + min;

export function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Pengacak dengan seed (mulberry32): seed sama -> urutan sama (dipakai puzzle harian Huedle).
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Kode tanggal, misalnya 20261204. offset -1 = kemarin.
export function dayCode(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

// Grid gradasi: hue naik ke kanan (+ sedikit ke bawah), terang turun ke bawah.
export function gradientGrid(cols, rows, { hue, hSpan, vShift = 0, lTop, lBottom, s }) {
  const out = [];
  for (let y = 0; y < rows; y++) {
    const ty = rows > 1 ? y / (rows - 1) : 0;
    for (let x = 0; x < cols; x++) {
      const tx = cols > 1 ? x / (cols - 1) : 0;
      const h = mod360(hue + hSpan * tx + vShift * ty);
      const l = lTop + (lBottom - lTop) * ty;
      out.push({ h, s, l, css: hsl(h, s, l) });
    }
  }
  return out;
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec - 1e-9));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
