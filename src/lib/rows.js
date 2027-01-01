import { fmtTime } from './color.js';
import { SCORE } from './scoring.js';

// Baris tabel hasil untuk game berbatas waktu. Ronde yang tidak tercapai = "Not reached".
export function timedRows(results) {
  return Array.from({ length: SCORE.rounds }, (_, i) => {
    const r = results[i];
    if (!r) return [i + 1, '-', 'Not reached', 0];
    return [r.round, `${r.correct}/${r.total}`, r.timedOut ? "Time's up" : fmtTime(r.timeLeft), r.points];
  });
}
export const TIMED_COLS = [{ label: 'Round' }, { label: 'Correct' }, { label: 'Time Left' }, { label: 'Points', num: true }];
export const noteFor = (reason, results) =>
  reason === 'complete' ? 'All 5 rounds completed' : `Time's up in round ${results.length}`;
export const cleared = (results) => results.filter((r) => !r.timedOut).length;

// Tabel hasil untuk game dengan satu garis waktu: satu baris per ronde + baris bonus waktu.
export const TIMELINE_COLS = [{ label: 'Round' }, { label: 'Correct' }, { label: 'Time' }, { label: 'Points', num: true }];
export function timelineRows(R) {
  const rows = Array.from({ length: SCORE.rounds }, (_, i) => {
    const r = R.results[i];
    if (!r) return [i + 1, '-', 'Not reached', 0];
    return [r.round, `${r.correct}/${r.total}`, fmtTime(r.spent), r.points];
  });
  rows.push(['Bonus', '-', R.reason === 'complete' ? `${fmtTime(R.leftAtEnd)} left` : 'Not earned', R.bonus]);
  return rows;
}
export const timelineCleared = (results) => results.filter((r) => r.completed).length;
