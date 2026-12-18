/* The Keeper, everywhere else.
   The small owls stay where they're perched; each breathes, blinks, and does the one thing its scene asks for.
   Like the sleeping one (owl.js) they're the still picture itself, redrawn a little bent, so nothing here is video.
   art/keeper-*.webp: left half, the background behind that owl; right half, its outline (red; green a little wider), so it can lean or
   hop without dragging the wall along. One WebGL canvas does the drawing for all of them and copies the result
   out, since browsers only allow a handful. Positions are picture coordinates (1536 x 1024). */
window.KeeperPerch = (() => {
  const IW = 1536, IH = 1024, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  /* r: the part redrawn · head: middle and size of the face · neck, feet: what it turns and leans on
     eyes: middle and size of each · lamp: the lantern's ring, then its middle and size */
  const OWLS = {
    lighthouse: { r: [940, 200, 150, 200], head: [1024, 250, 1, 1], neck: [1019, 286], feet: [1020, 382], eyes: null, lamp: null, coat: true },
    street: { r: [676, 140, 180, 190], cut: 'street', head: [770, 202, 36, 33], neck: [770, 224], feet: [768, 320], eyes: [[758, 204.5, 6.8, 6.8], [787.5, 203, 6.4, 6.6]], lamp: [[756, 247], [754, 281, 20, 30]] },
    cabinet: { r: [670, 2, 240, 226], cut: 'cabinet', head: [801, 73, 47, 41], neck: [797, 104], feet: [797, 217], eyes: [[787, 74, 9, 9], [824, 74, 8, 8.6]], lamp: [[778, 131], [776, 170, 25, 36]] },
    bench: { r: [1090, 310, 270, 310], cut: 'bench', head: [1230, 410, 58, 49], neck: [1228, 450], feet: [1232, 604], eyes: [[1216, 412, 11, 11], [1264, 412, 10, 11]], lamp: [[1210, 489], [1209, 536, 30, 46]] },
    curtain: { r: [1175, 480, 300, 450], head: [1312, 588, 84, 68], neck: [1310, 650], feet: [1310, 900], eyes: [[1258, 577, 9, 14], [1313.5, 591, 16.5, 16.5]], lamp: [[1263, 685], [1264, 762, 46, 76]] },
    ticket: { r: [930, 130, 230, 220], cut: 'ticket', head: [1053, 215, 58, 47], neck: [1050, 262], feet: [1048, 410], eyes: [[1040, 221.5, 11, 11], [1086.5, 218.5, 9.5, 10.5]], lamp: null },
    logbook: { r: [1200, 300, 290, 390], cut: 'logbook', head: [1374, 402, 67, 58], neck: [1365, 462], feet: [1372, 660], eyes: [[1371.5, 404.5, 13.5, 13.5], [1425.5, 401, 8.5, 12.5]], lamp: [[1363, 500], [1363, 572, 40, 62]] },
    opening: { r: [890, 672, 150, 175], cut: 'opening', head: [981, 723, 29, 25], neck: [981, 746], feet: [979, 832], eyes: [[970, 723, 5.6, 5.6], [994.6, 722.5, 5.4, 5.6]], lamp: [[968, 761], [968, 788, 16, 26]] },
  };

  const VS = 'attribute vec2 a; varying vec2 v; void main(){ v = vec2(a.x, 1. - a.y); gl_Position = vec4(a * 2. - 1., 0., 1.); }';
  const FS = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  varying vec2 v;
  uniform sampler2D pic, cut;
  uniform vec4 R, H, E0, E1, L;
  uniform vec2 neck, feet, ring, face, headMove, gaze, squash;
  uniform float isCut, hasEyes, hasLamp, coat, breath, roll, lean, up, swing, lift, blink, ruffT;
  mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 4.1414))) * 43758.5453); }
  vec2 uv(vec2 p){ return clamp((p - R.xy) / R.zw, .002, .998); }
  vec3 look(vec2 p){ return texture2D(pic, uv(p)).rgb; }
  vec3 behind(vec2 p){ vec2 u = uv(p); return texture2D(cut, vec2(u.x * .5, u.y)).rgb; }
  float owl(vec2 p){ vec2 u = uv(p); return isCut > .5 ? texture2D(cut, vec2(.5 + u.x * .5, u.y)).r : 1.; }
  // a glance slides the pupil inside its iris; a blink brings a lid down over it
  vec3 eyed(vec3 c, vec2 q, vec4 E){
    vec2 e = (q - E.xy) / E.zw; float l = length(e);
    if (l > 1.3) return c;
    c = look(q - gaze * E.zw * (1. - smoothstep(.45, .95, l)));
    if (blink < .01) return c;
    // the lid is the pale feathers from under the eye, coming down to a dark lash that curves the way a sleeping eye does
    float edge = 1. - smoothstep(1.08, 1.28, l), arc = .66 * sqrt(max(0., 1. - e.x * e.x * .7)), y = mix(-1.3, arc, blink);
    float turned = step(1.5, E.w / E.z); // an eye seen from the side has the beak under it: use the cheek
    vec3 lid = look(E.xy + vec2(mix(e.x * .8, e.x * .3 - 1.1, turned), 1.42 + (arc - e.y) * .2) * E.zw);
    vec3 near = look(E.xy + vec2(1.7, .4) * E.zw) + look(E.xy + vec2(-1.7, .4) * E.zw) + look(E.xy + vec2(.9, 1.7) * E.zw) + look(E.xy + vec2(-.9, 1.7) * E.zw);
    lid = dot(lid, vec3(.333)) * mix(vec3(1.), near / max(.01, dot(near, vec3(.333))), 1.15); // in the light of the room
    float above = 1. - smoothstep(y - .12, y + .04, e.y);
    float shade = .8 + .2 * (1. - smoothstep(.2, 1.1, length(e - vec2(-.15, -.25))));
    c = mix(c, lid * (e.y < y ? shade : .95), edge * max(above, smoothstep(.75, 1., blink)));
    return c * (1. - vec3(.66, .73, .78) * (1. - smoothstep(.95, 1.12, abs(e.x))) * (1. - smoothstep(.05, .2, abs(e.y - y))) * smoothstep(.4, .8, blink));
  }
  void main(){
    vec2 p = R.xy + v * R.zw;
    vec2 m = min(v, 1. - v) * R.zw; float rim = smoothstep(0., 7., min(m.x, m.y));
    // the whole bird: hopping, landing, leaning, all from the feet
    vec2 q = rot(-lean) * ((p - feet + vec2(0., up)) / squash) + feet;
    // the lantern hangs from its ring, and the wing that holds it can lift
    if (hasLamp > .5) {
      float w = 1. - smoothstep(.85, 1.45, length((q - L.xy) / L.zw)), a = 1. - smoothstep(.7, 1.6, length((q - ring) / (L.zw * vec2(1.1, .75))));
      q += vec2(0., lift) * max(w, a);
      vec2 h = q - ring; q = mix(q, ring + rot(-swing) * h, w * smoothstep(-.1, .25, h.y / L.w));
    }
    // breath in the chest
    vec2 b = q - vec2(feet.x, mix(neck.y, feet.y, .5)); float size = feet.y - neck.y;
    q -= b * vec2(1., .55) * breath * .016 * (1. - smoothstep(.35, .75, length(b) / size));
    // the head: tips on the neck, and the face slides round it the way a ball turns
    vec2 h = (q - H.xy) / H.zw; float hw = 1. - smoothstep(1.12, 1.75, length(h * vec2(1., q.y < H.y ? .82 : 1.)));
    if (coat < .5) {
      q = mix(q, neck + rot(-roll) * (q - neck) - headMove, hw);
      h = (q - H.xy) / H.zw; float ball = max(0., 1. - dot(h, h) * .92);
      q -= face * H.zw * ball;
    }
    vec3 c = look(q);
    // the ruffle: small feathers standing up one after another, down the body
    if (coat > .5 && ruffT > 0.) {
      vec2 g = vec2(q.x / 7.5, q.y / 9.); g.y += .4 * sin(g.x * 1.4); float row = floor(g.y); g.x += mod(row, 2.) * .5;
      vec2 id = vec2(floor(g.x), row), f = fract(g) - vec2(.5, 0.);
      float s = ruffT - (q.y - 275.) / 110. * .3 - hash(id) * .16;
      float k = s > 0. ? smoothstep(0., .12, s) * (1. - smoothstep(.5, 1.3, s)) : 0.;
      vec2 o = (q - vec2(1018., 325.)) / vec2(50., 56.); k *= 1. - smoothstep(.82, 1., length(o));
      vec2 lamp = (q - vec2(1006., 322.)) / vec2(19., 40.); k *= smoothstep(.95, 1.25, length(lamp));
      if (q.x > 1015.) k *= smoothstep(4., 8., abs(q.y - 333. + (q.x - 1020.) * .09)); // the brass rail in front
      if (q.x < 992.) k *= 1. - smoothstep(318., 326., q.y); // and at its left
      c = look(q + vec2(sin(s * 36. + hash(id + 3.) * 3.) * 1.3 + f.x * 1.6, 2.6 * f.y) * k);
      float tip = f.y - (.95 - 1.5 * f.x * f.x);
      c *= 1. + k * (.16 * smoothstep(-.5, -.05, tip) * step(tip, 0.) - .22 * smoothstep(-.02, .1, tip) - .12 * step(f.y, .14));
    }
    if (hasEyes > .5) { c = eyed(c, q, E0); c = length((q - E1.xy) / E1.zw) < 1.3 ? eyed(c, q, E1) : c; }
    if (isCut > .5) {
      // the filled-in background only where the owl has moved off; at rest it's the picture, untouched
      vec2 u = uv(p); float was = texture2D(cut, vec2(.5 + u.x * .5, u.y)).g;
      vec3 bg = mix(look(p), behind(p), was * smoothstep(.3, 1.4, length(q - p)));
      // off the ground, its shadow stays there
      vec2 sh = (p - feet + vec2(0., 2.)) / vec2(R.z * .24, 7.); bg *= 1. - .5 * (1. - smoothstep(.3, 1., length(sh))) * smoothstep(0., 4., up);
      c = mix(bg, c, owl(q));
    }
    gl_FragColor = vec4(c * rim, rim);
  }`;

  /* ---------- the one drawing canvas ---------- */
  let gl = null, glc = null, U = null, dead = false;
  const boot = () => {
    if (gl || dead) return !dead;
    glc = document.createElement('canvas'); gl = glc.getContext('webgl', { alpha: true, antialias: false });
    const fail = (why) => { dead = true; console.warn('The Keeper stays still:', why); return false; };
    if (!gl) return fail('no WebGL');
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return fail(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return fail(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const seen = {}; U = (n) => seen[n] || (seen[n] = gl.getUniformLocation(prog, n));
    gl.uniform1i(U('pic'), 0); gl.uniform1i(U('cut'), 1);
    glc.addEventListener('webglcontextlost', () => { dead = true; all.forEach((o) => { o.canvas.style.visibility = 'hidden'; }); });
    return true;
  };
  const texture = (src) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    return t;
  };
  const picture = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });

  const all = [];
  const still = { look() {}, nod() {}, wobble() {}, hop() {}, lean() {}, lift() {}, ruffle() {}, blink() {} };

  return (name, img, { light } = {}) => {
    const O = OWLS[name];
    if (reduced || !O || !img) return still;
    const [X, Y, W, H] = O.r;
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.className = `${img.classList[0]} perch`; canvas.dataset.owl = name; canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = `position:absolute;pointer-events:none;left:${X / IW * 100}%;top:${Y / IH * 100}%;width:${W / IW * 100}%;height:${H / IH * 100}%;visibility:hidden`;
    img.after(canvas);

    /* every pose is a spring: pulled toward where it should be, a little loose */
    const spring = (k, c) => ({ x: 0, v: 0, to: 0, k, c });
    const S = { yaw: spring(70, 13), pitch: spring(70, 13), lean: spring(75, 14), swing: spring(80, 2.6), lift: spring(55, 9), up: { x: 0, v: 0 }, squash: spring(260, 15) };
    let live = false, ready = false, raf = 0, last = 0, t = Math.random() * 4, blinkAt = 1.5 + Math.random() * 3, ruffAt = -9, nodAt = -9, backAt = 0, leanBack = 0, liftBack = 0, pic = null, cut = null, loose = 0;
    const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

    const move = (dt) => {
      if (backAt && t > backAt) { backAt = 0; S.yaw.to = S.pitch.to = 0; }
      if (leanBack && t > leanBack) { leanBack = 0; S.lean.to = 0; }
      if (liftBack && t > liftBack) { liftBack = 0; S.lift.to = 0; }
      const v0 = S.lean.v;
      S.lean.c = t < loose ? 3.4 : 14; S.lean.k = t < loose ? 120 : 75; // wobbling, or leaning on purpose
      for (const n of ['yaw', 'pitch', 'lean', 'lift', 'squash', 'swing']) { const s = S[n]; s.v += (-(s.x - s.to) * s.k - s.v * s.c) * dt; s.x += s.v * dt; }
      S.swing.v -= (S.lean.v - v0) * 1.3;
      const u = S.up;
      if (u.x > 0 || u.v > 0) {
        u.v -= H * 11 * dt; u.x += u.v * dt;
        if (u.x <= 0) { const hit = -u.v; u.x = 0; S.squash.v -= hit / H * 1.7; S.swing.v += .9; u.v = hit > H * 1 ? hit * .32 : 0; }
      }
    };
    const draw = () => {
      const k = Math.min(2, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      if (glc.width < w || glc.height < h) { glc.width = Math.max(glc.width, w); glc.height = Math.max(glc.height, h); }
      gl.viewport(0, 0, w, h);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pic); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, cut || pic);
      const f1 = (n, x) => gl.uniform1f(U(n), x), f2 = (n, a) => gl.uniform2f(U(n), a[0], a[1]), f4 = (n, a) => gl.uniform4f(U(n), a[0], a[1], a[2], a[3]);
      const n = t - nodAt, nod = n > 0 && n < 1.15 ? Math.max(0, Math.sin(n / 1.15 * Math.PI * 2 - .0)) * 1 + (n > .575 ? Math.sin((n - .575) / .575 * Math.PI) * .6 : 0) : 0;
      const b = t - blinkAt, blink = b < 0 ? 0 : b < .09 ? ease(b / .09) : b < .13 ? 1 : 1 - ease((b - .13) / .15);
      if (b > .3) blinkAt = t + (Math.random() < .18 ? .12 : 2.4 + Math.random() * 4.2);
      const yaw = S.yaw.x, pitch = S.pitch.x, hx = O.head[2], hy = O.head[3];
      f4('R', O.r); f4('H', O.head); f2('neck', O.neck); f2('feet', O.feet);
      f1('isCut', cut ? 1 : 0); f1('hasEyes', O.eyes ? 1 : 0); f1('hasLamp', O.lamp ? 1 : 0); f1('coat', O.coat ? 1 : 0);
      if (O.eyes) { f4('E0', O.eyes[0]); f4('E1', O.eyes[1]); }
      if (O.lamp) { f2('ring', O.lamp[0]); f4('L', O.lamp[1]); }
      f1('breath', .5 - .5 * Math.cos(t * 1.7)); f1('roll', yaw * .07); f1('lean', S.lean.x); f1('up', S.up.x);
      f2('face', [yaw * .24, pitch * .2 + nod * .24]); f2('headMove', [yaw * hx * .05, pitch * hy * .05 + nod * hy * .15]);
      f2('gaze', [yaw * .26, pitch * .22 + nod * .1]); f2('squash', [1 - S.squash.x * .6, 1 + S.squash.x]);
      f1('swing', S.swing.x); f1('lift', S.lift.x); f1('blink', Math.max(blink, Math.min(.3, Math.max(0, pitch) * .1 + nod * .16)));
      f1('ruffT', t - ruffAt < 2.4 ? t - ruffAt : 0);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      ctx.clearRect(0, 0, w, h); ctx.drawImage(glc, 0, glc.height - h, w, h, 0, 0, w, h);
      if (light) light.style.translate = `0 ${(-S.lift.x / 160 * 100).toFixed(2)}%`;
      if (canvas.style.visibility) canvas.style.visibility = '';
    };
    const frame = (now) => {
      raf = 0; if (!live || !ready || dead) return;
      let dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      for (; dt > 0; dt -= .01) { const d = Math.min(dt, .01); t += d; move(d); }
      draw(); raf = requestAnimationFrame(frame);
    };
    const go = () => { if (live && ready && !raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    // the owl's corner of the scene's own picture, at whichever size the browser chose
    const take = () => {
      // (drawn whole and cropped by the canvas: with srcset, a picture's own size isn't what drawImage crops by)
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      c.getContext('2d').drawImage(img, -X, -Y, IW, IH);
      if (pic) gl.deleteTexture(pic); pic = texture(c);
    };
    let asked = false;
    const load = async () => {
      if (asked) return; asked = true;
      try {
        const [m] = await Promise.all([O.cut ? picture(`art/keeper-${O.cut}.webp`) : null, img.decode()]);
        if (!boot()) return;
        if (m) cut = texture(m);
        take(); ready = true; go();
      } catch (e) { console.warn('The Keeper stays still:', e.message || e); }
    };
    img.addEventListener('load', () => { if (ready && !dead) take(); });
    new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) { load(); go(); } }, { rootMargin: '10%' }).observe(canvas);

    const owl = {
      canvas,
      /* turn toward a point in the picture for a while */
      look(x, y, ms = 1600) {
        const dx = x - O.head[0], dy = y - O.head[1], l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / (O.head[2] * 4));
        S.yaw.to = dx / l * k; S.pitch.to = dy / l * k; backAt = t + ms / 1000;
      },
      nod() { nodAt = t; },
      wobble() { loose = t + 2.6; S.lean.v += (S.lean.x > 0 ? -1 : 1) * 1.35; owl.look(O.head[0] - 60, O.head[1] + 120, 700); },
      hop() { if (S.up.x > 0) return; S.squash.v -= .9; setTimeout(() => { S.up.v = H * 1.32; S.squash.v += 1.6; }, 110); },
      lean(a, ms = 2600) { S.lean.to = a; leanBack = t + ms / 1000; },
      lift(px = 19, ms = 1500) { S.lift.to = px; liftBack = t + ms / 1000; S.swing.v += .7; },
      ruffle() { ruffAt = t; },
      blink() { blinkAt = t; },
    };
    canvas.keeper = owl; // so it can be poked from the console
    all.push(owl);
    return owl;
  };
})();
