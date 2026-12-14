'use client';

import { useRef, useState, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { GURUS } from '@/lib/content';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function Strand({ guru, guruImg, guruPos, shishya, onOpen, side }) {
  return (
    <div className={`strand strand-${side}`} data-taal>
      <div className="node node-guru" data-reveal>
        {guruImg ? (
          <img className="circle circle-s" src={guruImg} alt={guru} style={{ objectPosition: guruPos }} loading="lazy" />
        ) : (
          <span className="circle circle-s medallion" aria-hidden="true">Kiran<br />Godkhindi</span>
        )}
        <span className="node-name">{guru}</span>
      </div>
      <svg className="thread" viewBox="0 0 40 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M20 0 C 4 60, 36 120, 20 200" pathLength="1" />
      </svg>
      <button type="button" className="node node-shishya" onClick={(e) => onOpen(shishya, e.currentTarget)} data-reveal aria-haspopup="dialog">
        <img className="circle circle-l" src={GURUS[shishya].img} alt={GURUS[shishya].name} style={{ objectPosition: GURUS[shishya].pos }} loading="lazy" />
        <span className="node-name">{GURUS[shishya].name}</span>
        <span className="node-role">{GURUS[shishya].instrument}, read the story</span>
      </button>
    </div>
  );
}

export default function Gurukul() {
  const scope = useRef(null);
  const panel = useRef(null);
  const count = useRef(null);
  const [open, setOpen] = useState(null);
  const lastTrigger = useRef(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const paths = gsap.utils.toArray('.thread path');
      if (reduce) return;
      gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
      ScrollTrigger.create({
        trigger: scope.current,
        start: 'top 70%',
        once: true,
        onEnter: () => {
          // Guru → shishya: the bansuri thread lands on sam, the tabla thread a beat later.
          gsap.to(paths, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', stagger: 0.35 });
          const o = { v: 4 };
          gsap.to(o, {
            v: 600,
            duration: 1.6,
            ease: 'expo.out',
            onUpdate: () => { if (count.current) count.current.textContent = `${Math.round(o.v)}+`; },
          });
        },
      });
      const t = setTimeout(() => {
        gsap.set(paths, { strokeDashoffset: 0 });
        if (count.current) count.current.textContent = '600+';
      }, 4000);
      return () => clearTimeout(t);
    },
    { scope },
  );

  const openStory = (key, btn) => {
    lastTrigger.current = btn;
    setOpen(key);
  };

  useEffect(() => {
    const p = panel.current;
    if (!p) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (open) {
      const host = p.parentElement.getBoundingClientRect();
      const b = lastTrigger.current?.querySelector('img')?.getBoundingClientRect();
      const x = b ? b.left + b.width / 2 - host.left : host.width / 2;
      const y = b ? b.top + b.height / 2 - host.top : host.height / 2;
      p.hidden = false;
      if (reduce) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      else gsap.fromTo(p, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(150% at ${x}px ${y}px)`, duration: 0.55, ease: 'power3.out' });
      p.querySelector('.story-close')?.focus();
      const onKey = (e) => e.key === 'Escape' && setOpen(null);
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
    if (!p.hidden) {
      gsap.to(p, {
        opacity: 0,
        duration: 0.18,
        ease: 'power1.out',
        onComplete: () => { p.hidden = true; gsap.set(p, { clearProps: 'opacity,clipPath' }); lastTrigger.current?.focus(); },
      });
    }
  }, [open]);

  const g = open ? GURUS[open] : null;

  return (
    <section id="gurukul" className="screen gurukul" ref={scope} aria-labelledby="gurukul-h">
      <div className="gk-text" data-taal>
        <h2 id="gurukul-h" data-reveal>Began in 2009 with 4 students</h2>
        <p className="gk-count" data-reveal>
          <span ref={count} className="gk-num">600+</span>
          <span className="gk-num-label">students trained in the <span className="nw">Guru-Shishya</span> Parampara</span>
        </p>
        <p data-reveal>
          Founded under the blessings of Pandit Venkatesh Godkhindi by Sri Giridhar Dodderi and Sri Harsha R, the Gurukul is a place where music is not merely taught, but lived.
        </p>
        <figure className="gk-photo" data-reveal>
          <img src="/img/p/studio-duo.webp" alt="Tabla and bansuri played together in the studio" loading="lazy" />
        </figure>
      </div>

      <div className="gk-lineage">
        <div className="strands">
          <Strand side="flute" guru="Pandit Venkatesh Godkhindi" guruImg="/img/p/pandit-venkatesh.webp" guruPos="38% 30%" shishya="giridhar" onOpen={openStory} />
          <Strand side="tabla" guru="Pandit Kiran Godkhindi" shishya="harsha" onOpen={openStory} />
        </div>
        <p className="lineage-note">Two lineages, one Gurukul. Tap a portrait to read the guru’s story.</p>

        <div className="story" ref={panel} hidden role="dialog" aria-modal="false" aria-labelledby="story-h">
          {g && (
            <>
              <div className="story-head">
                <img className="circle circle-m" src={g.img} alt="" style={{ objectPosition: g.pos }} />
                <div>
                  <h3 id="story-h">{g.name}</h3>
                  <p className="story-role">{g.role}</p>
                </div>
                <button type="button" className="story-close" onClick={() => setOpen(null)}>Close</button>
              </div>
              <ul className="story-facts">
                {g.facts.map((f) => <li key={f}>{f}</li>)}
              </ul>
              <p className="story-line">{g.line}</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
