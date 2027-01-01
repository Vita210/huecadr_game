// Hero: tiga bunga warna dengan susunan yang sama seperti sebelumnya (satu besar, satu sedang di kanan atas,
// satu kecil di kanan bawah). Tiap kelopak punya hue sendiri, jadi setiap bunga adalah roda warna.
// Bunga besar memakai seluruh hue, yang sedang hue hangat, yang kecil hue dingin.
const rad = (deg) => (deg * Math.PI) / 180;
const MODULE = 2.2; // hanya dipakai untuk menentukan ukuran dan jarak antar bunga

function layout() {
  const flowers = [
    { n: 12, hue: (i, n) => (200 + (360 * i) / n) % 360, spin: 48 },
    { n: 10, hue: (i, n) => 8 + 62 * (i / (n - 1)), spin: 34 },
    { n: 8, hue: (i, n) => 165 + 85 * (i / (n - 1)), spin: 26 },
  ];
  const pitch = [18, 11, 8]; // ukuran relatif tiap bunga (sama dengan susunan sebelumnya)
  flowers.forEach((f, i) => { f.rp = (MODULE * pitch[i]) / 2; });
  const [A, B, C] = flowers;
  A.cx = 0; A.cy = 0;
  const place = (F, angle) => {
    const d = A.rp + F.rp;
    F.cx = d * Math.cos(rad(angle)); F.cy = d * Math.sin(rad(angle));
  };
  place(B, -40); place(C, 40);
  const ext = flowers.map((f) => f.rp + MODULE);
  const minX = Math.min(...flowers.map((f, i) => f.cx - ext[i])), maxX = Math.max(...flowers.map((f, i) => f.cx + ext[i]));
  const minY = Math.min(...flowers.map((f, i) => f.cy - ext[i])), maxY = Math.max(...flowers.map((f, i) => f.cy + ext[i]));
  const s = 92 / Math.max(maxX - minX, maxY - minY);
  const ox = 50 - ((minX + maxX) / 2) * s, oy = 50 - ((minY + maxY) / 2) * s;
  flowers.forEach((f, i) => {
    f.cx = f.cx * s + ox; f.cy = f.cy * s + oy;
    f.R = f.rp * s * 0.95; // radius bunga, sedikit lebih kecil supaya kelopak antar bunga tidak bertabrakan
    f.rev = i === 1;
  });
  return flowers;
}
const FLOWERS = layout();

function petals(f) {
  const { cx, cy, n, R } = f;
  const r0 = R * 0.16, ry = (R - r0) / 2, c = r0 + ry;
  const rx = Math.min(ry * 0.62, (1.2 * Math.PI * c) / n);
  return Array.from({ length: n }, (_, i) => {
    const angle = (360 * i) / n;
    return (
      <g key={i} transform={`rotate(${angle} ${cx.toFixed(2)} ${cy.toFixed(2)})`}>
        <ellipse className="petal" style={{ '--pd': `${i * 0.04}s`, '--w': `${i * 0.15}s` }}
          cx={cx.toFixed(2)} cy={(cy - c).toFixed(2)} rx={rx.toFixed(2)} ry={ry.toFixed(2)}
          fill={`hsl(${f.hue(i, n).toFixed(1)}, 80%, 62%)`} stroke="#1e1e28" strokeWidth="0.35" />
      </g>
    );
  });
}

export default function ColorFlowers() {
  return (
    <svg className="flowers" viewBox="0 0 100 100" aria-hidden="true">
      {FLOWERS.map((f, fi) => (
        <g key={fi} className="flower" style={{ '--d': `${fi * 0.2}s` }}>
          <g className={`spin${f.rev ? ' rev' : ''}`}
            style={{ '--t': `${f.spin}s`, transformOrigin: `${f.cx.toFixed(2)}px ${f.cy.toFixed(2)}px` }}>
            {petals(f)}
          </g>
          <circle cx={f.cx} cy={f.cy} r={f.R * 0.2} fill="#1e1e28" />
          <circle cx={f.cx} cy={f.cy} r={f.R * 0.09} fill="#f1efe8" />
        </g>
      ))}
    </svg>
  );
}
