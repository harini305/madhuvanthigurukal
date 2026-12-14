'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { GALLERY, EVENTS, EVENT_TYPES } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TILES = GALLERY.slice(0, 6);

export default function Stage() {
  const scope = useRef(null);
  const dlg = useRef(null);
  const [idx, setIdx] = useState(0);
  const [now, setNow] = useState(null);
  const swipe = useRef(null);

  useEffect(() => setNow(Date.now()), []);

  // Tiles land as a tihai: the same three-beat phrase three times, ending together.
  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const tiles = gsap.utils.toArray('.tile');
      gsap.set(tiles, { clipPath: 'inset(0 0 100% 0)' });
      ScrollTrigger.create({
        trigger: scope.current,
        start: 'top 75%',
        once: true,
        onEnter: () => gsap.to(tiles, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'power3.out', delay: (i) => [0, 0.12, 0.24][i % 3] + Math.floor(i / 3) * 0.3 }),
      });
      const t = setTimeout(() => gsap.set(tiles, { clipPath: 'inset(0 0 0% 0)' }), 3500);
      return () => clearTimeout(t);
    },
    { scope },
  );

  const open = (i) => { setIdx(i); dlg.current?.showModal(); };
  const close = () => dlg.current?.close();
  const go = (d) => setIdx((i) => (i + d + GALLERY.length) % GALLERY.length);

  useEffect(() => {
    const d = dlg.current;
    const onKey = (e) => {
      if (!d.open) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const status = (ev) => {
    if (now === null) return '';
    const s = Date.parse(ev.start);
    const e = Date.parse(ev.end);
    if (now > e) return 'Past';
    if (now >= s) return 'On now';
    return 'Upcoming';
  };
  const sorted = [...EVENTS].sort((a, b) => Date.parse(b.start) - Date.parse(a.start));
  const cur = GALLERY[idx];

  return (
    <section id="stage" className="screen stage" ref={scope} aria-labelledby="stage-h">
      <ul className="mosaic">
        {TILES.map((g, i) => (
          <li key={g.id} className="tile">
            <button type="button" onClick={() => open(i)} aria-label={`Open photo: ${g.alt}`}>
              <img src={`/img/g/${g.id}-900.webp`} alt={g.alt} loading="lazy" />
              {i === TILES.length - 1 && <span className="tile-more">All {GALLERY.length} photos</span>}
            </button>
          </li>
        ))}
      </ul>

      <div className="st-side" data-taal>
        <h2 id="stage-h" data-reveal>On stage</h2>
        <p className="lead" data-reveal>Every student gets stage experience at the Gurukul’s Annual Day.</p>
        <ul className="events" data-reveal>
          {sorted.map((ev) => (
            <li key={ev.title}>
              <div>
                <h3>{ev.title}</h3>
                <p>{ev.when}, {ev.where}</p>
              </div>
              {status(ev) && <span className={`chip chip-${status(ev).toLowerCase().replace(' ', '-')}`}>{status(ev)}</span>}
            </li>
          ))}
        </ul>
        <div className="hire" data-reveal>
          <img src="/img/p/house-concert.webp" alt="Flute, tabla and keyboard at a house concert" loading="lazy" />
          <div className="hire-in">
            <h3>Hire us for your event</h3>
            <div className="chips">
              {EVENT_TYPES.map((t) => (
                <a key={t} className="chip chip-btn" href="#contact" data-prefill={JSON.stringify({ mode: 'event', eventType: t })}>{t}</a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <dialog
        ref={dlg}
        className="lightbox"
        aria-label="Annual Day photos"
        onClick={(e) => { if (e.target === dlg.current) close(); }}
        onPointerDown={(e) => { swipe.current = e.clientX; }}
        onPointerUp={(e) => {
          if (swipe.current === null) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
      >
        <div className="lb-in">
          <figure className="lb-fig">
            <img key={cur.id} src={`/img/g/${cur.id}-1600.webp`} alt={cur.alt} loading="lazy" />
            <figcaption>{cur.alt}</figcaption>
          </figure>
          <div className="lb-bar">
            <button type="button" className="btn btn-ghost-light btn-sm" onClick={() => go(-1)}>Previous</button>
            <ul className="lb-thumbs">
              {GALLERY.map((g, i) => (
                <li key={g.id}>
                  <button type="button" className={i === idx ? 'is-on' : ''} onClick={() => setIdx(i)} aria-label={`Photo ${i + 1}: ${g.alt}`} aria-current={i === idx}>
                    <img src={`/img/g/${g.id}-900.webp`} alt="" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-ghost-light btn-sm" onClick={() => go(1)}>Next</button>
            <button type="button" className="btn btn-gold btn-sm" onClick={close}>Close</button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
