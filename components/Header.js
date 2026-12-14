'use client';

import { useEffect, useState } from 'react';
import { NAV } from '@/lib/content';

export default function Header() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Reload always starts at the top (the hash is kept out of the way).
    if (window.location.hash) history.replaceState(null, '', window.location.pathname);
    window.scrollTo(0, 0);

    const hero = document.getElementById('top');
    const footer = document.getElementById('site-footer');
    const io1 = new IntersectionObserver(
      ([e]) => setSolid(!e.isIntersecting),
      { rootMargin: '-90px 0px 0px 0px', threshold: 0 },
    );
    const io2 = new IntersectionObserver(([e]) => {
      setHidden(e.isIntersecting);
      document.documentElement.classList.toggle('at-footer', e.isIntersecting);
    });
    if (hero) io1.observe(hero);
    if (footer) io2.observe(footer);
    return () => { io1.disconnect(); io2.disconnect(); };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`site-header${solid || open ? ' is-solid' : ''}${hidden && !open ? ' is-hidden' : ''}`}>
      <div className="header-in">
        <a className="wordmark" href="#top" onClick={() => setOpen(false)} aria-label="Madhuvanthi Gurukul, back to top">
          Madhuvanthi Gurukul
        </a>
        <nav id="main-nav" className={`nav${open ? ' is-open' : ''}`} aria-label="Main">
          <ul>
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={() => setOpen(false)}>{n.label}</a>
              </li>
            ))}
          </ul>
          <a className="btn btn-gold nav-cta" href="#contact" data-prefill='{"mode":"class"}' onClick={() => setOpen(false)}>
            Register
          </a>
        </nav>
        <button
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span /><span />
        </button>
      </div>
    </header>
  );
}
