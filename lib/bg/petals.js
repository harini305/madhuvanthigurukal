// Voices · "Marigold shower": petals from the Annual Day garlands tumbling in 3D depth.
// Pointer = a breeze (petals drift aside and ride its motion), the view leans with depth;
// tap = a handful of petals thrown up from that spot.
const COLS = [
  ['#DB9423', '#a8681a'],
  ['#ED7A00', '#b45c06'],
  ['#F2B347', '#c08a2e'],
  ['#E58A1F', '#a96318'],
];

function petal(W, H, z, y) {
  const near = 1 - z;
  return {
    x: Math.random() * W,
    y: y ?? Math.random() * H,
    z,
    vx: 0,
    vy: 10 + 26 * near,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 1.6,
    flip: Math.random() * Math.PI * 2,
    vf: 1.2 + Math.random() * 2.2,
    size: (8 + Math.random() * 6) * (0.6 + 1.0 * near),
    col: COLS[(Math.random() * COLS.length) | 0],
    phase: Math.random() * 6.28,
    alpha: 0.28 + 0.5 * near,
    temp: false,
  };
}

export function create(canvas, { mobile }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  const COUNT = mobile ? 34 : 72;
  const MAX = COUNT + 70;
  let W = 1, H = 1, D = 1, last = 0;
  let list = [];
  const sortByDepth = () => list.sort((a, b) => b.z - a.z); // far first

  const seed = () => {
    list = Array.from({ length: COUNT }, () => petal(W, H, Math.pow(Math.random(), 0.8)));
    sortByDepth();
  };

  const draw = (pt, ox, oy) => {
    const s = pt.size;
    const c = Math.cos(pt.flip);
    ctx.save();
    ctx.translate(pt.x + ox * (1 - pt.z), pt.y + oy * (1 - pt.z));
    ctx.rotate(pt.rot);
    ctx.scale(1, Math.max(0.14, Math.abs(c)));      // 3D tumble: the petal turns edge-on
    ctx.globalAlpha = pt.alpha;
    ctx.fillStyle = c > 0 ? pt.col[0] : pt.col[1];  // the back of the petal is darker
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.95, -s * 0.15, 0, s);
    ctx.quadraticCurveTo(-s * 0.95, -s * 0.15, 0, -s);
    ctx.fill();
    ctx.restore();
  };

  return {
    maxDpr: 1.5,
    resize(w, h, dpr) {
      const first = W === 1;
      W = w; H = h; D = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (first) seed();
    },
    frame(t, inp) {
      const dt = Math.min(0.05, last ? t - last : 0.016);
      last = t;
      const mx = inp.x * W, my = inp.y * H;
      const R = mobile ? 120 : 170;
      ctx.clearRect(0, 0, W, H);
      for (let i = list.length - 1; i >= 0; i--) {
        const pt = list[i];
        const near = 1 - pt.z;
        pt.vy += ((10 + 26 * near) - pt.vy) * dt * 0.8;              // back to terminal fall speed
        pt.vx += Math.sin(t * 0.7 + pt.phase) * 12 * dt;               // sway
        if (inp.on) {
          const dx = pt.x - mx, dy = pt.y - my;
          const d = Math.hypot(dx, dy);
          if (d < R && d > 0.01) {
            const k = (1 - d / R) ** 2 * (0.5 + near);
            pt.vx += (dx / d) * 520 * k * dt + inp.vx * 0.9 * k * dt;
            pt.vy += (dy / d) * 380 * k * dt + inp.vy * 0.9 * k * dt;
            pt.vf += k * 8 * dt;
          }
        }
        pt.vx *= 1 - 1.2 * dt;
        pt.vf += (2 - pt.vf) * dt * 0.5;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.rot += pt.vr * dt;
        pt.flip += pt.vf * dt;
        if (pt.y > H + 24) {
          if (pt.temp) { list.splice(i, 1); continue; }
          Object.assign(pt, petal(W, H, pt.z, -20));
        }
        if (pt.y < -260) pt.vy = Math.max(pt.vy, 30);
        if (pt.x < -30) pt.x = W + 20;
        else if (pt.x > W + 30) pt.x = -20;
      }
      const ox = inp.lx * 26, oy = inp.ly * 18;
      for (const pt of list) draw(pt, ox, oy);
    },
    tap(x, y) {
      const px = x * W, py = y * H;
      const n = Math.min(14, MAX - list.length);
      for (let k = 0; k < n; k++) {
        const pt = petal(W, H, Math.random() * 0.7, py);
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
        const sp = 120 + Math.random() * 180;
        Object.assign(pt, { x: px, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vf: 6 + Math.random() * 6, temp: true });
        list.push(pt);
      }
      sortByDepth();
    },
    destroy() {
      list = [];
    },
  };
}
