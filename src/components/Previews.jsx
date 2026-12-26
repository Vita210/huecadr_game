// Gambar kecil di kartu game pada halaman utama.
export const PREVIEWS = {
  swap: () => (
    <div className="pv pv-swap" aria-hidden="true">
      {['#5a8dee', '#6a5ae0', '#5de07a', '#55b8e0', '#5be0c5'].map((c) => <i key={c} style={{ background: c }} />)}
    </div>
  ),
  huedle: () => <div className="pv pv-huedle" aria-hidden="true" />,
  off: () => {
    const cs = ['#ff8fb0', '#ffa467', '#ffb865', '#ff7aa2', '#ff9a70', '#ff4d6d', '#ffc46a', '#ff8a50', '#ffc926'];
    return (
      <div className="pv pv-off" aria-hidden="true">
        {cs.map((c, i) => <i key={i} style={{ background: c, outline: i === 5 || i === 6 ? '3px solid #fff' : 'none', outlineOffset: -3 }} />)}
      </div>
    );
  },
  echo: () => (
    <div className="pv pv-echo" aria-hidden="true">
      <i style={{ background: '#ff5a1f' }} /><i style={{ background: '#2a2a38' }} />
    </div>
  ),
  hunt: () => (
    <div className="pv pv-hunt" aria-hidden="true">
      {['#7c3aed', '#7c3aed', '#7c3aed', '#a370ff'].map((c, i) => <i key={i} style={{ background: c }} />)}
    </div>
  ),
};
