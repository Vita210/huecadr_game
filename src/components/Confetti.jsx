import { useEffect, useMemo, useState } from 'react';

const COLORS = ['#ff5f7e', '#ffb84d', '#e8e84a', '#5be37a', '#5bb8ff', '#8b6bff', '#34b5a4'];

// Hujan konfeti singkat untuk perayaan (3 bintang, menang Huedle).
export default function Confetti({ count = 36 }) {
  const [on, setOn] = useState(true);
  const pieces = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: Math.random() * 100, d: Math.random() * 0.6, t: 2.4 + Math.random() * 1.6,
    r: `${Math.random() * 720 - 360}deg`, sx: `${Math.random() * 160 - 80}px`, c: COLORS[i % COLORS.length],
  })), [count]);
  useEffect(() => { const id = setTimeout(() => setOn(false), 5200); return () => clearTimeout(id); }, []);
  if (!on) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <i key={i} style={{ '--x': `${p.x}%`, '--d': `${p.d}s`, '--t': `${p.t}s`, '--r': p.r, '--sx': p.sx, '--c': p.c }} />
      ))}
    </div>
  );
}
