import { Link } from 'react-router-dom';
import { GAMES } from '../data/games.js';
import { PREVIEWS } from '../components/Previews.jsx';
import { gradientGrid } from '../lib/color.js';

const HERO = gradientGrid(8, 5, { hue: 270, hSpan: 145, vShift: 20, lTop: 80, lBottom: 58, s: 90 });
const LINE1 = ['A', 'little', 'color'];
const LINE2 = ['a', 'lot', 'of', 'fun'];

export default function Home() {
  const word = (w, i, offset) => (
    <span key={w + i} className={`w${w === 'color' ? ' rainbow' : ''}`} style={{ '--w': i + offset }}>{w}</span>
  );
  return (
    <div className="wrap">
      <section className="hero">
        <div className="hero-text">
          <h1>
            <span className="sr-only">A little color a lot of fun</span>
            <span aria-hidden="true">
              {LINE1.map((w, i) => word(w, i, 0))}<br />{LINE2.map((w, i) => word(w, i, 3))}
            </span>
          </h1>
          <Link to="/huedle" className="btn primary inline">Play Daily Huedle</Link>
        </div>
        <div className="hero-grid" aria-hidden="true">
          {HERO.map((t, i) => {
            const odd = i === HERO.length - 1; // satu kotak "salah tempat", berdenyut seperti di Hue Hunt
            return <i key={i} className={odd ? 'odd' : ''} style={{ '--x': i % 8, '--y': Math.floor(i / 8), background: odd ? 'hsl(135, 70%, 62%)' : t.css }} />;
          })}
        </div>
      </section>
      <section className="cards" aria-label="Games">
        {GAMES.map((g, idx) => {
          const Preview = PREVIEWS[g.id];
          return (
            <article className="card game-card" key={g.id} style={{ '--i': idx }}>
              <Preview />
              <h2>{g.title}</h2>
              <p>{g.desc}</p>
              <Link to={g.path} className="btn primary" aria-label={`Play ${g.title}`}>Play</Link>
            </article>
          );
        })}
      </section>
    </div>
  );
}
