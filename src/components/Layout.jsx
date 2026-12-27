import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { GAMES } from '../data/games.js';

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const close = () => setOpen(false);
  return (
    <>
      <header className="nav">
        <div className="nav-in">
          <Link to="/" className="brand" onClick={close}>
            <Logo />
            <span>huecade</span>
          </Link>
          <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          <nav className={open ? 'links open' : 'links'} aria-label="Games">
            {GAMES.map((g) => (
              <NavLink key={g.path} to={g.path} onClick={close}>{g.title}</NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main key={pathname} className="page">{children}</main>
    </>
  );
}
