// Aturan skor (lihat Hueva_Scoring_Structure.xlsx). Ubah angka di sini setelah playtest.
export const SCORE = {
  rounds: 5,
  accuracy: 120,        // poin maksimal dari jawaban benar per ronde
  speed: 80,            // bonus waktu maksimal, hanya kalau ronde selesai
  missPenalty: 10,      // pengurangan poin per ketukan meleset (Off Hue)
  echoMultiplier: 2,    // Hue Echo: kemiripan 0-100 x 2 = maks 200 per ronde
  threeStars: 800,
  twoStars: 500,
};

export function roundPoints({ correct, total, timeLeft = 0, limit = 1, misses = 0, completed = false }) {
  if (!total) return 0;
  let p = (SCORE.accuracy * correct) / total;
  if (completed) p += SCORE.speed * Math.min(1, timeLeft / limit);
  return Math.max(0, Math.round(p - misses * SCORE.missPenalty));
}

// Game dengan satu garis waktu untuk seluruh 5 ronde (Off Hue dan Hue Hunt):
// tiap ronde bernilai maks 160 (dari yang benar), ditambah bonus maks 200 dari sisa waktu
// kalau kelima ronde selesai. Total maksimal tetap 1000.
export const TIMELINE = { accuracy: 160, bonus: 200 };
export function timelinePoints({ correct, total, misses = 0 }) {
  if (!total) return 0;
  return Math.max(0, Math.round((TIMELINE.accuracy * correct) / total - misses * SCORE.missPenalty));
}

export const starsFor = (score) =>
  score >= SCORE.threeStars ? 3 : score >= SCORE.twoStars ? 2 : 1;
