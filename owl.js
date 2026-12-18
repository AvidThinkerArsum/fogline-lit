/* The Keeper, asleep, brought to life.
   goodnight.webp is one still picture. This lays a small WebGL canvas exactly over the owl and redraws that
   part of the same picture, bent a little: the chest and blanket rise and fall, feathers lift where you
   stroke them, the whole coat ruffles on a click, an ear flicks, one eye opens. No video, and if WebGL isn't
   there the still picture simply shows through. All positions are in picture coordinates (1536 x 1024).
   art/goodnight-mask.webp: red = feathers that may lift, green = everything that breathes.
   art/goodnight-eye.webp: the same face with the eye open. */
window.KeeperOwl = (boxEl, img, { reduced = false } = {}) => {
  const IW = 1536, IH = 1024, R = [430, 80, 520, 740], GW = 52, GH = 74; // R: the part redrawn; G: the grid that remembers strokes
  const EYE = [605.3, 220.2, 154.4, 115.8];
  const canvas = document.createElement('canvas');
  canvas.className = 'stage-img gn-owl'; canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = `left:${R[0] / IW * 100}%;top:${R[1] / IH * 100}%;width:${R[2] / IW * 100}%;height:${R[3] / IH * 100}%;visibility:hidden`;
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false });
  if (!gl) return null;

  const VS = 'attribute vec2 a; varying vec2 v; void main(){ v = vec2(a.x, 1. - a.y); gl_Position = vec4(a * 2. - 1., 0., 1.); }';
  const FS = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  varying vec2 v;
  uniform sampler2D pic, mask, touch, eyeT;
  uniform vec4 R, E;
  uniform float breath, puff, tilt, shiverT, shiverA, eye;
  uniform vec2 ears, gaze, head;
  mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 4.1414))) * 43758.5453); }
  vec3 look(vec2 p){ return texture2D(pic, p / vec2(${IW}., ${IH}.)).rgb; }
  // an ear turns about its root
  vec2 ear(vec2 p, vec2 root, vec2 mid, float a){
    float w = 1. - smoothstep(.55, 1.25, length((p - mid) / vec2(52., 56.)));
    vec2 q = p - root; return w * (q - rot(-a) * q);
  }
  // how far feather "id" at c is lifted: by a hand (the grid), or by the ruffle travelling down the body
  vec3 lift(vec2 c, vec2 id){
    vec4 t = texture2D(touch, (c - R.xy) / R.zw);
    float late = (c.y - 110.) / 460. * .42 + hash(id) * .16, s = shiverT - late;
    float r = s > 0. ? shiverA * smoothstep(0., .16, s) * (1. - smoothstep(.75, 1.7, s)) : 0.;
    float shake = r * sin(s * 34. + hash(id + 7.) * 2.5);
    return vec3(max(t.r * (1. + .35 * hash(id + 5.)), r * (.75 + .25 * hash(id + 3.))), (t.gb - .502) * 3. * t.r + vec2(shake * .55, 0.));
  }
  void main(){
    vec2 p = R.xy + v * R.zw;
    vec2 m = min(v, 1. - v) * R.zw; float rim = smoothstep(0., 26., min(m.x, m.y));
    float body = texture2D(mask, v).g * rim;

    // breathing and puffing up: the chest swells, the head rides on it
    vec2 bc = p - vec2(705., 540.);
    float bw = 1. - smoothstep(.55, 1.3, length(bc / vec2(230., 205.)));
    vec2 d = body * bw * (bc * (breath * .02 + puff * .05) + vec2(0., -breath * 2.2));
    vec2 hc = p - vec2(735., 390.);
    float hw = rim * (1. - smoothstep(.92, 1.3, length((p - vec2(724., 245.)) / vec2(178., 158.))));
    d += hw * (hc - rot(-tilt) * hc + head + vec2(0., -breath * 3.4 - puff * 3.) + (p - vec2(724., 260.)) * puff * .035);
    d += rim * (ear(p, vec2(622., 200.), vec2(596., 155.), ears.x) + ear(p, vec2(830., 192.), vec2(850., 148.), ears.y));
    vec2 q = p - d;

    // feathers: overlapping scallops, each moving as one piece. On the head they point away from the face, elsewhere down
    float on = texture2D(mask, (q - R.xy) / R.zw).r;
    float light = 0.;
    if (on > .01) {
      vec2 fc = q - vec2(765., 300.); bool crown = q.y < 268. + abs(q.x - 740.) * .35;
      vec2 dir; float along, across;
      if (crown) { dir = normalize(fc); along = length(fc) / 25.; across = atan(fc.x, -fc.y) * 8.2; }
      else { dir = normalize(vec2((q.x - 740.) * .0016, 1.)); along = q.y / 31.; across = (q.x - (q.y - 400.) * (q.x - 740.) * .0016) / 23.; }
      // real feathers don't sit in rows: bend the rows, and give each feather its own length
      along += .42 * sin(across * 1.3 + along * .7) + .28 * sin(across * 2.9 - along * 1.9);
      across += .22 * sin(along * 2.3);
      float row = floor(along), f = fract(along);
      // is this point still under the tip of the feather in the row above?
      float xa = across + mod(row - 1., 2.) * .5, xb = across + mod(row, 2.) * .5;
      float ea = fract(xa) - .5, ha = hash(vec2(floor(xa), row - 1.) + 11.);
      // a soft point, frayed where the barbs part
      float tip = (.5 + .3 * ha) * (1. - pow(abs(ea) * 2., 1.7)) + .035 * sin(ea * 46. + ha * 40.) * (1. - abs(ea) * 2.);
      bool over = f < tip;
      vec2 id = over ? vec2(floor(xa), row - 1.) : vec2(floor(xb), row);
      float t = over ? (f + 1.) / 1.62 : f / 1.62;               // 0 at the root, 1 at the tip
      vec2 side = vec2(-dir.y, dir.x);
      float ex = over ? ea : fract(xb) - .5;
      vec3 l = lift(q - dir * (t - .5) * 34. , id);
      vec3 u = over ? l : lift(q - dir * (f + .3) * 25., vec2(floor(xa), row - 1.));
      float k = l.x * on * t;
      q += dir * k * 5.5 - l.yz * on * t * 6. + side * ex * k * 5.;
      // the lifted tip catches the lamp, and throws a little shade on the feather beneath
      float edge = over ? smoothstep(0., .07, tip - f) : 1.;
      light += k * smoothstep(.5, .95, t) * .13 * (.75 + dir.x * .5) * edge;
      if (!over) light -= u.x * on * .27 * (1. - smoothstep(0., .5, f - tip)) * smoothstep(0., .05, f - tip + .02);
      light += k * .07 * sin((ex * 1.6 + t * .5 * sign(ex)) * 60.) * smoothstep(.2, .7, t);   // barbs
      light -= k * .16 * (1. - smoothstep(0., .05, abs(ex))) * smoothstep(.15, .5, t);         // the quill
    }
    vec3 c = look(q);

    // one eye: the lid slides up from the lashes, and the open eye is underneath
    if (eye > .001) {
      float x = q.x, u = (x - 682.) / 46.;
      float shut = 307.5 - 17. * u * u + 3. * u, open = 273.5 + 2.5 * u * u, lid = mix(shut, open, eye);
      float near = 1. - smoothstep(.8, 1.15, length((q - vec2(682., 284.)) / vec2(62., 52.)));
      vec3 skin = look(q + vec2(0., (shut - lid) * smoothstep(232., lid, q.y) * near));
      vec2 ic = q - vec2(685., 290.), g = q - gaze * (1. - smoothstep(13., 30., length(ic)));
      vec3 under = texture2D(eyeT, (g - E.xy) / E.zw).rgb;
      under *= 1. - .5 * (1. - smoothstep(0., 9., q.y - lid));
      float a = 1. - smoothstep(.72, 1., length((q - vec2(682., 292.)) / vec2(60., 34.)));
      c = q.y < lid + 1.5 ? mix(c, skin, near) : c;
      c = mix(c, under, a * smoothstep(-.6, 1.6, q.y - lid - 1.) * smoothstep(0., .06, eye));
    }
    c *= 1. + light;
    gl_FragColor = vec4(c * rim, rim);
  }`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try {
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn('The Keeper stays still:', e.message); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = {}; const u = (n) => U[n] || (U[n] = gl.getUniformLocation(prog, n));
  const tex = (unit) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    return t;
  };
  ['pic', 'mask', 'touch', 'eyeT'].forEach((n, i) => { tex(i); gl.uniform1i(u(n), i); });
  gl.uniform4f(u('R'), ...R); gl.uniform4f(u('E'), ...EYE);
  const put = (unit, src) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };

  /* ---------- what it's doing ---------- */
  const lift = new Float32Array(GW * GH), lx = new Float32Array(GW * GH), ly = new Float32Array(GW * GH), bytes = new Uint8Array(GW * GH * 4);
  const flick = [-9, -9]; // when each ear was last touched
  let ready = false, live = false, raf = 0, last = 0, clock = 0, ruffleAt = -9, eyeAt = -99, eye = 0, gaze = [0, 0], want = [0, 0], hand = null, lost = false, onBreath = null, breathed = -1;
  const PEEK = 3.4, BREATH = 4.6;
  const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  const step = (dt) => {
    clock += dt;
    const fade = Math.exp(-dt * 1.25);
    for (let i = 0; i < lift.length; i++) {
      lift[i] *= fade;
      bytes[i * 4] = lift[i] * 255; bytes[i * 4 + 1] = 128 + lx[i] * 127; bytes[i * 4 + 2] = 128 + ly[i] * 127; bytes[i * 4 + 3] = 255;
    }
    gaze = gaze.map((g, i) => g + (want[i] - g) * Math.min(1, dt * 7));
  };
  const draw = () => {
    const w = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1)), h = Math.round(canvas.clientHeight * Math.min(2, devicePixelRatio || 1));
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GW, GH, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    // in for two parts, out for three, then a rest, the way sleep sounds
    const b = (clock / BREATH) % 1, breath = reduced ? 0 : b < .38 ? ease(b / .38) : 1 - ease((b - .38) / .5);
    const s = clock - ruffleAt, puff = s < 0 || s > 3.2 ? 0 : s < 1 ? ease(s / .22) : 1 - ease((s - 1) / 1.5);
    const shake = s > 0 && s < 1.3 ? Math.sin(s * 30) * .028 * Math.sin(Math.PI * s / 1.3) : 0;
    const ear = flick.map((t, i) => { const a = clock - t; return a > 0 && a < 1 ? (i ? 1 : -1) * .34 * Math.sin(a * 24) * Math.exp(-a * 5.5) : 0; });
    const e = clock - eyeAt;
    eye = e < 0 || e > PEEK ? 0 : reduced ? 1 : e < .55 ? ease(e / .55) : e < PEEK - 1.1 ? (e > 1.35 && e < 1.55 ? 1 - Math.sin((e - 1.35) / .2 * Math.PI) : 1) : 1 - ease((e - PEEK + 1.1) / 1.1);
    gl.uniform1f(u('breath'), breath); gl.uniform1f(u('puff'), puff); gl.uniform1f(u('tilt'), shake + eye * (reduced ? 0 : -.012));
    gl.uniform1f(u('shiverT'), s); gl.uniform1f(u('shiverA'), s >= 0 && s < 3 ? 1 : 0); gl.uniform1f(u('eye'), eye);
    gl.uniform2f(u('ears'), ear[0] + shake * 2.4, ear[1] + shake * 2.4); gl.uniform2f(u('gaze'), gaze[0], gaze[1]); gl.uniform2f(u('head'), 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (canvas.style.visibility) canvas.style.visibility = '';
    const n = Math.floor(clock / BREATH - .38); // each time a breath starts going out
    if (n !== breathed) { breathed = n; if (n >= 0) onBreath?.(); }
  };
  const frame = (now) => {
    raf = 0; if (!live || !ready || lost) return;
    step(Math.min(.05, (now - last) / 1000 || 0)); last = now; draw();
    raf = requestAnimationFrame(frame);
  };
  const go = () => { if (live && ready && !lost && !raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  /* ---------- pictures: only fetched once the owl is near ---------- */
  let asked = false;
  const load = async () => {
    if (asked) return; asked = true;
    const get = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    try {
      const [mask, open] = await Promise.all([get('art/goodnight-mask.webp'), get('art/goodnight-eye.webp'), img.decode()]);
      put(0, img); put(1, mask); put(3, open); ready = true; go();
    } catch (e) { console.warn('The Keeper stays still:', e.message || e); }
  };
  // a bigger window may swap in the larger picture
  img.addEventListener('load', () => { if (ready && !lost) put(0, img); });
  canvas.addEventListener('webglcontextlost', () => { lost = true; canvas.style.visibility = 'hidden'; });
  img.after(canvas);

  return {
    canvas,
    set onBreath(fn) { onBreath = fn; },
    near: load,
    show(on) { live = on; if (on) { load(); go(); } },
    // a hand moving over the feathers, in picture coordinates
    stroke(x, y) {
      if (!hand) { hand = [x, y]; }
      const vx = x - hand[0], vy = y - hand[1], len = Math.hypot(vx, vy), n = Math.max(1, Math.ceil(len / 14)), r = 72;
      const ux = len ? vx / len : 0, uy = len ? vy / len : 0, power = Math.min(1, .8 + len / 30);
      for (let s = 1; s <= n; s++) {
        const cx = (hand[0] + vx * s / n - R[0]) / 10 - .5, cy = (hand[1] + vy * s / n - R[1]) / 10 - .5, k = r / 10;
        for (let j = Math.max(0, Math.floor(cy - k)); j <= Math.min(GH - 1, cy + k); j++) for (let i = Math.max(0, Math.floor(cx - k)); i <= Math.min(GW - 1, cx + k); i++) {
          const f = Math.min(1, (1 - Math.hypot(i - cx, j - cy) / k) * 2); if (f <= 0) continue;
          const at = j * GW + i, a = f * f * (3 - 2 * f) * power;
          if (a > lift[at]) { lift[at] = a; } lx[at] += (ux - lx[at]) * a; ly[at] += (uy - ly[at]) * a;
        }
      }
      hand = [x, y];
    },
    letGo() { hand = null; },
    ruffle() { if (!reduced) ruffleAt = clock; },
    ear(i) { if (!reduced) flick[i] = clock; },
    lookAt(x, y) { const dx = x - 686, dy = y - 290, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 260); want = [dx / l * 8 * k, dy / l * 5 * k]; },
    peek() {
      eyeAt = clock; ruffleAt = Math.min(ruffleAt, clock - 1.05); // whatever it was doing, it stops to look
      // reduced motion: no animation, just open and then shut
      if (reduced) { if (!ready) return; clock += .01; draw(); setTimeout(() => { eyeAt = -99; draw(); }, PEEK * 1000); }
    },
    get peeking() { return clock - eyeAt < PEEK; },
  };
};
