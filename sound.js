/* Fogline sound: every sound is synthesised in the browser, so there are no audio files to load.
   Five beds play under the scenes: the sea and wind (everywhere, quieter after the lighthouse),
   rain on Main Street, a music box with a ticking clock at the workbench (and the stage), a slow waltz at the box office,
   and a breeze in the trees with birdsong on opening day. The sleeping owl snores in time with its breathing.
   Off on every load, until the visitor turns it on. Each play is nudged a little in pitch and volume so
   repeats never sound identical, and panned toward where the click happened. */
(() => {
  // Always starts off on a fresh load: browsers block sound until a click anyway, so a
  // remembered "on" would only show a button that says on while nothing plays.
  let ctx = null, master = null, amb = null, rainBed = null, shop = null, on = false;
  try { localStorage.removeItem('fogline-sound'); } catch (e) {}

  const boot = () => {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC({ latencyHint: 'interactive' });
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2;
    master = ctx.createGain(); master.gain.value = .9;
    master.connect(comp).connect(ctx.destination);
    return ctx;
  };

  let noiseBuf = null, brownBuf = null;
  const noise = () => {
    if (noiseBuf) return noiseBuf;
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  };
  const brown = () => {
    if (brownBuf) return brownBuf;
    brownBuf = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
    const d = brownBuf.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    return brownBuf;
  };

  // small helpers: an output with gain + pan, an envelope, an oscillator, a noise source
  const out = (gain, pan) => {
    const g = ctx.createGain(); g.gain.value = 0;
    let node = g;
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); node = p; }
    node.connect(master);
    g.peak = gain;
    return g;
  };
  const env = (g, t, a, hold, rel, peak = g.peak) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a);
    g.gain.setValueAtTime(Math.max(.0002, peak), t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
    return t + a + hold + rel;
  };
  const osc = (type, f, dest, t, stop) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    o.connect(dest); o.start(t); o.stop(stop + .05); return o;
  };
  const nsrc = (dest, t, stop, buf = noise()) => {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
    s.connect(dest); s.start(t, Math.random()); s.stop(stop + .05); return s;
  };
  const filt = (type, f, q, dest) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(dest); return b; };

  const S = {
    clunk(t, r, g) {
      const o = out(.9 * g, S.pan); const end = env(o, t, .004, .02, .18);
      nsrc(filt('lowpass', 900 * r, .7, o), t, end);
      const o2 = out(.8 * g, S.pan); const e2 = env(o2, t, .005, .04, .25);
      const s = osc('sine', 90 * r, o2, t, e2); s.frequency.exponentialRampToValueAtTime(48 * r, t + .25);
    },
    hum(t, r, g) {
      const o = out(.18 * g, S.pan); const end = env(o, t, .5, .5, 1.2);
      const a = osc('sine', 60 * r, o, t, end); a.frequency.exponentialRampToValueAtTime(110 * r, t + .7);
      const b = osc('triangle', 120 * r, o, t, end); b.frequency.exponentialRampToValueAtTime(220 * r, t + .7);
    },
    whoosh(t, r, g) {
      const o = out(.45 * g, S.pan); const end = env(o, t, .35, .1, .6);
      const b = filt('bandpass', 300, 1.2, o); b.frequency.setValueAtTime(300 * r, t);
      b.frequency.exponentialRampToValueAtTime(1800 * r, t + .4); b.frequency.exponentialRampToValueAtTime(400 * r, t + 1);
      nsrc(b, t, end);
    },
    bell(t, r, g, f0 = 880) {
      [[1, 2.6, .5], [2.01, 1.8, .22], [2.76, 1.2, .18], [5.4, .6, .1], [8.93, .35, .06]].forEach(([m, d, a]) => {
        const o = out(a * g, S.pan); const end = env(o, t, .003, 0, d);
        osc('sine', f0 * m * r, o, t, end);
      });
    },
    chime(t, r, g) { S.bell(t, r, g * .7, 1320); S.bell(t + .14, r, g * .5, 1760); },
    impact(t, r, g) {
      const o = out(1 * g, S.pan); const end = env(o, t, .006, .08, 2.4);
      const s = osc('sine', 72 * r, o, t, end); s.frequency.exponentialRampToValueAtTime(34 * r, t + 1.2);
      const o2 = out(.5 * g, S.pan); const e2 = env(o2, t, .004, .03, .5);
      nsrc(filt('lowpass', 260 * r, .8, o2), t, e2, brown());
      S.bell(t + .02, r, g * .32, 220);
      S.bell(t + .02, r, g * .16, 330);
    },
    foghorn(t, r, g) {
      const o = out(.5 * g, S.pan); const end = env(o, t, .3, 1.1, .8);
      const lp = filt('lowpass', 380, 1.5, o);
      [82, 82.7, 41.2].forEach((f) => { const s = osc('sawtooth', f * r, lp, t, end); s.frequency.setValueAtTime(f * r, t + 1.2); s.frequency.linearRampToValueAtTime(f * r * .94, end); });
    },
    tick(t, r, g) {
      for (let i = 0; i < 6; i++) {
        const o = out(.25 * g, S.pan); const tt = t + i * .07; const end = env(o, tt, .001, .004, .03);
        nsrc(filt('highpass', 3200 * r, 1, o), tt, end);
      }
    },
    // light keys under a pen of light: soft clicks at a typist's uneven pace, for as long as the line takes
    typing(t, r, g, dur = 1.6) {
      let tt = t;
      const end = t + dur;
      while (tt < end) {
        const o = out((.1 + Math.random() * .06) * g, S.pan); const e = env(o, tt, .001, .005, .035 + Math.random() * .02);
        nsrc(filt('bandpass', (2400 + Math.random() * 1400) * r, 1.4, o), tt, e);
        // a little thock under some of the keys
        if (Math.random() < .4) { const o2 = out(.06 * g, S.pan); const e2 = env(o2, tt, .002, .004, .05); osc('sine', (180 + Math.random() * 60) * r, o2, tt, e2); }
        tt += .045 + Math.random() * .05 + (Math.random() < .12 ? .08 : 0); // now and then a pause between words
      }
    },
    page(t, r, g) {
      const o = out(.4 * g, S.pan); const end = env(o, t, .02, .12, .2);
      const b = filt('bandpass', 1600 * r, .6, o); nsrc(b, t, end);
      const lfo = ctx.createOscillator(); const lg = ctx.createGain(); lg.gain.value = .25;
      lfo.frequency.value = 38; lfo.connect(lg).connect(o.gain); lfo.start(t); lfo.stop(end);
    },
    // feathers shaken out: a run of soft, quick brushes, then a small breath out
    ruffle(t, r, g) {
      for (let i = 0; i < 13; i++) {
        const tt = t + i * .062 + Math.random() * .02, o = out((.13 + Math.random() * .08) * Math.sin(Math.PI * (i + 1) / 14) * g, S.pan);
        nsrc(filt('bandpass', (1500 + Math.random() * 1500) * r, .8, o), tt, env(o, tt, .014, .012, .06));
      }
      const o = out(.07 * g, S.pan), tt = t + 1.05, end = env(o, tt, .25, .1, .7), b = filt('bandpass', 700 * r, .7, o);
      b.frequency.setValueAtTime(800 * r, tt); b.frequency.linearRampToValueAtTime(380 * r, end); nsrc(b, tt, end);
    },
    // the Keeper asleep: a long soft breath out through the beak with a small whistle in it, then a purring snore in.
    // Timed to owl.js, which starts a breath out every 4.6 seconds and the next breath in 2.85 seconds later.
    snore(t, r, g) {
      const o = out(.13 * g, S.pan), end = env(o, t + .08, .5, .25, 1.3), b = filt('bandpass', 900, .9, o);
      b.frequency.setValueAtTime(980 * r, t); b.frequency.exponentialRampToValueAtTime(420 * r, end); nsrc(b, t, end);
      const w = out(.028 * g, S.pan), we = env(w, t + .25, .35, .1, .8);
      const wh = osc('sine', 720 * r, w, t + .25, we); wh.frequency.exponentialRampToValueAtTime(500 * r, we);
      const at = t + 2.9, i = out(.34 * g, S.pan), ie = env(i, at, .75, .3, .4);
      const purr = ctx.createGain(); purr.gain.value = .5; purr.connect(i); // the flutter that makes it a snore
      const v = ctx.createOscillator(), vg = ctx.createGain(); v.type = 'triangle'; vg.gain.value = .5;
      v.frequency.setValueAtTime(19 * r, at); v.frequency.linearRampToValueAtTime(27 * r, ie); v.connect(vg).connect(purr.gain); v.start(at); v.stop(ie);
      nsrc(filt('bandpass', 430 * r, 1.6, purr), at, ie);
      const throat = ctx.createGain(); throat.gain.value = .32; throat.connect(purr);
      const s = osc('sawtooth', 92 * r, filt('lowpass', 420, 1, throat), at, ie); s.frequency.linearRampToValueAtTime(118 * r, ie);
    },
    hoot(t, r, g) {
      [0, .36].forEach((d, i) => {
        const o = out((i ? .32 : .38) * g, S.pan); const tt = t + d; const end = env(o, tt, .05, .1, .22);
        const s = osc('sine', 440 * r, filt('lowpass', 1200, .5, o), tt, end); s.frequency.exponentialRampToValueAtTime(370 * r, end);
        const v = ctx.createOscillator(); const vg = ctx.createGain(); vg.gain.value = 6; v.frequency.value = 7; v.connect(vg).connect(s.frequency); v.start(tt); v.stop(end);
      });
    },
    water(t, r, g) {
      const o = out(.3 * g, S.pan); const end = env(o, t, .3, .2, .7);
      const b = filt('lowpass', 700 * r, .8, o); b.frequency.setValueAtTime(400 * r, t); b.frequency.linearRampToValueAtTime(900 * r, t + .4); b.frequency.linearRampToValueAtTime(300 * r, end);
      nsrc(b, t, end);
    },
    creak(t, r, g) {
      const o = out(.22 * g, S.pan); const end = env(o, t, .05, .35, .25);
      const s = osc('sawtooth', 190 * r, filt('bandpass', 900, 9, o), t, end); s.frequency.linearRampToValueAtTime(135 * r, end);
      const v = ctx.createOscillator(); const vg = ctx.createGain(); vg.gain.value = 14; v.frequency.value = 23; v.connect(vg).connect(s.frequency); v.start(t); v.stop(end);
    },
    squeak(t, r, g) {
      for (let i = 0; i < 3; i++) {
        const o = out(.12 * g, S.pan); const tt = t + i * .16; const end = env(o, tt, .02, .05, .08);
        const s = osc('sine', 1300 * r, o, tt, end); s.frequency.exponentialRampToValueAtTime(900 * r, end);
      }
    },
    // two light knuckle taps on a glass pane: a short bright ring over a soft knock
    glass(t, r, g) {
      [0, .17].forEach((d, i) => {
        const tt = t + d, k = i ? .75 : 1;
        [[2350, .11, .55], [3720, .06, .3], [5150, .03, .18]].forEach(([f, lvl, dec]) => {
          const o = out(lvl * g * k, S.pan); const end = env(o, tt, .002, .004, dec);
          osc('sine', f * r * (i ? 1.01 : 1), o, tt, end);
        });
        const n = out(.08 * g * k, S.pan); const ne = env(n, tt, .001, .003, .04);
        nsrc(filt('bandpass', 900 * r, 1.2, n), tt, ne);
      });
    },
    // a china cup set down on its saucer: a quick high ring, damped
    clink(t, r, g) {
      [[3100, .07, .16], [4630, .04, .1], [1720, .05, .08]].forEach(([f, lvl, dec]) => {
        const o = out(lvl * g, S.pan); const end = env(o, t, .001, .002, dec);
        osc('sine', f * r, o, t, end);
      });
    },
    // a pencil writing: short strokes of filtered noise, each a little different
    scratch(t, r, g, dur = 1) {
      let tt = t;
      while (tt < t + dur) {
        const len = .07 + Math.random() * .09;
        const o = out((.05 + Math.random() * .03) * g, S.pan); const end = env(o, tt, .015, len * .5, len * .5);
        nsrc(filt('bandpass', (2600 + Math.random() * 1600) * r, 1.6, o), tt, end);
        tt += len + .02 + Math.random() * .05;
      }
    },
    // a drop of paint landing: a tiny wet tap
    drip(t, r, g) {
      const o = out(.16 * g, S.pan); const end = env(o, t, .002, .006, .07);
      const s = osc('sine', 900 * r, o, t, end); s.frequency.exponentialRampToValueAtTime(1500 * r, end);
    },
    // a paper ticket torn off along its perforation: a quick dry crackle that runs left to right
    tear(t, r, g) {
      for (let i = 0; i < 14; i++) {
        const tt = t + i * .018 + Math.random() * .01;
        const o = out((.1 + Math.random() * .1) * g, S.pan); const e = env(o, tt, .001, .004, .02 + Math.random() * .02);
        nsrc(filt('bandpass', (1800 + i * 160 + Math.random() * 900) * r, 1.1, o), tt, e);
      }
      const o = out(.12 * g, S.pan); const e = env(o, t, .01, .2, .08);
      nsrc(filt('highpass', 2600 * r, .7, o), t, e);
    },
    // quiet typing for the logbook: soft, low keys at an unhurried pace, no clatter
    softtype(t, r, g, dur = 2) {
      let tt = t;
      while (tt < t + dur) {
        const o = out((.045 + Math.random() * .025) * g, S.pan); const e = env(o, tt, .002, .006, .045 + Math.random() * .02);
        nsrc(filt('bandpass', (1100 + Math.random() * 600) * r, 1.2, o), tt, e);
        const o2 = out(.035 * g, S.pan); const e2 = env(o2, tt, .003, .006, .06); osc('sine', (150 + Math.random() * 40) * r, o2, tt, e2);
        tt += .09 + Math.random() * .08 + (Math.random() < .15 ? .14 : 0);
      }
    },
    pop(t, r, g) {
      const o = out(.3 * g, S.pan); const end = env(o, t, .002, .01, .09);
      const s = osc('sine', 520 * r, o, t, end); s.frequency.exponentialRampToValueAtTime(180 * r, end);
    },
  };
  S.pan = 0;

  const ambience = () => {
    if (amb || !ctx) return;
    const g = ctx.createGain(); g.gain.value = 0; g.connect(master);      // overall level: 0 when sound is off
    const swell = ctx.createGain(); swell.gain.value = 1; swell.connect(g); // slow swell, like water against rock
    const lp = filt('lowpass', 520, .6, swell);
    const s = ctx.createBufferSource(); s.buffer = brown(); s.loop = true; s.connect(lp); s.start();
    const lfo = ctx.createOscillator(); const lg = ctx.createGain(); lfo.frequency.value = .11; lg.gain.value = .35;
    lfo.connect(lg).connect(swell.gain); lfo.start();
    amb = { g, level: 0 };
  };

  // a soft rain bed: a light hiss plus scattered drops, baked into an 8-second loop, both ears different
  const rain = () => {
    if (rainBed || !ctx) return;
    const sr = ctx.sampleRate, len = sr * 8, buf = ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * .22;
      for (let k = 0; k < 900; k++) {            // drops: tiny decaying ticks, a few louder ones
        const at = Math.floor(Math.random() * (len - 2000)), amp = .25 + Math.pow(Math.random(), 3) * .9;
        const dec = 120 + Math.random() * 380;
        for (let j = 0; j < 1600; j++) d[at + j] += (Math.random() * 2 - 1) * amp * Math.exp(-j / dec);
      }
      const f = 600; for (let i = 0; i < f; i++) { const w = i / f; d[i] = d[i] * w + d[len - f + i] * (1 - w); } // seam
    }
    const g = ctx.createGain(); g.gain.value = 0; g.connect(master);
    const lp = filt('lowpass', 5200, .5, g); const hp = filt('highpass', 700, .5, lp);
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = 8 - 600 / sr; s.connect(hp); s.start();
    rainBed = { g };
  };

  // the workshop: a small music box playing a slow tune in D, and a clock ticking on the shelf.
  // Notes are scheduled a little ahead of time so they land exactly on the beat.
  const BEAT = .42;
  const MEL = [0, 2, 4, 2, 5, 4, 2, -1, 1, 3, 4, 3, 2, 1, 0, -1, 0, 2, 4, 5, 4, 2, 1, -1, 3, 2, 1, 0, 1, -1, 0, -1];
  const HI = [587.33, 659.25, 739.99, 880, 987.77, 1174.66];
  const LOW = [293.66, 246.94, 196, 220]; // D, B, G, A: one under every eight beats
  const workshop = () => {
    if (shop || !ctx) return shop;
    const g = ctx.createGain(); g.gain.value = 0; g.connect(master);
    const tone = filt('lowpass', 4200, .4, g);
    shop = { g, tone, step: 0, next: 0, timer: 0 };
    return shop;
  };
  const pluck = (f, t, gain) => {
    // a music-box tine: a clean tone with a faint bright overtone, struck and left to ring
    [[1, 1], [4.02, .16]].forEach(([mul, lvl]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * mul;
      const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(gain * lvl, t + .006);
      e.gain.exponentialRampToValueAtTime(0.0001, t + (mul > 1 ? .5 : 2.2));
      o.connect(e).connect(shop.tone); o.start(t); o.stop(t + 2.3);
    });
  };
  const tick = (t, tock) => {
    const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(.05, t + .002); e.gain.exponentialRampToValueAtTime(0.0001, t + .035);
    const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = tock ? 2300 : 3100; b.Q.value = 6;
    const n = ctx.createBufferSource(); n.buffer = noise(); n.connect(b).connect(e).connect(shop.g);
    n.start(t, Math.random()); n.stop(t + .05);
  };
  const schedule = () => {
    const ahead = ctx.currentTime + .3;
    while (shop.next < ahead) {
      const i = shop.step % MEL.length, t = shop.next;
      if (MEL[i] >= 0) pluck(HI[MEL[i]], t, .5);
      if (i % 8 === 0) pluck(LOW[(i / 8) % 4], t, .32);
      if (i === MEL.length - 2) { pluck(HI[5] * 2, t + .1, .12); pluck(HI[3] * 2, t + .24, .1); } // a little turn at the end of the tune
      if (shop.step % 2 === 0) tick(t + .03, (shop.step / 2) % 2 === 1); // the clock: once a little under every second
      shop.step++; shop.next += BEAT;
    }
  };

  // the box office: a slow waltz in F, a soft vibraphone over a plucked bass and light chords on two and three.
  // Warmer and rounder than the workshop's music box, and in three, so you hear you've walked into a different room.
  const WBEAT = .54;
  const F4 = 349.23, F2 = 87.31, F3 = 174.61;
  const semi = (base, n) => base * Math.pow(2, n / 12);
  const WMEL = [[7, 4, 0], [9, -99, 4], [7, 5, 2], [11, -99, 10], [9, 7, 4], [5, 4, 2], [5, 9, 12], [11, -99, -99]]; // per bar, in semitones above F4
  const WBASS = [0, -3, 2, 7, 0, -3, 5, 7];
  const WCHORD = [[0, 4, 7], [-3, 0, 4], [2, 5, 9], [-1, 2, 5], [0, 4, 7], [-3, 0, 4], [5, 9, 12], [-1, 2, 5]];
  let booth = null;
  const boothBed = () => {
    if (booth || !ctx) return booth;
    const g = ctx.createGain(); g.gain.value = 0; g.connect(master);
    const tone = filt('lowpass', 3200, .5, g);
    booth = { g, tone, step: 0, next: 0, timer: 0 };
    return booth;
  };
  // a vibraphone bar: a round tone with a slow shimmer, left to ring
  const vib = (f, t, gain) => {
    const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(gain, t + .01); e.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
    const trem = ctx.createGain(); trem.gain.value = 1;
    const lfo = ctx.createOscillator(); const lg = ctx.createGain(); lfo.frequency.value = 5.2; lg.gain.value = .28;
    lfo.connect(lg).connect(trem.gain); lfo.start(t); lfo.stop(t + 2);
    [[1, 1], [4, .08], [10, .02]].forEach(([mul, lvl]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * mul;
      const l = ctx.createGain(); l.gain.value = lvl; o.connect(l).connect(e); o.start(t); o.stop(t + 2);
    });
    e.connect(trem).connect(booth.tone);
  };
  const bassNote = (f, t, gain) => {
    const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(gain, t + .008); e.gain.exponentialRampToValueAtTime(0.0001, t + .7);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(lp).connect(e).connect(booth.tone); o.start(t); o.stop(t + .75);
  };
  const chordNote = (f, t, gain) => {
    const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(gain, t + .015); e.gain.exponentialRampToValueAtTime(0.0001, t + .38);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1300;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(lp).connect(e).connect(booth.tone); o.start(t); o.stop(t + .42);
  };
  const waltz = () => {
    const ahead = ctx.currentTime + .3;
    while (booth.next < ahead) {
      const bar = Math.floor(booth.step / 3) % WMEL.length, beat = booth.step % 3, t = booth.next;
      const m = WMEL[bar][beat];
      if (m > -99) vib(semi(F4, m), t + (beat ? .01 : 0), .32);
      if (beat === 0) bassNote(semi(F2, WBASS[bar]), t, .5);
      else WCHORD[bar].forEach((n) => chordNote(semi(F3, n), t, .07));
      booth.step++; booth.next += WBEAT * (beat === 0 ? 1.04 : .98); // a lilt: the first beat leans a little long
    }
  };

  // opening day: a breeze moving through the blossom, and small birds answering each other from either side.
  // The breeze is baked into a 14-second loop: a low wind and a leafy rustle that rise and fall on the same gusts.
  let garden = null, breeze = null;
  const bakeBreeze = () => {
    if (breeze || !ctx) return;
    const sr = ctx.sampleRate, L = 14, len = sr * L, TAU = Math.PI * 2;
    breeze = ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const d = breeze.getChannelData(c); let low = 0, low2 = 0, soft = 0, flut = 0, to = 0;
      for (let i = 0; i < len; i++) {
        const u = i / len * TAU, w = Math.random() * 2 - 1;
        // whole numbers of swells per loop, so the end meets the beginning; the right ear hears each gust a moment later
        const gust = .5 + .28 * Math.sin(u * 2 - c * .35) + .16 * Math.sin(u * 5 + 1 - c * .5) + .06 * Math.sin(u * 11 + 2);
        low += (w - low) * .045; low2 += (low - low2) * .045;            // wind: a soft, low rush
        soft += (w - soft) * .5;                                          // leaves: the airy top of the same noise
        if (i % 700 === 0) to = Math.random(); flut += (to - flut) * .0016; // each leaf-flutter a little different
        d[i] = low2 * 2.4 * (.35 + gust) + (soft - low) * .2 * Math.max(0, gust - .18) * (.45 + flut * 1.1);
      }
      const f = 4000; for (let i = 0; i < f; i++) { const w = i / f; d[i] = d[i] * w + d[len - f + i] * (1 - w); } // seam
    }
  };
  const gardenBed = () => {
    if (garden || !ctx) return garden;
    bakeBreeze();
    const g = ctx.createGain(); g.gain.value = 0; g.connect(master);
    const s = ctx.createBufferSource(); s.buffer = breeze; s.loop = true; s.loopEnd = 14 - 4000 / ctx.sampleRate;
    const air = ctx.createGain(); air.gain.value = .2; air.connect(g); // well under the birds
    s.connect(filt('highpass', 170, .5, filt('lowpass', 6000, .4, air))); s.start();
    // the birds sit further off: rounded, with a faint answer from the far side of the street
    const birds = filt('lowpass', 6500, .4, g), echo = ctx.createDelay(1), back = ctx.createGain(), wet = ctx.createGain();
    echo.delayTime.value = .19; back.gain.value = .3; wet.gain.value = .22;
    birds.connect(echo); echo.connect(back).connect(echo); echo.connect(wet).connect(g);
    garden = { g, birds, next: 0, timer: 0, last: 0 };
    return garden;
  };
  // one note: a pure whistle that slides from one pitch to another
  const peep = (t, f0, f1, len, gain, dest) => {
    const o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(gain, t + Math.min(.03, len * .3)); e.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(e).connect(dest); o.start(t); o.stop(t + len + .02);
  };
  const R = (a, b) => a + Math.random() * (b - a);
  const SONGS = [
    (t, k, v, d) => { peep(t, 3650 * k, 3560 * k, .34, v, d); peep(t + .42, 3080 * k, 3020 * k, .4, v * .85, d); },                       // two long whistles, high then low
    (t, k, v, d) => { for (let i = 0, n = 5 + Math.random() * 4 | 0, at = t; i < n; i++) { const f = R(2100, 3300) * k, l = R(.08, .17); peep(at, f, f * R(.82, 1.24), l, v * R(.6, 1), d); at += l + R(.03, .09); } }, // a robin, rambling
    (t, k, v, d) => { for (let i = 0, n = 2 + Math.random() * 3 | 0; i < n; i++) peep(t + i * .17, 4700 * k, 3300 * k, .07, v * .8, d); },   // chirp, chirp
    (t, k, v, d) => { for (let i = 0; i < 11; i++) peep(t + i * .062, 4050 * k, 3550 * k, .045, v * .55 * Math.sin(Math.PI * (i + 1) / 12), d); }, // a soft trill
  ];
  const sing = () => {
    if (ctx.currentTime + .3 < garden.next) return;
    const t = Math.max(garden.next, ctx.currentTime + .05), side = R(-.85, .85), song = SONGS[garden.last = (garden.last + 1 + (Math.random() * (SONGS.length - 1) | 0)) % SONGS.length], k = R(.92, 1.08);
    const perch = (p) => { if (!ctx.createStereoPanner) return garden.birds; const n = ctx.createStereoPanner(); n.pan.value = p; n.connect(garden.birds); setTimeout(() => n.disconnect(), 6000); return n; };
    song(t, k, R(.05, .15), perch(side));
    if (Math.random() < .35) song(t + R(1, 1.5), k * R(.96, 1.05), R(.03, .07), perch(-side)); // another one answers
    garden.next = t + R(1.5, 4.2);
  };

  const shopWant = {};
  const api = {
    get on() { return on; },
    get state() { return ctx ? ctx.state : 'not started'; },
    set(v) {
      on = v;
      if (v) { boot(); ctx && ctx.resume(); ambience(); rain(); api.ambience(api._amb ?? 1); api.rain(api._rain ?? 0); api.workshop(shopWant.bench ?? 0, 'bench'); api.booth(api._booth ?? 0); setTimeout(() => { if (on) { bakeBreeze(); api.spring(api._spring ?? 0); } }, 400); }
      else if (ctx) {
        if (amb) amb.g.gain.setTargetAtTime(0, ctx.currentTime, .15);
        if (rainBed) rainBed.g.gain.setTargetAtTime(0, ctx.currentTime, .15);
        if (shop) { shop.g.gain.setTargetAtTime(0, ctx.currentTime, .15); clearInterval(shop.timer); shop.timer = 0; }
        if (booth) { booth.g.gain.setTargetAtTime(0, ctx.currentTime, .15); clearInterval(booth.timer); booth.timer = 0; }
        if (garden) { garden.g.gain.setTargetAtTime(0, ctx.currentTime, .15); clearInterval(garden.timer); garden.timer = 0; }
        // then stop the audio engine altogether, so nothing at all can play
        setTimeout(() => { if (!on) ctx.suspend(); }, 700);
      }
      document.dispatchEvent(new CustomEvent('fogline-sound', { detail: v }));
    },
    // level 0..1 for the sea-and-wind bed
    ambience(level) {
      api._amb = level;
      if (!on || !amb) return;
      amb.g.gain.setTargetAtTime(.05 * level, ctx.currentTime, .6);
    },
    // level 0..1 for the rain on Main Street: kept very light
    rain(level) {
      api._rain = level;
      if (!on || !rainBed) return;
      rainBed.g.gain.setTargetAtTime(.0175 * level, ctx.currentTime, .8);
    },
    // level 0..1 for the workshop's music box and clock. The workbench and the stage are in the same room,
    // so each scene asks for its own level and the music plays at the highest one asked for.
    workshop(level, who = 'bench') {
      shopWant[who] = level;
      level = Math.max(0, ...Object.values(shopWant));
      api._shop = level;
      if (!on || !ctx) return;
      const w = workshop();
      w.g.gain.setTargetAtTime(.09 * level, ctx.currentTime, .9);
      if (level > 0 && !w.timer) { w.next = Math.max(w.next, ctx.currentTime + .1); w.timer = setInterval(schedule, 100); }
      if (level <= 0 && w.timer) { const tm = w.timer; w.timer = 0; setTimeout(() => clearInterval(tm), 2500); } // let the last notes ring out first
    },
    // level 0..1 for the box office's waltz
    booth(level) {
      api._booth = level;
      if (!on || !ctx) return;
      const b = boothBed();
      b.g.gain.setTargetAtTime(.085 * level, ctx.currentTime, .9);
      if (level > 0 && !b.timer) { b.next = Math.max(b.next, ctx.currentTime + .1); b.timer = setInterval(waltz, 100); }
      if (level <= 0 && b.timer) { const tm = b.timer; b.timer = 0; setTimeout(() => clearInterval(tm), 2500); }
    },
    // level 0..1 for opening day's breeze and birdsong
    spring(level) {
      api._spring = level;
      if (!on || !ctx || (!level && !garden)) return;
      const b = gardenBed();
      b.g.gain.setTargetAtTime(.5 * level, ctx.currentTime, .8);
      clearInterval(b.timer); b.timer = 0;
      if (level > 0) { b.next = ctx.currentTime + .9; b.timer = setInterval(sing, 120); }
    },
    play(name, { x = null, delay = 0, gain = 1, dur } = {}) {
      if (!on || !S[name]) return;
      boot(); if (!ctx) return;
      if (ctx.state !== 'running') ctx.resume();
      S.pan = x == null ? 0 : Math.max(-1, Math.min(1, (x / innerWidth) * 2 - 1)) * .5;
      const r = .97 + Math.random() * .06;
      const g = gain * (.88 + Math.random() * .24);
      S[name](ctx.currentTime + .01 + delay, r, g, dur);
    },
  };
  window.FogSound = api;
  document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : on && ctx.resume(); });
})();
