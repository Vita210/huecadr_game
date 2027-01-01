import { useEffect, useRef, useState } from 'react';
import { GameHead, Meta } from '../components/Game.jsx';
import Result from '../components/Result.jsx';
import { HUNT } from '../data/levels.js';
import { clamp, fmtTime, hsl, rand } from '../lib/color.js';
import { noteFor, TIMELINE_COLS, timelineCleared, timelineRows } from '../lib/rows.js';
import { starsFor } from '../lib/scoring.js';
import { useBest, useEnter, useTimelineRounds } from '../lib/timing.js';

export default function HueHunt() {
  const [n, setN] = useState(0);
  return <HuntGame key={n} onAgain={() => setN((x) => x + 1)} />;
}

function HuntGame({ onAgain }) {
  const R = useTimelineRounds(HUNT.total);
  const [found, setFound] = useState(0);
  const done = R.status === 'done';
  const best = useBest('best:hunt2', R.total, done);

  if (done) {
    return (
      <div className="wrap">
        <Result title="Hue Hunt" score={R.total} stars={starsFor(R.total)} note={noteFor(R.reason, R.results)}
          stats={[['Levels Cleared', `${timelineCleared(R.results)} / 5`], ['Time Left', R.reason === 'complete' ? fmtTime(R.leftAtEnd) : '0:00'], ['Best', best]]}
          cols={TIMELINE_COLS} rows={timelineRows(R)} onAgain={onAgain} />
      </div>
    );
  }
  return (
    <div className="wrap game">
      <GameHead title="Hue Hunt" desc={`Tap the tiles with a different shade. A wrong tap costs ${HUNT.penalty} seconds. All 5 rounds share one timer of ${fmtTime(HUNT.total)}.`} />
      <Meta left={`Round ${R.round + 1} / 5`} mid={`Found ${found} / ${HUNT.odd}`} time={R.timer.left} urgentAt={10} />
      <HuntRound key={R.round} round={R.round} status={R.status} R={R} setFound={setFound} />
    </div>
  );
}

function HuntRound({ round, status, R, setFound }) {
  const total = HUNT.cols * HUNT.rows;
  const [setup] = useState(() => {
    const base = { h: rand(0, 359), s: rand(60, 85), l: rand(40, 56) };
    const delta = HUNT.delta[round] * (Math.random() < 0.5 ? -1 : 1);
    const odd = new Set();
    while (odd.size < HUNT.odd) odd.add(rand(0, total - 1));
    return { base, odd, normal: hsl(base.h, base.s, base.l), different: hsl(base.h, base.s, clamp(base.l + delta, 15, 85)) };
  });
  const [foundSet, setFoundSet] = useState(() => new Set());
  const foundRef = useRef(new Set()); // sumber kebenaran, aman untuk ketukan beruntun cepat
  const [bad, setBad] = useState(null);
  const enter = useEnter(1000);

  useEffect(() => { R.setProgress({ correct: 0, total: HUNT.odd, misses: 0 }); setFound(0); }, []); // eslint-disable-line

  const click = (i) => {
    if (status !== 'playing' || foundRef.current.has(i)) return;
    if (setup.odd.has(i)) {
      foundRef.current.add(i);
      const n = foundRef.current.size;
      setFoundSet(new Set(foundRef.current)); setFound(n);
      R.setProgress({ correct: n, total: HUNT.odd, misses: 0 });
      if (n === HUNT.odd) R.finishRound();
    } else {
      R.penalize(HUNT.penalty); // ketukan salah memotong waktu, tanpa mengurangi poin
      setBad(i);
      setTimeout(() => setBad(null), 300);
    }
  };

  return (
    <div className={`tiles${enter ? ' enter' : ''}${status === 'between' ? ' cleared' : ''}`} style={{ '--cols': HUNT.cols }} role="group" aria-label="Color tiles">
      {Array.from({ length: total }, (_, i) => (
        <button key={i} className={`tile${foundSet.has(i) ? ' found' : ''}${bad === i ? ' miss' : ''}`}
          style={{ background: setup.odd.has(i) ? setup.different : setup.normal, '--i': i }} onClick={() => click(i)}
          aria-label={`Tile ${i + 1}${foundSet.has(i) ? ', found' : ''}`} />
      ))}
    </div>
  );
}
