import { useRef, useState } from 'react';
import { GameHead, Meta } from '../components/Game.jsx';
import Count from '../components/Count.jsx';
import Result from '../components/Result.jsx';
import { ECHO } from '../data/levels.js';
import { clamp, fmtTime, hsvCss, hueDiff, rand } from '../lib/color.js';
import { SCORE, starsFor } from '../lib/scoring.js';
import { useBest, useTimer } from '../lib/timing.js';

const css = (c) => hsvCss(c.h, c.s, c.v);
const newTarget = () => ({ h: rand(0, 359), s: rand(40, 100), v: rand(45, 100) });
const START = { h: 180, s: 50, v: 50 };

// Kemiripan 0-100. Selisih hue paling berat.
function closeness(t, g) {
  const dh = hueDiff(t.h, g.h), ds = Math.abs(t.s - g.s), dv = Math.abs(t.v - g.v);
  const err = ((2 * dh) / 180 + ds / 100 + dv / 100) / 4;
  return Math.max(0, Math.round(100 - err * 160));
}

export default function HueEcho() {
  const [n, setN] = useState(0);
  return <EchoGame key={n} onAgain={() => setN((x) => x + 1)} />;
}

function SBPicker({ h, s, v, onChange }) {
  const ref = useRef(null);
  const set = (e) => {
    const r = ref.current.getBoundingClientRect();
    onChange({ s: Math.round(clamp((e.clientX - r.left) / r.width) * 100), v: Math.round((1 - clamp((e.clientY - r.top) / r.height)) * 100) });
  };
  const key = (e) => {
    const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, 2], ArrowDown: [0, -2] }[e.key];
    if (!d) return;
    e.preventDefault();
    onChange({ s: clamp(s + d[0], 0, 100), v: clamp(v + d[1], 0, 100) });
  };
  return (
    <div ref={ref} className="sb" tabIndex={0} role="group" aria-label="Saturation and brightness. Use the arrow keys."
      style={{ background: `linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,${hsvCss(h, 100, 100)})` }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); set(e); }}
      onPointerMove={(e) => { if (e.buttons) set(e); }} onKeyDown={key}>
      <span className="knob" style={{ left: `${s}%`, top: `${100 - v}%` }} />
    </div>
  );
}

function HueStrip({ h, onChange }) {
  const ref = useRef(null);
  const set = (e) => {
    const r = ref.current.getBoundingClientRect();
    onChange(Math.round(clamp((e.clientX - r.left) / r.width) * 360));
  };
  const key = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    onChange(clamp(h + (e.key === 'ArrowRight' ? 3 : -3), 0, 360));
  };
  return (
    <div ref={ref} className="hue-strip" tabIndex={0} role="slider" aria-label="Hue" aria-valuemin={0} aria-valuemax={360} aria-valuenow={h}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); set(e); }}
      onPointerMove={(e) => { if (e.buttons) set(e); }} onKeyDown={key}>
      <span className="knob" style={{ left: `${(h / 360) * 100}%` }} />
    </div>
  );
}

function EchoGame({ onAgain }) {
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState('memorize'); // memorize | pick | reveal | done
  const [target, setTarget] = useState(newTarget);
  const [pick, setPick] = useState(START);
  const [results, setResults] = useState([]);
  const total = results.reduce((a, r) => a + r.points, 0);
  const best = useBest('best:echo', total, phase === 'done');

  // Waktu hanya untuk menghafal. Memilih warna tidak dibatasi waktu.
  const timer = useTimer({ limit: ECHO.memorize[round], running: phase === 'memorize', resetKey: round, onEnd: () => setPhase('pick') });

  const confirm = () => {
    const c = closeness(target, pick);
    setResults((r) => [...r, { round: round + 1, target, pick, closeness: c, points: c * SCORE.echoMultiplier }]);
    setPhase('reveal');
  };
  const next = () => {
    if (round >= SCORE.rounds - 1) return setPhase('done');
    setRound((r) => r + 1);
    setTarget(newTarget());
    setPick(START);
    setPhase('memorize');
  };

  if (phase === 'done') {
    const avg = Math.round(results.reduce((a, r) => a + r.closeness, 0) / results.length);
    return (
      <div className="wrap">
        <Result title="Hue Echo" score={total} stars={starsFor(total)} note="All 5 rounds completed"
          stats={[['Average Closeness', `${avg}%`], ['Best', best]]}
          cols={[{ label: 'Round' }, { label: 'Real Color' }, { label: 'Your Pick' }, { label: 'Closeness', num: true }, { label: 'Points', num: true }]}
          rows={results.map((r) => [r.round, <i className="mini" style={{ background: css(r.target) }} />, <i className="mini" style={{ background: css(r.pick) }} />, `${r.closeness}%`, r.points])}
          onAgain={onAgain} />
      </div>
    );
  }

  const last = results[results.length - 1];
  return (
    <div className="wrap game">
      <GameHead title="Hue Echo" desc="A color flashes for a few seconds. Pick it again with the hue strip and the square. The closer you get, the more points you earn." />
      <Meta left={`Round ${round + 1} / 5`} right={`Score ${total}`} />
      {phase === 'memorize' && (
        <div className="block tall" style={{ background: css(target) }}>
          <span className="memo">Memorize this color</span>
          <span className="pill">{fmtTime(timer.left)}</span>
        </div>
      )}
      {phase === 'memorize' && <div className="timebar"><i key={round} style={{ animationDuration: `${ECHO.memorize[round]}s` }} /></div>}
      {phase === 'pick' && (
        <div className="pick">
          <div className="block short" style={{ background: css(pick) }} aria-label="Your current pick" role="img" />
          <SBPicker h={pick.h} s={pick.s} v={pick.v} onChange={(p) => setPick({ ...pick, ...p })} />
          <HueStrip h={pick.h} onChange={(h) => setPick({ ...pick, h })} />
          <button className="btn primary" onClick={confirm}>Confirm</button>
        </div>
      )}
      {phase === 'reveal' && (
        <div className="reveal">
          <div className="duo">
            <div className="block mid" style={{ background: css(last.target) }}><span className="memo">Target</span></div>
            <div className="block mid" style={{ background: css(last.pick) }}><span className="memo">Your Pick</span></div>
          </div>
          <p className="closeness"><Count to={last.closeness} ms={700} />%</p>
          <p className="muted sm center">+{last.points} points</p>
          <button className="btn primary" onClick={next}>{round >= SCORE.rounds - 1 ? 'See Results' : 'Next Round'}</button>
        </div>
      )}
    </div>
  );
}
