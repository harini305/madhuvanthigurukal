'use client';

import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { REVIEWS, FAQ, PHONES } from '@/lib/content';
import LiveBackground from './LiveBackground';

function Stars() {
  return (
    <span className="stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20"><path d="M10 1.5l2.6 5.5 6 .7-4.5 4.1 1.2 5.9L10 14.8 4.7 17.7l1.2-5.9L1.4 7.7l6-.7z" /></svg>
      ))}
    </span>
  );
}

// Stacked-card shuffle: the top review slides away and tucks under the stack.
function ReviewStack() {
  const [order, setOrder] = useState(REVIEWS.map((_, i) => i));
  const top = useRef(null);
  const drag = useRef(null);
  const busy = useRef(false);

  const next = (dir = 1) => {
    if (busy.current) return;
    busy.current = true;
    const el = top.current;
    const done = () => {
      setOrder((o) => [...o.slice(1), o[0]]);
      gsap.set(el, { clearProps: 'transform,opacity' });
      busy.current = false;
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !el) { done(); return; }
    gsap.to(el, { x: `${dir * 112}%`, rotate: dir * 5, opacity: 0, duration: 0.3, ease: 'power2.out', onComplete: done });
  };

  const onDown = (e) => {
    if (e.target.closest('button')) return;
    drag.current = { x: e.clientX, dx: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    drag.current.dx = e.clientX - drag.current.x;
    gsap.set(top.current, { x: drag.current.dx, rotate: drag.current.dx / 40 });
  };
  const onUp = () => {
    if (!drag.current) return;
    const { dx } = drag.current;
    drag.current = null;
    if (Math.abs(dx) > 80) next(dx > 0 ? 1 : -1);
    else gsap.to(top.current, { x: 0, rotate: 0, duration: 0.3, ease: 'expo.out' });
  };

  return (
    <div className="stack-wrap">
      <ul className="stack" aria-live="polite">
        {order.map((ri, pos) => {
          const r = REVIEWS[ri];
          return (
            <li
              key={r.name}
              ref={pos === 0 ? top : null}
              className={`review pos-${pos}`}
              aria-hidden={pos !== 0}
              onPointerDown={pos === 0 ? onDown : undefined}
              onPointerMove={pos === 0 ? onMove : undefined}
              onPointerUp={pos === 0 ? onUp : undefined}
              onPointerCancel={pos === 0 ? onUp : undefined}
            >
              <Stars />
              <blockquote>{r.text}</blockquote>
              <p className="review-by">{r.name}<span>Google review</span></p>
            </li>
          );
        })}
      </ul>
      <button type="button" className="btn btn-ghost-light btn-sm stack-next" onClick={() => next(1)}>Next review</button>
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq" data-taal>
      <h3 className="faq-h" data-reveal>Common questions</h3>
      <ul>
        {FAQ.map((f, i) => (
          <li key={f.q} className={`qa${open === i ? ' is-open' : ''}`} data-reveal>
            <h4>
              <button type="button" aria-expanded={open === i} aria-controls={`qa-${i}`} id={`qb-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                {f.q}
                <span className="qa-icon" aria-hidden="true" />
              </button>
            </h4>
            <div className="qa-a" id={`qa-${i}`} role="region" aria-labelledby={`qb-${i}`}>
              <div><p>{f.a}</p></div>
            </div>
          </li>
        ))}
      </ul>
      <div className="ask" data-reveal>
        <img src="/img/g/DSC08513-1600.webp" alt="" loading="lazy" />
        <div className="ask-in">
          <h3>Still have a question?</h3>
          <p>Tell us the learner’s age and experience, and the gurus will suggest a batch.</p>
          <div className="btn-row">
            <a className="btn btn-gold btn-sm" href="#contact" data-prefill='{"mode":"class"}'>Ask the gurus</a>
            <a className="btn btn-ghost-light btn-sm" href={`tel:${PHONES.flute.tel}`}>Call {PHONES.flute.display}</a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Voices() {
  return (
    <section id="voices" className="screen voices has-live" aria-labelledby="voices-h">
      <LiveBackground kind="petals" />
      <div className="vc-side" data-taal>
        <h2 id="voices-h" data-reveal>What families say</h2>
        <p className="rating" data-reveal>
          <span className="rating-num">4.9</span>
          <span className="rating-txt"><Stars />Google rating</span>
        </p>
        <div data-reveal className="vc-stack"><ReviewStack /></div>
        <figure className="vc-photo" data-reveal>
          <img src="/img/p/havyaka-stage.webp" alt="Bansuri and tabla in concert before a community audience" loading="lazy" />
        </figure>
      </div>
      <Faq />
    </section>
  );
}
