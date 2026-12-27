// Gambar kecil di kartu game pada halaman utama. Tiap gambar memainkan animasi singkat
// yang menunjukkan cara bermain (animasinya ada di styles.css). Semuanya dekoratif.
const range = (n) => Array.from({ length: n }, (_, i) => i);

export const PREVIEWS = {
  swap: () => (
    <div className="pv pv-swap" aria-hidden="true">
      {['#5a8dee', '#6a5ae0', '#5de07a', '#55b8e0', '#5be0c5'].map((c) => <i key={c} style={{ background: c }} />)}
    </div>
  ),
  huedle: () => (
    <div className="pv pv-huedle" aria-hidden="true">
      <div className="hd-top"><div className="hd-swatch" /><div className="hd-target" /></div>
      {['h', 's', 'l'].map((k) => <div key={k} className={`hd-track ${k}`}><i className={`hd-thumb ${k}`} /></div>)}
      <div className="hd-chips">{range(3).map((i) => <b key={i} style={{ '--n': i }} />)}</div>
    </div>
  ),
  off: () => {
    const cs = ['#ff8fb0', '#ffa467', '#ffb865', '#ff7aa2', '#ff9a70', '#ff4d6d', '#ffc46a', '#ff8a50', '#ffc926'];
    return (
      <div className="pv pv-off" aria-hidden="true">
        {cs.map((c, i) => <i key={i} style={{ background: c }} />)}
      </div>
    );
  },
  echo: () => (
    <div className="pv pv-echo" aria-hidden="true">
      <div className="eb"><span className="eq">?</span><span className="ebadge">92%</span></div>
      <div className="ebar"><i /></div>
    </div>
  ),
  hunt: () => (
    <div className="pv pv-hunt" aria-hidden="true">
      {range(12).map((i) => <i key={i} className={i === 4 ? 'o1' : i === 9 ? 'o2' : ''} />)}
    </div>
  ),
};
