'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { HERO_SLIDES } from '@/lib/content';
import { tanpuraReveal, fadeReveal } from '@/lib/tanpura';
import LiveBackground from './LiveBackground';

gsap.registerPlugin(useGSAP);

const HOLD = 6.5;

function urlFor(id) {
  const portrait = window.innerWidth / window.innerHeight < 0.85;
  if (portrait) return `/img/hero/${id}-m.webp`;
  const big = window.innerWidth * (window.devicePixelRatio || 1) > 1800;
  return `/img/hero/${id}-${big ? 1920 : 1600}.webp`;
}

async function decode(url) {
  const im = new Image();
  im.src = url;
  try { await im.decode(); } catch { /* still usable once loaded */ }
}

export default function Hero() {
  const scope = useRef(null);
  const frame = useRef(null);
  const kb = useRef(null);
  const pic = useRef(null);
  const base = useRef(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Ken Burns lives on the single wrapper; the images themselves never transform.
      if (!reduce) {
        gsap.fromTo(kb.current, { scale: 1 }, { scale: 1.035, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1, force3D: true });
      }

      let index = 0;
      let busy = false;
      let visible = true;
      let timer = null;
      let active = null;
      let alive = true;

      const schedule = () => {
        timer?.kill();
        timer = gsap.delayedCall(HOLD, next);
      };

      async function next() {
        if (!alive) return;
        if (busy || !visible || document.hidden) { schedule(); return; }
        busy = true;
        const to = (index + 1) % HERO_SLIDES.length;
        const slide = HERO_SLIDES[to];
        const url = urlFor(slide.id);
        await decode(url);
        if (!alive) return;
        const host = kb.current;
        const { width: W, height: H } = frame.current.getBoundingClientRect();
        const run = reduce ? fadeReveal : tanpuraReveal;
        active = run({
          host,
          url,
          W: Math.round(W),
          H: Math.round(H),
          slide,
          onDone: async (layer) => {
            // Hand the new photo to the base image, then drop the reveal layer once painted.
            const img = base.current;
            pic.current?.querySelectorAll('source').forEach((s) => s.remove());
            img.removeAttribute('srcset');
            img.src = url;
            img.alt = slide.alt;
            try { await img.decode(); } catch {}
            requestAnimationFrame(() => requestAnimationFrame(() => {
              layer.remove();
              active = null;
              index = to;
              busy = false;
              if (alive) schedule();
            }));
          },
        });
      }

      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.2 });
      io.observe(frame.current);
      schedule();

      return () => {
        alive = false;
        timer?.kill();
        active?.tween?.kill();
        io.disconnect();
      };
    },
    { scope },
  );

  const first = HERO_SLIDES[0];
  return (
    <section id="top" className="hero" ref={scope} aria-label="Madhuvanthi Gurukul">
      <div className="hero-frame" ref={frame}>
        <div className="hero-kb" ref={kb}>
          <picture ref={pic}>
            <source media="(max-aspect-ratio: 17/20)" srcSet={`/img/hero/${first.id}-m.webp`} />
            <img
              ref={base}
              className="hero-img"
              src={`/img/hero/${first.id}-1600.webp`}
              srcSet={`/img/hero/${first.id}-1600.webp 1600w, /img/hero/${first.id}-1920.webp 1920w`}
              sizes="100vw"
              alt={first.alt}
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <LiveBackground kind="haze" delay={900} />
      </div>
      <div className="hero-copy">
        <h1>Flute and tabla classes in Bangalore</h1>
        <p>Learn from experienced musicians through the traditional Guru-Shishya Parampara, since 2009.</p>
        <div className="btn-row">
          <a className="btn btn-gold" href="#contact" data-prefill='{"mode":"class"}'>Register for a class</a>
          <a className="btn btn-ghost-light" href="#riyaz">See batch timings</a>
        </div>
      </div>
    </section>
  );
}
