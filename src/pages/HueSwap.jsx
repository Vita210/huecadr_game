import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GameHead, Meta } from '../components/Game.jsx';
import Result from '../components/Result.jsx';
import { SWAP } from '../data/levels.js';
import { hsl, rand, shuffle } from '../lib/color.js';
import { cleared, noteFor, TIMED_COLS, timedRows } from '../lib/rows.js';
import { starsFor } from '../lib/scoring.js';
import { useBest, useEnter, useTimedRounds } from '../lib/timing.js';

const DBG = import.meta.env.MODE === 'test';
const DIFFS = [
  { id: 'easy', label: 'Easy', desc: 'Fewer colors, clearly different' },
  { id: 'medium', label: 'Medium', desc: 'More colors, closer together' },
  { id: 'hard', label: 'Hard', desc: 'Many colors, very similar shades' },
];
const LV = ['#34b5a4', '#e9c46a', '#e76f51'];

export default function HueSwap() {
  const [diff, setDiff] = useState(null);
  const [attempt, setAttempt] = useState(0);
  if (!diff) return <Difficulty onPick={setDiff} />;
  return <SwapGame key={attempt} diff={diff} onAgain={() => setAttempt((a) => a + 1)} />;
}

function Difficulty({ onPick }) {
  return (
    <div className="wrap game">
      <GameHead title="Hue Swap" desc="Swap tiles until the gradient is smooth" />
      <h2 className="sub">Choose difficulty</h2>
      <div className="diffs">
        {DIFFS.map((d, i) => (
          <div className="card diff" key={d.id}>
            <div className="lv" aria-hidden="true">
              {[0, 1, 2].map((k) => <i key={k} style={{ height: 12 + k * 9, background: k <= i ? LV[i] : '#2a2a38' }} />)}
            </div>
            <h3>{d.label}</h3>
            <p>{d.desc}</p>
            <button className="btn secondary" onClick={() => onPick(d.id)}>Play {d.label}</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SwapGame({ diff, onAgain }) {
  const cfg = SWAP[diff];
  const R = useTimedRounds(cfg.time);
  const done = R.status === 'done';
  const best = useBest(`best:swap:${diff}`, R.total, done);
  const label = DIFFS.find((d) => d.id === diff).label;

  if (done) {
    return (
      <div className="wrap">
        <Result title="Hue Swap" score={R.total} stars={starsFor(R.total)} note={noteFor(R.reason, R.results)}
          stats={[['Levels Cleared', `${cleared(R.results)} / 5`], ['Best', best]]}
          cols={TIMED_COLS} rows={timedRows(R.results)} onAgain={onAgain} />
      </div>
    );
  }
  return (
    <div className="wrap game">
      <GameHead title="Hue Swap" desc="Tap two tiles to swap them. Tiles with a dot are locked. Each round has its own time limit.">
        <p className="level">Level {label}</p>
      </GameHead>
      <Meta left={`Round ${R.round + 1} / 5`} mid={R.status === 'between' ? 'Cleared!' : null} time={R.timer.left} />
      <SwapRound key={R.round} n={cfg.bars[R.round]} span={cfg.span[R.round]} status={R.status} R={R} />
    </div>
  );
}

function makeOrder(n) {
  const free = Array.from({ length: n - 2 }, (_, i) => i + 1);
  let sh;
  do { sh = shuffle(free); } while (sh.every((v, i) => v === free[i]));
  return [0, ...sh, n - 1];
}

function SwapRound({ n, span, status, R }) {
  const [hues] = useState(() => { const h0 = rand(0, 359); return Array.from({ length: n }, (_, i) => h0 + (span * i) / (n - 1)); });
  const [order, setOrder] = useState(() => makeOrder(n)); // order[posisi] = nomor batang
  const [sel, setSel] = useState(null);
  const enter = useEnter(900);
  const els = useRef({});
  const tops = useRef({});
  const correctOf = (o) => o.filter((b, p) => b === p).length;

  useEffect(() => { R.setProgress({ correct: correctOf(order), total: n, misses: 0 }); }, []); // eslint-disable-line

  // FLIP: setelah urutan berubah, batang yang berpindah meluncur dari posisi lamanya ke posisi baru.
  useLayoutEffect(() => {
    order.forEach((b) => {
      const el = els.current[b];
      if (!el) return;
      const now = el.getBoundingClientRect().top;
      const prev = tops.current[b];
      if (prev !== undefined && Math.abs(prev - now) > 1) {
        el.style.transition = 'none';
        el.style.transform = `translateY(${prev - now}px)`;
        el.getBoundingClientRect();
        el.style.transition = 'transform .32s cubic-bezier(.2,.8,.2,1)';
        el.style.transform = '';
      }
      tops.current[b] = now;
    });
  }, [order]);

  const click = (p) => {
    if (status !== 'playing' || p === 0 || p === n - 1) return;
    if (sel === null) return setSel(p);
    if (sel === p) return setSel(null);
    const next = order.slice();
    [next[sel], next[p]] = [next[p], next[sel]];
    setOrder(next);
    setSel(null);
    const correct = correctOf(next);
    R.setProgress({ correct, total: n });
    if (correct === n) R.finishRound();
  };

  return (
    <div className={`bars${enter ? ' enter' : ''}${status === 'between' ? ' cleared' : ''}`} role="group" aria-label="Color bars">
      {order.map((b, p) => (
        <button key={b} ref={(el) => { els.current[b] = el; }} className={`bar${sel === p ? ' sel' : ''}`}
          style={{ background: hsl(hues[b], 72, 58), '--i': p }}
          onClick={() => click(p)} aria-label={`Bar ${p + 1}${p === 0 || p === n - 1 ? ', locked' : ''}`}
          aria-pressed={sel === p} {...(DBG ? { 'data-i': b } : {})}>
          {(p === 0 || p === n - 1) && <i className="dot" />}
        </button>
      ))}
    </div>
  );
}
