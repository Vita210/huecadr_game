import { useCallback, useEffect, useRef, useState } from 'react';
import { load, save } from './storage.js';
import { roundPoints } from './scoring.js';

const now = () => performance.now() / 1000;

// Hitung mundur. resetKey berubah -> timer mulai dari awal. penalize(detik) memotong waktu.
export function useTimer({ limit, running, resetKey, onEnd }) {
  const endAt = useRef(0);
  const fired = useRef(false);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;
  const [left, setLeft] = useState(limit);

  useEffect(() => {
    endAt.current = now() + limit;
    fired.current = false;
    setLeft(limit);
  }, [limit, resetKey]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const l = Math.max(0, endAt.current - now());
      setLeft(l);
      if (l <= 0 && !fired.current) {
        fired.current = true;
        onEndRef.current?.();
      }
    }, 100);
    return () => clearInterval(id);
  }, [running, resetKey]);

  const getLeft = useCallback(() => Math.max(0, endAt.current - now()), []);
  const penalize = useCallback((sec) => {
    endAt.current -= sec;
    setLeft(Math.max(0, endAt.current - now()));
  }, []);
  return { left, getLeft, penalize };
}

// Mesin 5 ronde berbatas waktu (Hue Swap, Off Hue, Hue Hunt).
// Ronde selesai penuh -> poin penuh + bonus waktu. Waktu habis -> game berakhir,
// ronde itu hanya dihitung dari yang benar, ronde berikutnya 0.
export function useTimedRounds(limits) {
  const [round, setRound] = useState(0);
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('playing'); // playing | between | done
  const [reason, setReason] = useState(null);      // 'complete' | 'time'
  const progress = useRef({ correct: 0, total: 0, misses: 0 });
  const statusRef = useRef('playing');
  statusRef.current = status;
  const pause = useRef(null);
  useEffect(() => () => clearTimeout(pause.current), []);

  const record = (timedOut, left) => {
    const p = progress.current;
    const limit = limits[round];
    const entry = {
      round: round + 1, ...p, limit, timeLeft: left, timedOut,
      points: roundPoints({ ...p, timeLeft: left, limit, completed: !timedOut }),
    };
    setResults((r) => [...r, entry]);
  };

  const endByTime = () => {
    if (statusRef.current !== 'playing') return;
    statusRef.current = 'done';
    record(true, 0);
    setReason('time');
    setStatus('done');
  };

  const timer = useTimer({ limit: limits[round], running: status === 'playing', resetKey: round, onEnd: endByTime });

  const finishRound = () => {
    if (statusRef.current !== 'playing') return;
    record(false, timer.getLeft());
    if (round >= limits.length - 1) {
      statusRef.current = 'done';
      setReason('complete');
      setStatus('done');
    } else {
      statusRef.current = 'between';
      setStatus('between');
      pause.current = setTimeout(() => {
        progress.current = { correct: 0, total: 0, misses: 0 };
        setRound((r) => r + 1);
        setStatus('playing');
      }, 700);
    }
  };

  const setProgress = (patch) => { progress.current = { ...progress.current, ...patch }; };
  const total = results.reduce((a, r) => a + r.points, 0);
  return { round, status, reason, results, total, timer, setProgress, finishRound, penalize: timer.penalize };
}

// Skor terbaik per kunci. Disimpan saat game selesai.
export function useBest(key, total, done) {
  const [best, setBest] = useState(() => load(key, 0));
  useEffect(() => {
    if (!done) return;
    const prev = load(key, 0);
    if (total > prev) save(key, total);
    setBest(Math.max(prev, total));
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return Math.max(best, done ? total : 0);
}

// true selama beberapa saat setelah komponen muncul (untuk animasi masuk).
export function useEnter(ms = 900) {
  const [enter, setEnter] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setEnter(false), ms);
    return () => clearTimeout(id);
  }, [ms]);
  return enter;
}
