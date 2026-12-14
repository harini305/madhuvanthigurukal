// Riyaz · "Resonance strings": a floor of sympathetic strings receding toward a far horizon.
// Pointer = strings part around the finger and shiver with its speed; tap = a pluck;
// every swara or bol played on the instruments sends a wave whose wavelength follows its pitch.
import { getGL, program, buffer, loseContext, impulses } from './gl';

const VS = `
attribute vec2 v;
void main() { gl_Position = vec4(v, 0.0, 1.0); }`;

const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res;      // css px
uniform float dpr;
uniform float t;
uniform vec2 m;        // pointer uv, y up
uniform float mOn;
uniform float mAmp;    // pointer speed 0..1
uniform vec4 w[6];     // waves: x, y (uv), start, pitch factor
void main() {
  vec2 uv = gl_FragCoord.xy / (res * dpr);
  float asp = res.x / res.y;
  float N = 24.0;
  float den = 1.32 - uv.y;                 // perspective: strings crowd toward the top horizon
  float idx = N / den;
  float pxPer = res.y * den * den / N;     // css px between neighbouring strings here
  vec2 q = vec2(uv.x * asp, uv.y);

  float disp = sin(uv.x * 5.0 + t * 0.7 + floor(idx + 0.5) * 1.7) * 0.9 * sin(3.1416 * uv.x);

  vec2 dm = q - vec2(m.x * asp, m.y);
  float gm = exp(-dot(dm, dm) / 0.016);
  disp += mOn * gm * (dm.y / 0.11) * 15.0;                         // part around the finger
  disp += mOn * mAmp * gm * 7.0 * sin(uv.x * 70.0 - t * 26.0);     // shiver with pointer speed

  float glow = mOn * gm * (0.25 + mAmp * 0.6);
  for (int i = 0; i < 6; i++) {
    vec4 W = w[i];
    float age = t - W.z;
    if (age < 0.0 || age > 4.0) continue;
    float d = length(q - vec2(W.x * asp, W.y));
    float front = age * 0.6;
    float env = exp(-pow((d - front) / 0.1, 2.0)) * exp(-age * 0.85);
    disp += env * 13.0 * sin(d * W.w * 60.0 - age * 22.0);
    glow += env;
  }

  float f = idx + disp / pxPer;
  float dist = abs(fract(f + 0.5) - 0.5) * pxPer * dpr;           // device px to the nearest string
  float lw = (0.45 + 0.7 * (1.0 - uv.y)) * dpr;
  float line = smoothstep(lw + 1.0, max(lw - 0.3, 0.0), dist);
  float a = line * smoothstep(2.5, 8.0, pxPer) * (0.09 + 0.11 * (1.0 - uv.y));
  float e = clamp(abs(disp) / 11.0 + glow, 0.0, 1.0);
  a *= 1.0 + e * 3.0;
  vec3 col = mix(vec3(0.953, 0.824, 0.667), vec3(1.0, 0.72, 0.3), e);
  gl_FragColor = vec4(col * a, a);
}`;

export function create(canvas, { mobile }) {
  const gl = getGL(canvas);
  if (!gl) throw new Error('no webgl');
  const { p, u } = program(gl, VS, FS);
  const quad = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const lv = gl.getAttribLocation(p, 'v');
  const waves = impulses(6);
  let W = 1, H = 1, D = 1, now = 0;
  gl.useProgram(p);
  gl.clearColor(0, 0, 0, 0);

  return {
    maxDpr: mobile ? 1.25 : 1.5,
    resize(w, h, dpr) {
      W = w; H = h; D = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    frame(t, inp) {
      now = t;
      gl.uniform2f(u.res, W, H);
      gl.uniform1f(u.dpr, D);
      gl.uniform1f(u.t, t);
      gl.uniform2f(u.m, inp.x, 1 - inp.y);
      gl.uniform1f(u.mOn, inp.on);
      gl.uniform1f(u.mAmp, inp.speed);
      gl.uniform4fv(u.w, waves.data);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(lv);
      gl.vertexAttribPointer(lv, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    tap(x, y) {
      waves.push(x, 1 - y, now, 1.2);
    },
    note(x, y, k) {
      waves.push(x, 1 - y, now, k);
    },
    destroy() {
      gl.deleteBuffer(quad);
      gl.deleteProgram(p);
      loseContext(gl);
    },
  };
}
