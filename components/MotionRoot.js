'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

// Three reveal layers, all once-only, all transform / opacity / clip-path:
// 1. Text: headings and lead lines rise out of a mask, line by line (SplitText, re-split on resize).
// 2. Images: a clip-path reveal whose direction belongs to its section (a stage curtain rising,
//    the breath line sweeping across, a portrait opening as a circle) while the photo settles from 1.14.
// 3. Everything else marked [data-reveal]: a soft rise in taal time (beats of four, sam leads).
// Failsafes: anything still hidden 2s after its trigger fires, or 2s after load if already on screen,
// is shown. Under reduced motion nothing is hidden at all.

const LINES = '.hero-copy h1, .hero-copy p, main section h2, .cl-side .lead, .st-side .lead, .gk-text > p:not(.gk-count)';

const CLIP = {
  up: 'inset(100% 0% 0% 0%)',      // stage curtain rising: revealed from the floor up
  down: 'inset(0% 0% 100% 0%)',
  right: 'inset(0% 100% 0% 0%)',   // the breath line: sweeps left to right
  left: 'inset(0% 0% 0% 100%)',
  circle: 'circle(0% at 50% 50%)',
};
const OPEN = { circle: 'circle(75% at 50% 50%)', default: 'inset(0% 0% 0% 0%)' };

// [selector, direction, stagger between siblings, inner image selector]
const IMAGES = [
  ['.gk-photo', 'up', 0, 'img'],
  ['.node-shishya .circle-l', 'circle', 0.25, null],
  ['.flip', 'up', 0.14, '.front img'],
  ['.cl-photo', 'up', 0, 'img'],
  ['.rz-photo', 'right', 0, 'img'],
  ['.board-photo', 'right', 0, 'img'],
  ['.hire', 'left', 0, 'img'],
  ['.vc-photo', 'up', 0, 'img'],
  ['.ask', 'left', 0, 'img'],
  ['.map', 'down', 0, null],
];
const IMAGE_SEL = IMAGES.map((r) => r[0]).join(', ');

export default function MotionRoot() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers = [];
    const pending = new Set(); // tweens that must finish before their failsafe
    const failsafe = (tw) => {
      pending.add(tw);
      timers.push(setTimeout(() => { if (tw.progress() < 1) tw.progress(1); pending.delete(tw); }, 2000));
    };
    let ctx;

    const run = () => {
      ctx = gsap.context(() => {
        // 3. Soft rise for the remaining [data-reveal] items, grouped by [data-taal].
        const items = gsap.utils.toArray('[data-reveal]').filter((el) => !el.matches(LINES) && !el.matches(IMAGE_SEL));
        const groups = new Map();
        items.forEach((el) => {
          const g = el.closest('[data-taal]') || el.parentElement;
          if (!groups.has(g)) groups.set(g, []);
          groups.get(g).push(el);
        });
        groups.forEach((els, g) => {
          const tw = gsap.fromTo(
            els,
            { opacity: 0, y: (i) => (i % 4 === 0 ? 22 : 14) },
            {
              opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', clearProps: 'transform',
              delay: (i) => i * 0.07 + Math.floor(i / 4) * 0.08,
              paused: true,
            },
          );
          ScrollTrigger.create({ trigger: g, start: 'top 88%', once: true, onEnter: () => { tw.play(); failsafe(tw); } });
        });

        // 1. Line-mask text.
        gsap.utils.toArray(LINES).forEach((el) => {
          const hero = !!el.closest('.hero');
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'ln',
            autoSplit: true,
            onSplit(self) {
              const tw = gsap.from(self.lines, {
                yPercent: 112,
                duration: hero ? 1.05 : 0.95,
                ease: 'expo.out',
                stagger: 0.09,
                delay: hero ? (el.tagName === 'H1' ? 0.15 : 0.45) : 0,
                paused: true,
                onComplete: () => self.revert(), // back to plain text once landed
              });
              ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => { tw.play(); failsafe(tw); } });
              return tw;
            },
          });
          gsap.set(el, { opacity: 1 }); // the old fade must not hold the heading back
        });

        // Hero buttons follow the headline.
        const heroBtns = document.querySelector('.hero-copy .btn-row');
        if (heroBtns) failsafe(gsap.fromTo(heroBtns, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', delay: 0.75, clearProps: 'transform' }));

        // 2. Image reveals.
        IMAGES.forEach(([sel, dir, stagger, inner]) => {
          gsap.utils.toArray(sel).forEach((el, i) => {
            const img = inner ? el.querySelector(inner) : null;
            const tl = gsap.timeline({
              paused: true,
              delay: i * stagger,
              onComplete: () => gsap.set([el, img].filter(Boolean), { clearProps: 'clipPath,transform' }),
            });
            tl.fromTo(el, { clipPath: CLIP[dir], opacity: 1 }, { clipPath: OPEN[dir] || OPEN.default, duration: 1.15, ease: 'power3.inOut' }, 0);
            if (img) tl.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 1.5, ease: 'expo.out' }, 0);
            ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => { tl.play(); failsafe(tl); } });
          });
        });
      });

      // Anything already on screen gets the failsafe from load.
      timers.push(setTimeout(() => {
        ScrollTrigger.getAll().forEach((st) => {
          const r = st.trigger?.getBoundingClientRect?.();
          if (r && r.top < window.innerHeight && r.bottom > 0 && !st.isActive && st.progress === 0) st.vars.onEnter?.(st);
        });
      }, 2000));
    };

    // Lines must be measured with the real fonts.
    let cancelled = false;
    document.fonts.ready.then(() => { if (!cancelled) run(); });

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      ctx?.revert();
    };
  }, []);

  return null;
}
