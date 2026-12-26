// Tingkat dan batas waktu per ronde. Waktu dalam detik.
export const SWAP = {
  easy:   { bars: [4, 4, 5, 5, 6],  time: [40, 40, 50, 50, 60], span: [220, 220, 200, 200, 180] },
  medium: { bars: [5, 6, 6, 7, 8],  time: [45, 55, 55, 65, 75], span: [150, 140, 130, 120, 110] },
  hard:   { bars: [6, 7, 8, 9, 10], time: [50, 60, 70, 80, 90], span: [80, 70, 60, 55, 50] },
};
export const OFF = { cols: 8, rows: 6, pairs: [1, 2, 2, 3, 3], time: [30, 30, 45, 45, 60], span: [140, 130, 120, 110, 100] };
export const HUNT = { cols: 8, rows: 5, odd: 5, time: [20, 22, 25, 28, 30], delta: [14, 11, 8, 6, 4], penalty: 3 };
export const ECHO = { memorize: [3, 3, 2.5, 2, 1.5] };
export const HUEDLE = { maxGuesses: 5, tolerance: { h: [6, 20], s: [5, 15], l: [5, 15] } };
