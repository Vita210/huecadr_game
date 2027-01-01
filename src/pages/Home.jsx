import { Link } from 'react-router-dom';
import { GAMES } from '../data/games.js';
import { PREVIEWS } from '../components/Previews.jsx';
import ColorFlowers from '../components/ColorFlowers.jsx';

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
        <div className="hero-art"><ColorFlowers /></div>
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
