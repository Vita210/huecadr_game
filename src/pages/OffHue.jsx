import { useEffect, useRef, useState } from 'react';
import { GameHead, Meta } from '../components/Game.jsx';
import Result from '../components/Result.jsx';
import { OFF } from '../data/levels.js';
import { fmtTime, gradientGrid, rand } from '../lib/color.js';
import { noteFor, TIMELINE_COLS, timelineCleared, timelineRows } from '../lib/rows.js';
import { starsFor } from '../lib/scoring.js';
import { useBest, useEnter, useTimelineRounds } from '../lib/timing.js';

const DBG = import.meta.env.MODE === 'test';

export default function OffHue() {
  const [n, setN] = useState(0);
  return <OffGame key={n} onAgain={() => setN((x) => x + 1)} />;
}

function pickPairs(count, cols, rows, minDist) {
  const n = cols * rows;
  const used = new Set([0, cols - 1, n - cols, n - 1]); // sudut tidak ditukar
  const pairs = [];
  for (let tries = 0; pairs.length < count && tries < 3000; tries++) {
    const a = rand(0, n - 1), b = rand(0, n - 1);
    if (a === b || used.has(a) || used.has(b)) continue;
    const d = Math.abs(Math.floor(a / cols) - Math.floor(b / cols)) + Math.abs((a % cols) - (b % cols));
    if (d < minDist) continue;
    used.add(a); used.add(b); pairs.push([a, b]);
  }
  return pairs;
}

function makeRound(round) {
  const { cols, rows } = OFF;
  const grid = gradientGrid(cols, rows, { hue: rand(0, 359), hSpan: OFF.span[round], vShift: 30, lTop: 76, lBottom: 56, s: 85 });
  const order = grid.map((_, i) => i);
  const partner = {};
  pickPairs(OFF.pairs[round], cols, rows, round < 2 ? 3 : 2).forEach(([a, b]) => {
    [order[a], order[b]] = [order[b], order[a]];
    partner[a] = b; partner[b] = a;
  });
  return { grid, order, partner };
}

function OffGame({ onAgain }) {
  const R = useTimelineRounds(OFF.total);
  const [found, setFound] = useState(0);
  const done = R.status === 'done';
  const best = useBest('best:off2', R.total, done);

  if (done) {
    return (
      <div className="wrap">
        <Result title="Off Hue" score={R.total} stars={starsFor(R.total)} note={noteFor(R.reason, R.results)}
          stats={[['Levels Cleared', `${timelineCleared(R.results)} / 5`], ['Time Left', R.reason === 'complete' ? fmtTime(R.leftAtEnd) : '0:00'], ['Best', best]]}
          cols={TIMELINE_COLS} rows={timelineRows(R)} onAgain={onAgain} />
      </div>
    );
  }
  const pairs = OFF.pairs[R.round];
  return (
    <div className="wrap game">
      <GameHead title="Off Hue" desc={`The gradient is almost in order, but some tiles were swapped. Tap the two tiles that were swapped, one pair at a time. All 5 rounds share one timer of ${fmtTime(OFF.total)}.`} />
      <Meta left={`Round ${R.round + 1} / 5`} mid={`Found ${found} / ${pairs} ${pairs === 1 ? 'pair' : 'pairs'}`} time={R.timer.left} urgentAt={10} />
      <OffRound key={R.round} round={R.round} status={R.status} R={R} setFound={setFound} />
    </div>
  );
}

function OffRound({ round, status, R, setFound }) {
  const [setup] = useState(() => makeRound(round));
  const nPairs = OFF.pairs[round];
  const [sel, setSelState] = useState(null);
  const [foundSet, setFoundSet] = useState(() => new Set());
  const [bad, setBad] = useState([]);
  const misses = useRef(0);
  const enter = useEnter(1000);
  // Ref = sumber kebenaran, supaya ketukan beruntun cepat tetap benar.
  const selRef = useRef(null);
  const foundRef = useRef(new Set());
  const setSel = (v) => { selRef.current = v; setSelState(v); };

  useEffect(() => { R.setProgress({ correct: 0, total: nPairs, misses: 0 }); setFound(0); }, []); // eslint-disable-line

  const click = (p) => {
    if (status !== 'playing' || foundRef.current.has(p)) return;
    const first = selRef.current;
    if (first === null) return setSel(p);
    if (first === p) return setSel(null);
    if (setup.partner[first] === p) {
      foundRef.current.add(first).add(p);
      setFoundSet(new Set(foundRef.current)); setSel(null);
      const pairs = foundRef.current.size / 2;
      setFound(pairs);
      R.setProgress({ correct: pairs, total: nPairs, misses: misses.current });
      if (pairs === nPairs) R.finishRound();
    } else {
      misses.current += 1;
      R.setProgress({ misses: misses.current });
      setBad([first, p]); setSel(null);
      setTimeout(() => setBad([]), 300);
    }
  };

  return (
    <div className={`tiles${enter ? ' enter' : ''}${status === 'between' ? ' cleared' : ''}`} style={{ '--cols': OFF.cols }} role="group" aria-label="Gradient tiles">
      {setup.order.map((tile, p) => (
        <button key={p} className={`tile${sel === p ? ' sel' : ''}${foundSet.has(p) ? ' found' : ''}${bad.includes(p) ? ' miss' : ''}`}
          style={{ background: setup.grid[tile].css, '--i': p }} onClick={() => click(p)}
          aria-label={`Tile ${p + 1}${foundSet.has(p) ? ', found' : ''}`} {...(DBG ? { 'data-i': tile } : {})} />
      ))}
    </div>
  );
}
