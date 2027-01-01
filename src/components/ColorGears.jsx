// Hero: tiga roda gigi warna yang saling mengait dan berputar bersama.
// Setiap gigi (beserta potongan badan di bawahnya) adalah satu segmen berwarna, jadi roda giginya
// terlihat seperti roda warna. Roda besar memakai seluruh hue, yang kecil hue hangat dan hue dingin.
// Kecepatan putar mengikuti jumlah gigi supaya gigi-giginya benar-benar pas saat berputar.
const rad = (deg) => (deg * Math.PI) / 180;
const MODULE = 2.2;

// Susunan awal (satuan bebas): pusat roda A di (0,0), B dan C mengait ke A.
function layout() {
  const gears = [
    { n: 18, hue: (i, n) => (200 + (360 * i) / n) % 360, spin: 26 },
    { n: 11, hue: (i, n) => 8 + 62 * (i / (n - 1)), spin: 0 },
    { n: 8, hue: (i, n) => 165 + 85 * (i / (n - 1)), spin: 0 },
  ].map((g) => ({ ...g, rp: (MODULE * g.n) / 2 }));
  const [A, B, C] = gears;
  A.cx = 0; A.cy = 0; A.phase = 0;
  const place = (G, angle) => {
    const d = A.rp + G.rp;
    G.cx = d * Math.cos(rad(angle)); G.cy = d * Math.sin(rad(angle));
    // Roda A punya gigi di arah "angle"; roda G harus punya celah di arah sebaliknya.
    G.phase = angle + 180 - 180 / G.n;
  };
  place(B, -40); place(C, 40);
  // Pas-kan ke kotak 100x100 dengan sedikit margin.
  const ext = gears.map((g) => g.rp + MODULE);
  const minX = Math.min(...gears.map((g, i) => g.cx - ext[i])), maxX = Math.max(...gears.map((g, i) => g.cx + ext[i]));
  const minY = Math.min(...gears.map((g, i) => g.cy - ext[i])), maxY = Math.max(...gears.map((g, i) => g.cy + ext[i]));
  const s = 92 / Math.max(maxX - minX, maxY - minY);
  const ox = 50 - ((minX + maxX) / 2) * s, oy = 50 - ((minY + maxY) / 2) * s;
  gears.forEach((g, i) => {
    g.cx = g.cx * s + ox; g.cy = g.cy * s + oy; g.rp *= s; g.m = MODULE * s; g.dir = i === 0 ? 1 : -1;
  });
  A.period = A.spin; B.period = (A.spin * B.n) / A.n; C.period = (A.spin * C.n) / A.n;
  return gears;
}
const GEARS = layout();

function segments(g) {
  const { cx, cy, n, rp, m } = g;
  const rOut = rp + 0.8 * m, rRoot = rp - 1.0 * m, rIn = rp * 0.4;
  const p = 360 / n, tb = 0.3 * p, to = 0.17 * p;
  const P = (r, a) => `${(cx + r * Math.cos(rad(a))).toFixed(2)} ${(cy + r * Math.sin(rad(a))).toFixed(2)}`;
  return Array.from({ length: n }, (_, i) => {
    const a = i * p;
    const d = `M${P(rIn, a - p / 2)}L${P(rRoot, a - p / 2)}A${rRoot} ${rRoot} 0 0 1 ${P(rRoot, a - tb)}L${P(rOut, a - to)}`
      + `A${rOut} ${rOut} 0 0 1 ${P(rOut, a + to)}L${P(rRoot, a + tb)}A${rRoot} ${rRoot} 0 0 1 ${P(rRoot, a + p / 2)}`
      + `L${P(rIn, a + p / 2)}A${rIn} ${rIn} 0 0 0 ${P(rIn, a - p / 2)}Z`;
    return <path key={i} d={d} fill={`hsl(${g.hue(i, n).toFixed(1)}, 80%, 62%)`} />;
  });
}

export default function ColorGears() {
  return (
    <svg className="gears" viewBox="0 0 100 100" aria-hidden="true">
      {GEARS.map((g, gi) => (
        <g key={gi} className={`gear gear-${gi}`} style={{ '--d': `${gi * 0.2}s` }}>
          <g transform={`rotate(${g.phase} ${g.cx.toFixed(2)} ${g.cy.toFixed(2)})`}>
            <g className={`spin${g.dir < 0 ? ' rev' : ''}`}
              style={{ '--t': `${g.period}s`, transformOrigin: `${g.cx.toFixed(2)}px ${g.cy.toFixed(2)}px` }}>
              {segments(g)}
            </g>
          </g>
          <circle cx={g.cx} cy={g.cy} r={g.rp * 0.34} fill="#1e1e28" />
          <circle cx={g.cx} cy={g.cy} r={g.rp * 0.13} fill="#f1efe8" />
        </g>
      ))}
    </svg>
  );
}
