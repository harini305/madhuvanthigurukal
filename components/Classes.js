'use client';

import { CLASSES, WHO } from '@/lib/content';

// Flip cards: hover on fine pointers, tap on touch, :focus-within on keyboard.
// Under reduced motion the back fades in instead of turning (CSS).
export default function Classes() {
  const toggle = (e) => {
    // Touch / click on the card body flips it; buttons on the back keep working.
    if (e.target.closest('a,button')) return;
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    e.currentTarget.classList.toggle('is-flipped');
  };

  return (
    <section id="classes" className="screen classes" aria-labelledby="classes-h">
      <div className="cl-side" data-taal>
        <h2 id="classes-h" data-reveal>Classes</h2>
        <p className="lead" data-reveal>A tailored curriculum for every level, taught in person and online.</p>
        <h3 className="cl-who-h" data-reveal>Who should join</h3>
        <ul className="cl-who">
          {WHO.map((w) => <li key={w} data-reveal>{w}</li>)}
        </ul>
        <figure className="cl-photo" data-reveal>
          <img src="/img/p/accompaniment.webp" alt="Bansuri with tabla accompaniment at a concert" loading="lazy" />
        </figure>
      </div>

      <ul className="cards" data-taal>
        {CLASSES.map((c) => (
          <li key={c.id} className="flip" data-reveal onClick={toggle}>
            <div className="flip-in">
              <div className="face front" aria-hidden="false">
                <img src={c.img} alt={c.alt} style={{ objectPosition: c.pos }} loading="lazy" />
                <div className="front-cap">
                  <h3>{c.title}</h3>
                  <span className="chip">Contact for fees</span>
                </div>
              </div>
              <div className="face back">
                <h3>{c.title}</h3>
                <p>{c.line}</p>
                <ul className="learn">
                  {c.learn.map((l) => <li key={l}>{l}</li>)}
                </ul>
                <p className="back-guru">{c.guru}</p>
                <div className="btn-col">
                  <a
                    className="btn btn-gold"
                    href="#contact"
                    data-prefill={JSON.stringify(
                      c.id === 'workshops'
                        ? { mode: 'class', message: 'I would like to know about tabla and flute workshops.' }
                        : { mode: 'class', instrument: c.id },
                    )}
                  >
                    {c.id === 'workshops' ? 'Ask about workshops' : 'Register'}
                  </a>
                  {c.id !== 'workshops' && (
                    <a className="btn btn-ghost-light" href="#riyaz" data-riyaz={c.id}>See batches</a>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
