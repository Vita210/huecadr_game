// Mandala warna untuk hero: empat lingkaran berlapis (kelopak dan kotak) mengelilingi titik pusat.
// Hue mengikuti sudut, jadi tiap lingkaran adalah roda warna. Semua bentuk dihitung dari angka di RINGS.
const RINGS = [
  { n: 8,  d: 14,   shape: 'petal', rx: 4,   ry: 7,   l: 80, s: 92, off: 0,  spin: 40 },
  { n: 12, d: 27.5, shape: 'petal', rx: 4.4, ry: 6,   l: 72, s: 92, off: 15, spin: 55, rev: true },
  { n: 24, d: 37.5, shape: 'tile',  size: 6.4,          l: 65, s: 88, off: 0,  spin: 70 },
  { n: 36, d: 45.2, shape: 'petal', rx: 2.5, ry: 4,   l: 60, s: 90, off: 5,  spin: 90, rev: true },
];

export default function Mandala() {
  return (
    <svg className="mandala" viewBox="0 0 100 100" aria-hidden="true">
      {RINGS.map((r, ri) => (
        <g key={ri} className={`ring-g${r.rev ? ' rev' : ''}`} style={{ '--spin': `${r.spin}s` }}>
          {Array.from({ length: r.n }, (_, i) => {
            const angle = (360 * i) / r.n;
            const hue = (angle + r.off) % 360;
            const style = { '--d': `${ri * 0.25 + i * 0.02}s`, '--w': `${i * 0.12}s` };
            const fill = `hsl(${hue.toFixed(1)}, ${r.s}%, ${r.l}%)`;
            return (
              <g key={i} transform={`rotate(${angle} 50 50)`}>
                {r.shape === 'petal'
                  ? <ellipse className="p" style={style} cx="50" cy={50 - r.d} rx={r.rx} ry={r.ry} fill={fill} />
                  : <rect className="p" style={style} x={50 - r.size / 2} y={50 - r.d - r.size / 2} width={r.size} height={r.size} rx="1.9" fill={fill} />}
              </g>
            );
          })}
        </g>
      ))}
      <circle className="core" cx="50" cy="50" r="5" fill="#f1efe8" />
    </svg>
  );
}
