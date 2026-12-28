// Tingkat dan batas waktu per ronde. Waktu dalam detik.
export const SWAP = {
  easy:   { bars: [4, 4, 5, 5, 6],  time: [15, 15, 20, 20, 25], span: [220, 220, 200, 200, 180] },
  medium: { bars: [5, 6, 6, 7, 8],  time: [20, 25, 25, 30, 35], span: [150, 140, 130, 120, 110] },
  hard:   { bars: [6, 7, 8, 9, 10], time: [30, 35, 40, 45, 50], span: [80, 70, 60, 55, 50] },
};
export const OFF = { cols: 8, rows: 6, pairs: [1, 2, 2, 3, 3], time: [30, 30, 45, 45, 60], span: [140, 130, 120, 110, 100] };
export const HUNT = { cols: 8, rows: 5, odd: 5, time: [20, 22, 25, 28, 30], delta: [14, 11, 8, 6, 4], penalty: 3 };
export const ECHO = { memorize: [3, 3, 2.5, 2, 1.5] };
export const HUEDLE = { maxGuesses: 5, tolerance: { h: [6, 20], s: [5, 15], l: [5, 15] } };
