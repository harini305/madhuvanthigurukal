// Tanpura pluck reveal (hero transition, see docs/site-build-plan.md §4 / §1).
// Four strings are plucked in turn; each vibrates as a standing wave pinned beyond the
// frame edges and its envelope opens a lens-shaped band that reveals the incoming photo.
// One inline SVG per change: <image> + <mask> of 4 paths whose `d` is rebuilt from a
// single GSAP proxy tween (4 paths per tick, transform-free, cheap).

import { gsap } from 'gsap';

const NS = 'http://www.w3.org/2000/svg';
const SEG = 26; // points per side
const STAGGER = 0.22; // pluck stagger (s)
const OPEN_DELAY = 0.15; // string shows before its lens opens
const OPEN = 1.4; // lens opening (s)
const DECAY = 0.45; // vibration decay constant (s)

let uid = 0;
const ease = gsap.parseEase('power3.inOut');

function el(name, attrs) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}

export function tanpuraReveal({ host, url, W, H, slide, onDone }) {
  const id = `tp${++uid}`;
  const svg = el('svg', {
    class: 'tp-svg',
    viewBox: `0 0 ${W} ${H}`,
    width: W,
    height: H,
    'aria-hidden': 'true',
    preserveAspectRatio: 'none',
  });
  const defs = el('defs', {});
  const mask = el('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H });
  mask.appendChild(el('rect', { x: 0, y: 0, width: W, height: H, fill: 'black' }));
  const rot = `rotate(${slide.tilt} ${W / 2} ${H / 2})`;
  const lensG = el('g', { transform: rot, fill: 'white' });
  mask.appendChild(lensG);
  defs.appendChild(mask);
  svg.appendChild(defs);

  const img = el('image', { href: url, x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'xMidYMid slice', mask: `url(#${id})` });
  svg.appendChild(img);
  const stringG = el('g', { transform: rot, fill: 'none', stroke: '#F3D2AA', 'stroke-width': 1.5, 'stroke-linecap': 'round' });
  svg.appendChild(stringG);

  const n = slide.strings.length;
  const lenses = [];
  const strings = [];
  for (let i = 0; i < n; i++) {
    lenses.push(lensG.appendChild(el('path', { d: '' })));
    strings.push(stringG.appendChild(el('path', { d: '', opacity: 0 })));
  }
  host.appendChild(svg);

  // Pluck time per string from the order (order[k] = string index plucked k-th).
  const pluckAt = new Array(n);
  slide.order.forEach((si, k) => { pluckAt[si] = k * STAGGER; });

  const y0 = -0.14 * H;
  const y1 = 1.14 * H;
  // Final half-width: far enough that the union of lenses covers every corner. The lens is
  // narrowest at the frame edges (profile ≈ 0.66 there), so divide the farthest gap by it.
  const xs = slide.strings.map((f) => f * W).sort((a, b) => a - b);
  let gap = Math.max(xs[0], W - xs[xs.length - 1]);
  for (let i = 1; i < xs.length; i++) gap = Math.max(gap, (xs[i] - xs[i - 1]) / 2);
  const tiltPad = H * Math.abs(Math.tan((slide.tilt * Math.PI) / 180));
  const maxHW = Math.max(W * 0.42, (gap + tiltPad) / 0.62 + 24);
  const A0 = Math.min(W * 0.012, 18);
  const omega = 2 * Math.PI * (slide.freq || 8);
  const total = (n - 1) * STAGGER + OPEN_DELAY + OPEN;

  // Precompute the pinched lens profile and the standing-wave shape.
  const prof = [];
  for (let j = 0; j <= SEG; j++) {
    const s = j / SEG;
    const sn = Math.sin(Math.PI * s);
    prof.push({ y: y0 + s * (y1 - y0), p: Math.pow(sn, 0.35), w: sn });
  }

  const proxy = { t: 0 };
  function render() {
    const t = proxy.t;
    for (let i = 0; i < n; i++) {
      const lt = t - pluckAt[i];
      const cx = slide.strings[i] * W;
      if (lt <= 0) continue;
      const amp = A0 * Math.exp(-lt / DECAY);
      const phase = Math.sin(omega * lt + i);
      const open = Math.min(Math.max((lt - OPEN_DELAY) / OPEN, 0), 1);
      const hw = ease(open) * maxHW;

      let left = '';
      let right = '';
      let line = '';
      for (let j = 0; j <= SEG; j++) {
        const { y, p, w } = prof[j];
        const x = cx + amp * w * phase;
        const yy = y.toFixed(1);
        line += `${j ? 'L' : 'M'}${x.toFixed(1)} ${yy}`;
        if (hw > 0.2) {
          left += `${j ? 'L' : 'M'}${(x - hw * p).toFixed(1)} ${yy}`;
          right = `L${(x + hw * p).toFixed(1)} ${yy}` + right;
        }
      }
      lenses[i].setAttribute('d', hw > 0.2 ? `${left}${right}Z` : '');
      strings[i].setAttribute('d', line);
      // The string is visible while it rings, then dissolves into the opening band.
      const fadeIn = Math.min(lt / 0.25, 1);
      const fadeOut = 1 - Math.min(Math.max((open - 0.3) / 0.3, 0), 1);
      strings[i].setAttribute('opacity', (0.75 * fadeIn * fadeOut).toFixed(3));
    }
  }

  const tween = gsap.to(proxy, {
    t: total,
    duration: total,
    ease: 'none',
    onUpdate: render,
    onComplete: () => onDone(svg),
  });
  return { tween, svg };
}

// Reduced-motion version: a short opacity fade, no movement.
export function fadeReveal({ host, url, onDone }) {
  const im = document.createElement('img');
  im.className = 'tp-fade';
  im.alt = '';
  im.src = url;
  host.appendChild(im);
  const tween = gsap.fromTo(im, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'sine.inOut', onComplete: () => onDone(im) });
  return { tween, svg: im };
}
