import { useCallback, useEffect, useRef, useState } from 'react';
import { load, save } from './storage.js';
import { roundPoints, SCORE, TIMELINE, timelinePoints } from './scoring.js';

const now = () => performance.now() / 1000;

// Hitung mundur. resetKey berubah -> timer mulai dari awal. penalize(detik) memotong waktu.
// running=false menjeda timer (sisa waktu disimpan) dan running=true melanjutkannya.
export function useTimer({ limit, running, resetKey, onEnd }) {
  const endAt = useRef(0);
  const remain = useRef(limit);
  const fired = useRef(false);
  const runningRef = useRef(running);
  runningRef.current = running;
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;
  const [left, setLeft] = useState(limit);

  useEffect(() => {
    remain.current = limit;
    endAt.current = now() + limit;
    fired.current = false;
    setLeft(limit);
  }, [limit, resetKey]);

  useEffect(() => {
    if (!running) return undefined;
    endAt.current = now() + remain.current;
    const id = setInterval(() => {
      const l = Math.max(0, endAt.current - now());
      setLeft(l);
      if (l <= 0 && !fired.current) {
        fired.current = true;
        onEndRef.current?.();
      }
    }, 100);
    return () => {
      clearInterval(id);
      remain.current = Math.max(0, endAt.current - now());
    };
  }, [running, resetKey]);

  const getLeft = useCallback(
    () => (runningRef.current ? Math.max(0, endAt.current - now()) : remain.current), []);
  const penalize = useCallback((sec) => {
    if (runningRef.current) {
      endAt.current -= sec;
      setLeft(Math.max(0, endAt.current - now()));
    } else {
      remain.current = Math.max(0, remain.current - sec);
    }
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

// Mesin 5 ronde dengan SATU garis waktu untuk seluruh permainan (Off Hue dan Hue Hunt).
// Timer berjalan terus antar ronde (dijeda sebentar saat transisi). Kalau waktu habis, game berakhir:
// ronde yang berjalan dihitung dari yang benar saja. Kalau kelima ronde selesai, sisa waktu jadi bonus.
export function useTimelineRounds(totalSeconds) {
  const [round, setRound] = useState(0);
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('playing'); // playing | between | done
  const [reason, setReason] = useState(null);      // 'complete' | 'time'
  const [bonus, setBonus] = useState(0);
  const [leftAtEnd, setLeftAtEnd] = useState(0);
  const progress = useRef({ correct: 0, total: 0, misses: 0 });
  const statusRef = useRef('playing');
  statusRef.current = status;
  const roundStart = useRef(totalSeconds); // sisa waktu saat ronde ini mulai
  const pause = useRef(null);
  useEffect(() => () => clearTimeout(pause.current), []);

  const record = (completed, left) => {
    const p = progress.current;
    setResults((r) => [...r, {
      round: round + 1, ...p, completed,
      spent: Math.max(0, roundStart.current - left),
      points: timelinePoints(p),
    }]);
  };

  const endByTime = () => {
    if (statusRef.current !== 'playing') return;
    statusRef.current = 'done';
    record(false, 0);
    setReason('time');
    setStatus('done');
  };

  const timer = useTimer({ limit: totalSeconds, running: status === 'playing', resetKey: 'timeline', onEnd: endByTime });

  const finishRound = () => {
    if (statusRef.current !== 'playing') return;
    const left = timer.getLeft();
    record(true, left);
    if (round >= SCORE.rounds - 1) {
      statusRef.current = 'done';
      setBonus(Math.round((TIMELINE.bonus * left) / totalSeconds));
      setLeftAtEnd(left);
      setReason('complete');
      setStatus('done');
    } else {
      statusRef.current = 'between';
      setStatus('between');
      pause.current = setTimeout(() => {
        progress.current = { correct: 0, total: 0, misses: 0 };
        roundStart.current = timer.getLeft();
        setRound((r) => r + 1);
        setStatus('playing');
      }, 700);
    }
  };

  const setProgress = (patch) => { progress.current = { ...progress.current, ...patch }; };
  const total = results.reduce((a, r) => a + r.points, 0) + bonus;
  return { round, status, reason, results, bonus, leftAtEnd, total, timer, setProgress, finishRound, penalize: timer.penalize };
}
