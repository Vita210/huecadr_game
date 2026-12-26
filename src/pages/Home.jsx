import { Link } from 'react-router-dom';
import { GAMES } from '../data/games.js';
import { PREVIEWS } from '../components/Previews.jsx';
import { gradientGrid } from '../lib/color.js';

const HERO = gradientGrid(8, 5, { hue: 270, hSpan: 145, vShift: 20, lTop: 80, lBottom: 58, s: 90 });

export default function Home() {
  return (
    <div className="wrap">
      <section className="hero">
        <div className="hero-text">
          <h1>A little <span className="rainbow">color</span><br />a lot of fun</h1>
          <Link to="/huedle" className="btn primary inline">Play Daily Huedle</Link>
        </div>
        <div className="hero-grid" aria-hidden="true">
          {HERO.map((t, i) => (
            <i key={i} style={{ background: i === HERO.length - 1 ? 'hsl(135, 70%, 62%)' : t.css }} />
          ))}
        </div>
      </section>
      <section className="cards" aria-label="Games">
        {GAMES.map((g) => {
          const Preview = PREVIEWS[g.id];
          return (
            <article className="card game-card" key={g.id}>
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
