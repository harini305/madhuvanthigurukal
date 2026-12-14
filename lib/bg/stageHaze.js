// Hero · "Stage haze": dust motes rising through the concert stage light, in three depth bands.
// Pointer = the camera leans (parallax by depth) and motes swirl aside; tap = a gust ring.
import { getGL, program, buffer, loseContext, impulses } from './gl';

const VS = `
attribute vec4 a;      // x, y (clip), depth 0 near .. 1 far, phase
attribute float s;     // size seed 0..1
uniform float t;
uniform vec2 res;
uniform vec2 m;        // pointer, clip space
uniform float mOn;
uniform vec2 par;      // smoothed lean, -1..1
uniform vec4 g[4];     // gusts: x, y, start, strength
uniform float dpr;
varying float vA;
varying float vS;
void main() {
  float near = 1.0 - a.z;
  vec2 p = a.xy;
  p.y = mod(p.y + 1.1 + t * (0.010 + 0.028 * near), 2.2) - 1.1;
  p.x += sin(t * 0.23 + a.w * 6.2832) * 0.04 * (0.5 + near) + sin(t * 0.11 + a.w * 3.0) * 0.02;
  p *= 0.86 + 0.28 * near;                       // nearer motes spread wider: depth
  p += par * (0.012 + 0.07 * near);              // parallax: near moves more than far
  float asp = res.x / res.y;

  vec2 d = p - m; d.x *= asp;
  float dist = length(d);
  float f = mOn * smoothstep(0.34, 0.0, dist);
  vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);
  vec2 push = (dir * 0.9 + vec2(-dir.y, dir.x) * 0.55) * f * f * 0.17 * (0.4 + near);
  push.x /= asp;
  p += push;

  for (int i = 0; i < 4; i++) {
    vec4 G = g[i];
    float age = t - G.z;
    if (age < 0.0 || age > 3.0) continue;
    vec2 gd = p - G.xy; gd.x *= asp;
    float gdl = length(gd);
    float w = exp(-pow((gdl - age * 0.9) / 0.18, 2.0)) * exp(-age * 1.4);
    vec2 off = (gdl > 0.0001 ? gd / gdl : vec2(0.0)) * w * 0.13 * G.w * (0.5 + near);
    off.x /= asp;
    p += off;
  }

  gl_Position = vec4(p, 0.0, 1.0);
  float bokeh = step(0.93, s);                                    // a few big out-of-focus motes up front
  gl_PointSize = (1.6 + 5.0 * s) * (0.5 + 1.4 * near * near) * (1.0 + bokeh * 2.6 * near) * dpr * (1.0 + f * 0.8);
  float beam = exp(-pow((p.x - (0.18 - p.y * 0.14)) / 0.6, 2.0));                 // stage-light cone
  float edge = smoothstep(1.1, 0.85, abs(p.y));
  float copy = 1.0 - 0.6 * smoothstep(0.15, -0.45, p.x) * smoothstep(0.05, -0.45, p.y); // keep the headline clear
  vA = (0.2 + 0.85 * beam) * (0.35 + 0.65 * near) * edge * copy * (1.0 + f * 1.8) * (1.0 - bokeh * 0.55);
  vS = s;
}`;

const FS = `
precision mediump float;
varying float vA;
varying float vS;
void main() {
  float r = length(gl_PointCoord - 0.5);
  float k = smoothstep(0.5, 0.0, r);
  k *= k;
  vec3 col = mix(vec3(0.953, 0.824, 0.667), vec3(0.93, 0.6, 0.2), vS * 0.6);
  float al = k * vA;
  gl_FragColor = vec4(col * al, al);
}`;

export function create(canvas, { mobile }) {
  const gl = getGL(canvas);
  if (!gl) throw new Error('no webgl');
  const { p, u } = program(gl, VS, FS);
  const N = mobile ? 500 : 1100;
  const a = new Float32Array(N * 4);
  const s = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    a.set([Math.random() * 2.2 - 1.1, Math.random() * 2.2 - 1.1, Math.pow(Math.random(), 0.7), Math.random()], i * 4);
    s[i] = Math.pow(Math.random(), 2.2);
  }
  const ba = buffer(gl, a);
  const bs = buffer(gl, s);
  const la = gl.getAttribLocation(p, 'a');
  const ls = gl.getAttribLocation(p, 's');
  const gusts = impulses(4);
  let W = 1, H = 1, D = 1, now = 0;

  gl.useProgram(p);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  return {
    resize(w, h, dpr) {
      W = w; H = h; D = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    frame(t, inp) {
      now = t;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.t, t);
      gl.uniform2f(u.res, W, H);
      gl.uniform2f(u.m, inp.x * 2 - 1, 1 - inp.y * 2);
      gl.uniform1f(u.mOn, inp.on);
      gl.uniform2f(u.par, inp.lx, -inp.ly);
      gl.uniform4fv(u.g, gusts.data);
      gl.uniform1f(u.dpr, D);
      gl.bindBuffer(gl.ARRAY_BUFFER, ba);
      gl.enableVertexAttribArray(la);
      gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bs);
      gl.enableVertexAttribArray(ls);
      gl.vertexAttribPointer(ls, 1, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, N);
    },
    tap(x, y) {
      gusts.push(x * 2 - 1, 1 - y * 2, now, 1);
    },
    destroy() {
      gl.deleteBuffer(ba);
      gl.deleteBuffer(bs);
      gl.deleteProgram(p);
      loseContext(gl);
    },
  };
}
