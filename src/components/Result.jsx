import { Link } from 'react-router-dom';
import Confetti from './Confetti.jsx';
import Stars from './Stars.jsx';
import { useCountUp } from '../lib/useCountUp.js';

// Halaman hasil: kartu skor di kiri, tabel per ronde di kanan.
// cols: [{label, num}], rows: array berisi array sel.
export default function Result({ title, score, stars, stats = [], note, cols, rows, onAgain }) {
  const shown = useCountUp(score, 1100);
  return (
    <div className="result">
      {stars === 3 && <Confetti />}
      <div className="card head">
        <h1>{title}</h1>
        <p>Your Result</p>
      </div>
      <div className="result-grid">
        <section className="card score" aria-label="Final score">
          <div className="muted sm">Final Score</div>
          <div className="big" data-score={score}>
            <span className="sr-only">{score} out of 1000</span>
            <span aria-hidden="true">{shown}</span>
            <small aria-hidden="true"> / 1000</small>
          </div>
          <Stars n={stars} />
          {note && <div className="chip">{note}</div>}
          <dl className="stats">
            {stats.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <button className="btn primary" onClick={onAgain}>Play Again</button>
          <Link className="btn secondary" to="/">Back to Menu</Link>
        </section>
        <section className="card table-wrap">
          <table>
            <thead>
              <tr>{cols.map((c) => <th key={c.label} className={c.num ? 'num' : ''}>{c.label}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} style={{ '--i': i }}>{r.map((cell, j) => <td key={j} className={cols[j].num ? 'num' : ''}>{cell}</td>)}</tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                {cols.map((c, j) => (
                  <td key={j} className={c.num ? 'num' : ''}>
                    {j === cols.length - 2 ? 'Total' : j === cols.length - 1 ? score : ''}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </section>
      </div>
    </div>
  );
}
