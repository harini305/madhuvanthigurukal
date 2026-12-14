'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { SA, SWARAS, AROHA, THEKA, DAYS, DAY_NAMES, PHONES, batchesFor } from '@/lib/content';
import LiveBackground from './LiveBackground';

// Tells the section's resonance strings where a note sounded and how high it is.
function ring(el, k) {
  const r = el?.getBoundingClientRect();
  if (!r || !r.width) return;
  window.dispatchEvent(new CustomEvent('mg:note', { detail: { cx: r.left + r.width / 2, cy: r.top + r.height / 2, k } }));
}

// ---------- shared sound loader (Web Audio, imported on the first tap only) ----------
let audioMod = null;
async function sound() {
  if (!audioMod) audioMod = await import('@/lib/audio');
  return audioMod;
}

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Bansuri ----------
const HOLE_X = [380, 445, 510, 575, 640, 705, 770]; // Sa .. Ni (viewBox 0 0 1000 140)
const END_X = 948; // the open far end plays upper Sa
const MOUTH_X = 150;

function Bansuri({ soundOn, onNote, seqRef }) {
  const breath = useRef(null);
  const wrap = useRef(null);
  const ladder = useRef(null);
  const [lit, setLit] = useState(null);
  const [glow, setGlow] = useState(false);
  const recent = useRef([]);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 699px)');
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const play = useCallback(
    async (i) => {
      const sw = SWARAS[i];
      setLit(i);
      setTimeout(() => setLit((v) => (v === i ? null : v)), 420);
      onNote(sw.id);
      ring(ladder.current?.children[i], 0.8 + Math.log2(sw.ratio) * 1.3);
      if (!reduceMotion() && breath.current) {
        const x = i < 7 ? HOLE_X[i] : END_X;
        const p = breath.current;
        p.setAttribute('d', `M${MOUTH_X} 70 L${x} 70`);
        const len = x - MOUTH_X;
        gsap.killTweensOf(p);
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len, opacity: 0.95 }, { strokeDashoffset: 0, duration: 0.28, ease: 'power2.out' });
        gsap.to(p, { opacity: 0, duration: 0.4, delay: 0.3, ease: 'power1.out' });
      }
      recent.current = [...recent.current, sw.id].slice(-AROHA.length);
      if (recent.current.join() === AROHA.join() && !seqRef.current) {
        setGlow(true);
        onNote('Aroha of Raga Madhuvanti');
        setTimeout(() => setGlow(false), 1400);
      }
      if (soundOn) (await sound()).playFlute(SA * sw.ratio);
    },
    [soundOn, onNote, seqRef],
  );

  useEffect(() => {
    const el = wrap.current;
    const onKey = (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 8 && el.contains(document.activeElement)) { e.preventDefault(); play(n - 1); }
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [play]);

  // Exposed for the guided phrase.
  useEffect(() => { seqRef.playIndex = play; }, [play, seqRef]);

  return (
    <div className="flute-play">
    {/* Raga staircase: each swara's height is its pitch above Sa, so the aroha climbs visibly. */}
    <div className="ladder" aria-hidden="true" ref={ladder}>
      {SWARAS.map((s, i) => (
        <span
          key={s.id}
          className={`rung${lit === i ? ' is-lit' : ''}`}
          style={{ '--h': `${30 + 70 * Math.log2(s.ratio)}%` }}
          onPointerDown={(e) => { e.preventDefault(); play(i); }}
        >
          <span>{s.id}</span>
        </span>
      ))}
    </div>
    <div className={`bansuri${glow ? ' is-glow' : ''}`} ref={wrap}>
      <svg viewBox="0 0 1000 140" className="bansuri-svg" aria-hidden="true">
        <defs>
          <linearGradient id="bamboo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E2BC82" />
            <stop offset="0.45" stopColor="#C89B5E" />
            <stop offset="1" stopColor="#8E6236" />
          </linearGradient>
        </defs>
        <rect x="40" y="48" width="920" height="44" rx="22" fill="url(#bamboo)" />
        {[70, 96, 290, 860, 888, 914].map((x) => (
          <rect key={x} x={x} y="47" width="10" height="46" rx="2" fill="#2A1D14" />
        ))}
        <ellipse cx={MOUTH_X} cy="70" rx="12" ry="8" fill="#2A1D14" />
        <path ref={breath} className="breath" d="" />
      </svg>
      <div className="holes">
        {SWARAS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`hole${i === 7 ? ' hole-end' : ''}${lit === i ? ' is-lit' : ''}`}
            style={{ left: `${((i < 7 ? HOLE_X[i] : END_X) / 1000) * 100}%` }}
            onPointerDown={(e) => { e.preventDefault(); play(i); }}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(i); } }}
            aria-label={`Play ${s.id}`}
            tabIndex={narrow ? -1 : 0}
            aria-hidden={narrow}
          >
            <span className="hole-dot" />
            <span className="hole-label">{s.id}</span>
          </button>
        ))}
      </div>
      {narrow && (
        <div className="swara-keys" role="group" aria-label="Swaras">
          {SWARAS.map((s, i) => (
            <button key={s.id} type="button" className={`bol${lit === i ? ' is-on' : ''}`} onPointerDown={(e) => { e.preventDefault(); play(i); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(i); } }} aria-label={`Play ${s.id}`}>
              {s.id}
            </button>
          ))}
        </div>
      )}
    </div>
    </div>
  );
}

// ---------- Tabla (top view): bayan left, dayan right, Teentaal ring around ----------
const RING = Array.from({ length: 16 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 16) * Math.PI * 2;
  return { x: 320 + Math.cos(a) * 296, y: 200 + Math.sin(a) * 176 };
});

function Tabla({ soundOn, onNote, seqRef }) {
  const svg = useRef(null);
  const bayan = useRef(null);
  const dayan = useRef(null);
  const [beat, setBeat] = useState(-1);
  const lastHit = useRef({ Ge: 0, Na: 0 });

  const ripple = (cx, cy) => {
    if (reduceMotion() || !svg.current) return;
    for (let k = 0; k < 2; k++) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', 30);
      c.setAttribute('class', 'ink-ring');
      svg.current.appendChild(c);
      gsap.fromTo(c, { scale: 0.6, opacity: 0.55, transformOrigin: `${cx}px ${cy}px` }, { scale: 2.4 + k * 0.6, opacity: 0, duration: 0.6 + k * 0.15, delay: k * 0.06, ease: 'power2.out', onComplete: () => c.remove() });
    }
  };

  const dip = (ref) => {
    if (reduceMotion() || !ref.current) return;
    gsap.fromTo(ref.current, { scale: 0.96 }, { scale: 1, duration: 0.35, ease: 'expo.out', transformOrigin: '50% 50%', transformBox: 'fill-box' });
  };

  const strike = useCallback(
    async (bol, fromSeq = false) => {
      const now = performance.now();
      let shown = bol;
      if (!fromSeq) {
        if (bol === 'Ge') lastHit.current.Ge = now;
        if (bol === 'Na') lastHit.current.Na = now;
        if (Math.abs(lastHit.current.Ge - lastHit.current.Na) < 80 && (bol === 'Ge' || bol === 'Na')) shown = 'Dha';
      }
      const usesDayan = ['Na', 'Tin', 'Ta', 'Dha', 'Dhin'].includes(bol);
      const usesBayan = ['Ge', 'Dha', 'Dhin'].includes(bol);
      if (usesDayan) { dip(dayan); ripple(452, 214); ring(dayan.current, bol === 'Tin' ? 1.9 : 1.5); }
      if (usesBayan) { dip(bayan); ripple(196, 222); ring(bayan.current, 0.5); }
      setBeat((b) => (b + 1) % 16);
      onNote(shown);
      if (soundOn) (await sound()).playBol(bol);
    },
    [soundOn, onNote],
  );

  useEffect(() => { seqRef.strike = strike; seqRef.setBeat = setBeat; }, [strike, seqRef]);

  const zone = (bol) => ({
    onPointerDown: (e) => { e.preventDefault(); strike(bol); },
  });

  return (
    <div className="tabla">
      <svg ref={svg} viewBox="0 0 640 400" className="tabla-svg" aria-hidden="true">
        {RING.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i % 4 === 0 ? 9 : 6}
            className={`bead${i === 0 ? ' bead-sam' : ''}${i === 8 ? ' bead-khali' : ''}${i === beat ? ' is-on' : ''}`}
          />
        ))}
        <g ref={bayan} className="drum">
          <circle cx="210" cy="214" r="132" fill="#9A6A45" />
          <circle cx="210" cy="214" r="116" fill="#EFE3CF" />
          <circle cx="196" cy="222" r="44" fill="#1E1A1C" />
          <circle cx="210" cy="214" r="116" className="zone" {...zone('Ge')} />
        </g>
        <g ref={dayan} className="drum">
          <circle cx="452" cy="214" r="98" fill="#5E3A24" />
          <circle cx="452" cy="214" r="84" fill="#F2E8D6" />
          <circle cx="452" cy="214" r="31" fill="#1E1A1C" />
          <circle cx="452" cy="214" r="84" className="zone" {...zone('Na')} />
          <circle cx="452" cy="214" r="48" className="zone zone-in" {...zone('Tin')} />
        </g>
      </svg>
      <div className="bols" role="group" aria-label="Tabla strokes">
        {['Na', 'Tin', 'Ge', 'Dha'].map((b) => (
          <button key={b} type="button" className="bol" onClick={() => strike(b, true)}>{b}</button>
        ))}
      </div>
    </div>
  );
}

// ---------- Section ----------
export default function Riyaz() {
  const [inst, setInst] = useState('flute');
  const [day, setDay] = useState('Mon');
  const [note, setNoteState] = useState({ text: '', n: 0 });
  const [soundOn, setSoundOn] = useState(true);
  const [seq, setSeq] = useState(false);
  const seqRef = useRef(false);
  const seqTimer = useRef([]);
  const section = useRef(null);

  const stopSeq = useCallback(() => {
    seqTimer.current.forEach(clearTimeout);
    seqTimer.current = [];
    seqRef.current = false;
    setSeq(false);
  }, []);

  const onNote = useCallback((text) => setNoteState((s) => ({ text, n: s.n + 1 })), []);

  // Open on today's weekday (India time).
  useEffect(() => {
    const d = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'Asia/Kolkata' }).format(new Date());
    if (DAYS.includes(d)) setDay(d);
  }, []);

  // "See batches" on a class card opens the matching tab.
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest('[data-riyaz]');
      if (a) setInst(a.dataset.riyaz);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Leaving the section silences everything.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { stopSeq(); audioMod?.stopAll(); }
    });
    io.observe(section.current);
    return () => io.disconnect();
  }, [stopSeq]);

  const switchInst = (v) => { stopSeq(); audioMod?.stopAll(); setNoteState((s) => ({ text: '', n: s.n })); setInst(v); };

  const playPhrase = () => {
    if (seq) { stopSeq(); return; }
    setSeq(true);
    seqRef.current = true;
    if (inst === 'flute') {
      AROHA.forEach((id, k) => {
        seqTimer.current.push(setTimeout(() => seqRef.playIndex?.(SWARAS.findIndex((s) => s.id === id)), k * 560));
      });
      seqTimer.current.push(setTimeout(() => { onNote('Aroha of Raga Madhuvanti'); stopSeq(); }, AROHA.length * 560 + 300));
    } else {
      seqRef.setBeat?.(-1);
      THEKA.forEach((bol, k) => {
        seqTimer.current.push(setTimeout(() => seqRef.strike?.(bol, true), 120 + k * 430));
      });
      seqTimer.current.push(setTimeout(() => { onNote('Teentaal, 16 beats'); stopSeq(); }, 120 + THEKA.length * 430 + 200));
    }
  };

  const rows = batchesFor(inst, day);
  let nextDay = null;
  if (!rows.length) {
    const i = DAYS.indexOf(day);
    for (let k = 1; k < 7; k++) {
      const d = DAYS[(i + k) % 7];
      if (batchesFor(inst, d).length) { nextDay = d; break; }
    }
  }
  const phone = PHONES[inst];

  return (
    <section id="riyaz" className="screen riyaz has-live" ref={section} aria-labelledby="riyaz-h">
      <LiveBackground kind="strings" />
      <div className="rz-head" data-taal>
        <h2 id="riyaz-h" data-reveal>Play a note, find your batch</h2>
        <div className="tabs" role="tablist" aria-label="Instrument" data-reveal>
          {['flute', 'tabla'].map((v) => (
            <button
              key={v}
              role="tab"
              id={`tab-${v}`}
              aria-selected={inst === v}
              aria-controls="rz-panel"
              className="tab"
              onClick={() => switchInst(v)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  const nv = v === 'flute' ? 'tabla' : 'flute';
                  switchInst(nv);
                  document.getElementById(`tab-${nv}`)?.focus();
                }
              }}
              tabIndex={inst === v ? 0 : -1}
            >
              {v === 'flute' ? 'Flute' : 'Tabla'}
            </button>
          ))}
        </div>
      </div>

      <div className="rz-body" id="rz-panel" role="tabpanel" aria-labelledby={`tab-${inst}`}>
        <div className="rz-stage" data-reveal>
          <figure className="rz-photo">
            <img
              key={inst}
              src={inst === 'flute' ? '/img/p/flute-bw.webp' : '/img/p/tabla-blue.webp'}
              alt={inst === 'flute' ? 'A bansuri player in black and white' : 'A tabla player in concert'}
              style={{ objectPosition: inst === 'flute' ? '50% 40%' : '40% 30%' }}
              loading="lazy"
            />
          </figure>
          <div className="rz-play">
            <p className="rz-hint">
              {inst === 'flute'
                ? <><span className="hint-wide">Tap the holes or bars to play the notes of Raga Madhuvanti, or keys 1 to 8.</span><span className="hint-narrow">Tap a swara or a bar to play the notes of Raga Madhuvanti.</span></>
                : 'Strike the drums: the dayan edge is Na, its centre Tin, the bayan Ge, both together Dha.'}
            </p>
            <div className="rz-instrument">
              {inst === 'flute' ? (
                <Bansuri soundOn={soundOn} onNote={onNote} seqRef={seqRef} />
              ) : (
                <Tabla soundOn={soundOn} onNote={onNote} seqRef={seqRef} />
              )}
            </div>
            <div className="rz-foot">
              <p className="readout" aria-live="polite" key={note.n}>{note.text || (inst === 'flute' ? 'Sa' : 'Dha')}</p>
              <div className="rz-ctrl">
                <button type="button" className="btn btn-gold btn-sm" onClick={playPhrase} aria-pressed={seq}>
                  {seq ? 'Stop' : inst === 'flute' ? 'Hear the aroha' : 'Hear Teentaal'}
                </button>
                <button type="button" className="btn btn-ghost-light btn-sm" onClick={() => { setSoundOn((v) => !v); audioMod?.stopAll(); }} aria-pressed={!soundOn}>
                  {soundOn ? 'Sound on' : 'Sound off'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="rz-board" data-reveal>
          <div className="days" role="group" aria-label="Day of the week">
            {DAYS.map((d) => (
              <button key={d} type="button" className={`day${d === day ? ' is-on' : ''}${batchesFor(inst, d).length ? '' : ' is-empty'}`} aria-pressed={d === day} onClick={() => setDay(d)}>
                {d}
              </button>
            ))}
          </div>
          <h3 className="board-h">{inst === 'flute' ? 'Flute' : 'Tabla'} on {DAY_NAMES[day]}</h3>
          {rows.length ? (
            <ul className="rows">
              {rows.map((r) => (
                <li key={r.time + r.group}>
                  <span className="row-time">{r.time}</span>
                  <span className="row-group">{r.group}</span>
                  <a
                    className="row-cta"
                    href="#contact"
                    data-prefill={JSON.stringify({ mode: 'class', instrument: inst, batch: `${DAY_NAMES[day]}, ${r.time} (${r.group})` })}
                  >
                    Register
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rows-empty">
              <p>No {inst} batch on {DAY_NAMES[day]}.</p>
              {nextDay && <button type="button" className="btn btn-ghost-light btn-sm" onClick={() => setDay(nextDay)}>See {DAY_NAMES[nextDay]}</button>}
            </div>
          )}
          <figure className="board-photo">
            <img
              key={inst}
              src={inst === 'flute' ? '/img/p/flute-yellow-close.webp' : '/img/p/tabla-jacket.webp'}
              alt={inst === 'flute' ? 'A bansuri player in a yellow kurta, eyes on the phrase' : 'A tabla player at a community concert'}
              style={{ objectPosition: inst === 'flute' ? '60% 30%' : '50% 30%' }}
              loading="lazy"
            />
          </figure>
          <p className="board-phone">
            {inst === 'flute' ? 'Flute' : 'Tabla'} enquiries: <a href={`tel:${phone.tel}`}>{phone.display}</a>
          </p>
        </div>
      </div>
    </section>
  );
}
