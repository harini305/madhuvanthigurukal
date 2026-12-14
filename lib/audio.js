// Tiny Web Audio synth for the Riyaz panel. Loaded with import() on the first tap only.
// Nothing here runs until a visitor acts; every node is disconnected when its note ends.

let ctx = null;
let out = null;
let noiseBuf = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    out = ctx.createGain();
    out.gain.value = 0.7;
    out.connect(comp).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function cleanup(nodes, at) {
  const ms = Math.max(0, (at - ctx.currentTime) * 1000) + 60;
  setTimeout(() => nodes.forEach((n) => { try { n.disconnect(); } catch {} }), ms);
}

// Bansuri-like tone: sine + soft octave, gentle vibrato, filtered breath noise.
export function playFlute(freq, dur = 0.95) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const end = t + dur;

  const tone = c.createGain();
  tone.gain.setValueAtTime(0.0001, t);
  tone.gain.exponentialRampToValueAtTime(0.32, t + 0.07);
  tone.gain.exponentialRampToValueAtTime(0.24, t + 0.35);
  tone.gain.exponentialRampToValueAtTime(0.0001, end);

  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2600;

  const o1 = c.createOscillator();
  o1.type = 'sine';
  o1.frequency.value = freq;
  const o2 = c.createOscillator();
  o2.type = 'triangle';
  o2.frequency.value = freq * 2;
  const o2g = c.createGain();
  o2g.gain.value = 0.07;

  // Vibrato starts after the attack, like a held note.
  const lfo = c.createOscillator();
  lfo.frequency.value = 5.2;
  const lfoG = c.createGain();
  lfoG.gain.setValueAtTime(0, t);
  lfoG.gain.linearRampToValueAtTime(freq * 0.006, t + 0.35);
  lfo.connect(lfoG);
  lfoG.connect(o1.frequency);

  o1.connect(tone);
  o2.connect(o2g).connect(tone);
  tone.connect(lp).connect(out);

  const n = c.createBufferSource();
  n.buffer = noiseBuf;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq * 2.2;
  bp.Q.value = 1.1;
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.0001, t);
  ng.gain.exponentialRampToValueAtTime(0.06, t + 0.04);
  ng.gain.exponentialRampToValueAtTime(0.012, t + 0.3);
  ng.gain.exponentialRampToValueAtTime(0.0001, end);
  n.connect(bp).connect(ng).connect(out);

  [o1, o2, lfo, n].forEach((s) => { s.start(t); s.stop(end + 0.05); });
  cleanup([o1, o2, o2g, lfo, lfoG, tone, lp, n, bp, ng], end);
}

function drum({ f0, f1 = f0, glide = 0, decay, gain, partials = [], click = 0 }) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const nodes = [];
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  g.connect(out);
  nodes.push(g);
  [[1, 1], ...partials].forEach(([mult, amp]) => {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0 * mult, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(f1 * mult, t + glide);
    const og = c.createGain();
    og.gain.value = amp;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + decay + 0.05);
    nodes.push(o, og);
  });
  if (click) {
    const n = c.createBufferSource();
    n.buffer = noiseBuf;
    const hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2200;
    const ng = c.createGain();
    ng.gain.setValueAtTime(click, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    n.connect(hp).connect(ng).connect(out);
    n.start(t);
    n.stop(t + 0.05);
    nodes.push(n, hp, ng);
  }
  cleanup(nodes, t + decay);
}

const dayanNa = () => drum({ f0: 554, decay: 0.42, gain: 0.34, partials: [[2.01, 0.42], [3.02, 0.2], [4.1, 0.08]], click: 0.18 });
const dayanTin = () => drum({ f0: 554, decay: 0.2, gain: 0.3, partials: [[1.51, 0.3], [2.4, 0.12]], click: 0.08 });
const dayanTa = () => drum({ f0: 610, decay: 0.3, gain: 0.32, partials: [[2.02, 0.35], [3.1, 0.15]], click: 0.22 });
const bayanGe = () => drum({ f0: 128, f1: 82, glide: 0.38, decay: 0.62, gain: 0.62, partials: [[1.98, 0.15]] });

export function playBol(bol) {
  switch (bol) {
    case 'Na': dayanNa(); break;
    case 'Tin': dayanTin(); break;
    case 'Ta': dayanTa(); break;
    case 'Ge': bayanGe(); break;
    case 'Dha': dayanNa(); bayanGe(); break;
    case 'Dhin': dayanTin(); bayanGe(); break;
    default: break;
  }
}

export function stopAll() {
  if (ctx && ctx.state === 'running') ctx.suspend();
}
