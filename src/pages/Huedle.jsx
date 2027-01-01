import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Confetti from '../components/Confetti.jsx';
import { GameHead } from '../components/Game.jsx';
import { HUEDLE } from '../data/levels.js';
import { dayCode, hsl, hueDiff, rand, seeded } from '../lib/color.js';
import { load, save } from '../lib/storage.js';

const { maxGuesses: MAX, tolerance: TOL } = HUEDLE;
const grade = (d, [a, b]) => (d <= a ? 'exact' : d <= b ? 'close' : 'far');

function judge(g, t) {
  return {
    h: { k: grade(hueDiff(g.h, t.h), TOL.h), dir: t.h - g.h }, // arah mengikuti slider: positif = geser ke kanan
    s: { k: grade(Math.abs(g.s - t.s), TOL.s), dir: t.s - g.s },
    l: { k: grade(Math.abs(g.l - t.l), TOL.l), dir: t.l - g.l },
  };
}
const allExact = (j) => j.h.k === 'exact' && j.s.k === 'exact' && j.l.k === 'exact';
const symbol = (x) => (x.k === 'exact' ? '✓' : x.dir > 0 ? '→' : '←');
const word = (x) => (x.k === 'exact' ? 'exact' : x.dir > 0 ? 'move right' : 'move left');
const makeTarget = (rng = Math.random) => ({ h: rand(30, 330, rng), s: rand(35, 90, rng), l: rand(30, 75, rng), scene: rand(0, 2, rng) });

function streakNow() {
  const s = load('huedle:streak', { date: 0, count: 0 });
  return s.date === dayCode() || s.date === dayCode(-1) ? s.count : 0;
}
function bumpStreak() {
  const today = dayCode();
  const s = load('huedle:streak', { date: 0, count: 0 });
  if (s.date === today) return;
  save('huedle:streak', { date: today, count: s.date === dayCode(-1) ? s.count + 1 : 1 });
}

// Satu gambar per hari: semua orang mendapat gambar yang sama pada tanggal yang sama.
export default function Huedle() {
  const [code, setCode] = useState(dayCode());
  useEffect(() => {
    const id = setInterval(() => setCode(dayCode()), 30000); // ganti hari -> gambar baru
    return () => clearInterval(id);
  }, []);
  return <HuedleGame key={code} code={code} />;
}

function msToMidnight() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return next - now;
}

function NextPicture() {
  const [ms, setMs] = useState(msToMidnight());
  useEffect(() => {
    const id = setInterval(() => setMs(msToMidnight()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.floor(ms / 1000);
  const f = (n) => String(n).padStart(2, '0');
  return <p className="next">Next picture in <b>{f(Math.floor(s / 3600))}:{f(Math.floor((s % 3600) / 60))}:{f(s % 60)}</b></p>;
}

// Tiga adegan SVG sederhana. Ganti dengan gambarmu sendiri; yang penting ada lingkaran penanda.
function Scene({ t }) {
  const c = hsl(t.h, t.s, t.l);
  const ring = (cx, cy, r) => (
    <>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(0,0,0,.4)" strokeWidth="3.5" />
      <circle className="ring" cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="3 2" />
    </>
  );
  if (t.scene === 0) {
    return (
      <svg viewBox="0 0 160 100" role="img" aria-label="House with a roof whose color you must guess">
        <rect width="160" height="100" fill="#BFD8E6" /><circle cx="130" cy="20" r="10" fill="#F6E39B" />
        <ellipse cx="60" cy="100" rx="110" ry="30" fill="#7FB77E" />
        <rect x="45" y="52" width="50" height="34" fill="#F2C879" /><polygon points="40,52 70,28 100,52" fill={c} />
        <rect x="62" y="64" width="16" height="22" fill="#8C6A4A" />{ring(70, 42, 8)}
      </svg>
    );
  }
  if (t.scene === 1) {
    return (
      <svg viewBox="0 0 160 100" role="img" aria-label="Hot air balloon whose color you must guess">
        <rect width="160" height="100" fill="#CFE3F0" />
        <ellipse cx="30" cy="80" rx="22" ry="8" fill="#fff" opacity=".8" /><ellipse cx="130" cy="72" rx="26" ry="9" fill="#fff" opacity=".8" />
        <ellipse cx="80" cy="38" rx="26" ry="30" fill={c} /><path d="M60 62 L70 80 M100 62 L90 80" stroke="#6B5B4B" strokeWidth="2" />
        <rect x="68" y="80" width="24" height="12" rx="2" fill="#8C6A4A" />{ring(80, 36, 10)}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label="Flower whose petals' color you must guess">
      <rect width="160" height="100" fill="#EAF3E0" /><rect x="78" y="46" width="4" height="54" fill="#5E9C5A" />
      <ellipse cx="96" cy="78" rx="12" ry="5" fill="#5E9C5A" transform="rotate(-25 96 78)" />
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="80" cy="28" rx="10" ry="16" fill={c} transform={`rotate(${a} 80 46)`} />)}
      <circle cx="80" cy="46" r="8" fill="#F2C94C" />{ring(80, 26, 8)}
    </svg>
  );
}

// Slider dengan tanda posisi tebakan terakhir dan panah arah di sampingnya.
// ← = geser ke kiri, → = geser ke kanan, ✓ = sudah tepat.
function Slider({ label, min, max, value, onChange, track, last, verdict }) {
  const p = last == null ? 0 : ((last - min) / (max - min)) * 100;
  return (
    <div className="slider">
      <span>{label}</span>
      <div className="trackwrap">
        <input type="range" min={min} max={max} value={value} style={{ '--trek': track }} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} />
        {last != null && <i className={`lastmark ${verdict.k}`} style={{ left: `calc(${p}% + ${((0.5 - p / 100) * 13).toFixed(2)}px)` }} aria-hidden="true" />}
      </div>
      <output>{value}</output>
      <span className={`hint ${verdict ? verdict.k : ''}`} aria-label={verdict ? `${label}: ${word(verdict)}` : undefined}>{verdict ? symbol(verdict) : ''}</span>
    </div>
  );
}

function HuedleGame({ code }) {
  const target = useMemo(() => makeTarget(seeded(code * 7 + 13)), [code]);
  const [guesses, setGuesses] = useState(() => load('huedle:' + code, { guesses: [] }).guesses);
  const [cur, setCur] = useState({ h: 180, s: 50, l: 50 });
  const [fresh, setFresh] = useState(-1); // indeks tebakan yang baru dikirim (untuk animasi balik kartu)
  const won = guesses.some((g) => allExact(judge(g, target)));
  const lastGuess = guesses[guesses.length - 1];
  const lastJ = lastGuess ? judge(lastGuess, target) : null;
  const over = won || guesses.length >= MAX;

  const submit = () => {
    const next = [...guesses, cur];
    setGuesses(next);
    setFresh(next.length - 1);
    save('huedle:' + code, { guesses: next });
    if (allExact(judge(cur, target))) bumpStreak();
  };

  if (over) {
    const last = guesses[guesses.length - 1];
    const days = streakNow();
    const val = (c) => `H ${c.h} S ${c.s} L ${c.l}`;
    return (
      <div className="wrap game">
        {won && <Confetti />}
        <div className="card head"><h1>Huedle</h1><p>Your Result</p></div>
        <section className="card result-card">
          <p className={won ? 'verdict ok' : 'verdict bad'}>{won ? `Correct on guess ${guesses.length} of ${MAX}` : 'Out of guesses. Here is the real color.'}</p>
          <div className="duo">
            <div><div className="block" style={{ background: hsl(target.h, target.s, target.l) }} /><small>Target: {val(target)}</small></div>
            <div><div className="block" style={{ background: hsl(last.h, last.s, last.l) }} /><small>Your Guess: {val(last)}</small></div>
          </div>
          <dl className="stats"><div><dt>Streak</dt><dd>{days} {days === 1 ? 'day' : 'days'}</dd></div></dl>
          <NextPicture />
          <Link className="btn primary" to="/">Back to Menu</Link>
        </section>
      </div>
    );
  }

  const rainbow = [0, 60, 120, 180, 240, 300, 360].map((x) => hsl(x, 75, 55)).join(',');
  return (
    <div className="wrap game">
      <GameHead title="Huedle" desc="Slide H, S, and L to match the circled color. A new picture arrives every day." />
      <div className="scene"><Scene t={target} /></div>
      <section className="card controls">
        <p className="muted sm">Green is exact, yellow is close, gray is far. <b>←</b> means slide that slider left, <b>→</b> means slide it right. The mark on each slider shows your last guess. You have {MAX} guesses.</p>
        <div className="ctl">
          <span className="swatch big" style={{ background: hsl(cur.h, cur.s, cur.l) }} />
          <div className="sliders">
            <Slider label="H" last={lastGuess?.h} verdict={lastJ?.h} min={0} max={360} value={cur.h} onChange={(h) => setCur({ ...cur, h })} track={`linear-gradient(90deg,${rainbow})`} />
            <Slider label="S" last={lastGuess?.s} verdict={lastJ?.s} min={0} max={100} value={cur.s} onChange={(s) => setCur({ ...cur, s })} track={`linear-gradient(90deg,${hsl(cur.h, 0, cur.l)},${hsl(cur.h, 100, cur.l)})`} />
            <Slider label="L" last={lastGuess?.l} verdict={lastJ?.l} min={0} max={100} value={cur.l} onChange={(l) => setCur({ ...cur, l })} track={`linear-gradient(90deg,#000,${hsl(cur.h, cur.s, 50)},#fff)`} />
          </div>
        </div>
        <button className="btn primary" onClick={submit}>Guess</button>
      </section>
      <div className="history" aria-label="Your guesses">
        {Array.from({ length: MAX }, (_, i) => {
          const g = guesses[i];
          if (!g) return <div className="row" key={i}><span className="swatch" />{['H', 'S', 'L'].map((x) => <span key={x} className="cell empty">{x}</span>)}</div>;
          const j = judge(g, target);
          return (
            <div className={`row${i === fresh ? ' new' : ''}`} key={i}>
              <span className="swatch" style={{ background: hsl(g.h, g.s, g.l) }} />
              {['h', 's', 'l'].map((x, c) => <span key={x} style={{ '--c': c + 1 }} className={`cell ${j[x].k}`}>{x.toUpperCase()} {symbol(j[x])}</span>)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
