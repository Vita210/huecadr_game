import { Link } from 'react-router-dom';
import Stars from './Stars.jsx';

// Halaman hasil: kartu skor di kiri, tabel per ronde di kanan.
// cols: [{label, num}], rows: array berisi array sel.
export default function Result({ title, score, stars, stats = [], note, cols, rows, onAgain }) {
  return (
    <div className="result">
      <div className="card head">
        <h1>{title}</h1>
        <p>Your Result</p>
      </div>
      <div className="result-grid">
        <section className="card score" aria-label="Final score">
          <div className="muted sm">Final Score</div>
          <div className="big">{score}<small> / 1000</small></div>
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
                <tr key={i}>{r.map((cell, j) => <td key={j} className={cols[j].num ? 'num' : ''}>{cell}</td>)}</tr>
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
