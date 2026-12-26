// Penyimpanan sederhana di localStorage (skor terbaik, streak, hasil harian).
const PREFIX = 'huecade:';
export const load = (key, fallback) => {
  try {
    const v = localStorage.getItem(PREFIX + key);
    return v === null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
};
export const save = (key, value) => {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* penyimpanan penuh atau diblokir: abaikan */
  }
};
