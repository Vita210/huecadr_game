import { fmtTime } from '../lib/color.js';

// Kartu judul + deskripsi di atas tiap game.
export function GameHead({ title, desc, children }) {
  return (
    <div className="card head">
      <h1>{title}</h1>
      <p>{desc}</p>
      {children}
    </div>
  );
}

// Baris info di atas area bermain: ronde, progres, dan pil waktu.
export function Meta({ left, mid, right, time }) {
  return (
    <div className="meta">
      <span>{left}</span>
      {mid && <span>{mid}</span>}
      {time != null ? <span className="pill" aria-label="Time left">{fmtTime(time)}</span> : right && <span>{right}</span>}
    </div>
  );
}
