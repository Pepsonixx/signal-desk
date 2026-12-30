import gsap from 'gsap';
import Lenis from 'lenis';
import { createGL, PROJECTS, STATES } from './gl.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches, mobile = !fine;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255);
gsap.ticker.lagSmoothing(0);
history.scrollRestoration = 'manual';

/* halftone background: each new colour is printed over the old one */
const bg = (() => {
  const c = $('#bg'), g = c.getContext('webgl', { antialias: false }); if (!g) return { draw(a, b, t) { document.body.style.background = t > .5 ? b : a; }, size() {} };
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;uniform vec2 r;uniform vec3 a,b;uniform float t,c;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.54);}
  void main(){vec2 f=gl_FragCoord.xy;vec2 q=mat2(.7071,-.7071,.7071,.7071)*f/c;vec2 ce=floor(q)+.5;vec2 w=mat2(.7071,.7071,-.7071,.7071)*ce*c;
  float bd=.34,am=clamp((t*(1.+bd)-w.y/r.y)/bd,0.,1.),d=length(q-ce);float k=t<=0.?0.:t>=1.?1.:smoothstep(d-.04,d+.04,am*.8-.03);
  vec3 col=mix(a,b,k);col+=(h(floor(f/1.5))-.5)*.022;gl_FragColor=vec4(col,1.);}`));
  g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0);
  const u = (n) => g.getUniformLocation(p, n), U = { r: u('r'), a: u('a'), b: u('b'), t: u('t'), c: u('c') }; let key = '';
  return { size() { const d = Math.min(devicePixelRatio || 1, 1.5); c.width = innerWidth * d; c.height = c.clientHeight * d; g.viewport(0, 0, c.width, c.height); g.uniform2f(U.r, c.width, c.height); g.uniform1f(U.c, Math.max(16, innerWidth / 52) * d); key = ''; },
    draw(a, b, t) { const k = a + b + t.toFixed(4); if (k === key) return; key = k; g.uniform3fv(U.a, rgb(a)); g.uniform3fv(U.b, rgb(b)); g.uniform1f(U.t, t); g.drawArrays(g.TRIANGLES, 0, 3); } };
})();

/* paper riffle, synthesised; off until the visitor turns it on */
let ac = null, sound = false;
const tick = (n = 0, v = .22) => { if (!sound || !ac) return; const t = ac.currentTime + n * .035, b = ac.createBuffer(1, 1400, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 1400; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 190); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1500 + n * 260; f.Q.value = .8; g.gain.value = v; s.connect(f).connect(g).connect(ac.destination); s.start(t); };
const riffle = () => { for (let i = 0; i < 6; i++) tick(i); };

/* letters that push each other aside like swatches in a deck */
const kins = [];
function kinetic(el) {
  const k = kins.find((x) => x.el === el) || { el, amp: 0, push: 0 }; if (!kins.includes(k)) kins.push(k);
  const txt = el.dataset.txt || (el.dataset.txt = el.textContent); el.textContent = ''; k.b = [...txt].map((ch) => { const b = document.createElement('b'); b.textContent = ch; if (ch === ' ') b.style.width = '.22em'; el.append(b); return b; }); fit(k);
}
function fit(k) {
  const { el } = k; if (!el.offsetParent && getComputedStyle(el).display === 'none') { k.off = true; return; } k.off = false; const W = el.parentElement.clientWidth - parseFloat(getComputedStyle(el.parentElement).paddingLeft) * 2 || el.clientWidth;
  const m = (w) => { k.b.forEach((b) => b.style.setProperty('--w', w + '%')); el.style.width = 'max-content'; const r = el.getBoundingClientRect().width; el.style.width = ''; return r; };
  el.style.fontSize = '100px'; let base = 74, fs = 100 * W / m(base); const mx = innerHeight * (parseFloat(el.dataset.max) || .24);
  if (fs > mx) { fs = mx; el.style.fontSize = fs + 'px'; for (base = 74; base < 132 && m(base) < W * .985; base += 4); base -= 4; }
  el.style.fontSize = fs * .985 + 'px'; k.base = base; k.fs = fs; m(base); const r = el.getBoundingClientRect(); k.x = k.b.map((b) => { const q = b.getBoundingClientRect(); return q.left + q.width / 2; }); k.top = r.top + scrollY;
}
function kinTick(k, t, ptr, vel) {
  if (k.off) return; const r = k.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
  const n = k.b.length, near = fine && ptr.y > r.top - 160 && ptr.y < r.bottom + 160 ? 1 : 0; k.amp = lerp(k.amp, near, .07); const w = [], sg = innerWidth * .1;
  let sum = 0; for (let i = 0; i < n; i++) { const wave = Math.sin(t * 1.1 - i * .55) * (9 + Math.min(26, Math.abs(vel) * .7)), d = Math.exp(-Math.pow((ptr.x - k.x[i]) / sg, 2)) * 74 * k.amp; w[i] = wave + d; sum += w[i]; }
  const mean = sum / n; for (let i = 0; i < n; i++) { let v = cl(k.base + (w[i] - mean) * (1 - k.push) - k.push * (k.base - 50) * cl(1.4 - Math.abs(i / n - .5)), 50, 150); k.b[i].style.setProperty('--w', v.toFixed(1) + '%'); }
}

let gl = null; try { gl = createGL($('#gl'), { mobile }); } catch (e) { console.warn(e); root.classList.add('flat'); }
const lenis = RM ? null : new Lenis({ lerp: .1, wheelMultiplier: .95 }); if (lenis) lenis.stop();
const secs = $$('section'), wks = $$('.wk'), svs = $$('.sv'), rail = $$('#rail a'), six = $$('.six span');
let M = [], VH = 1, sc = 0, lastSc = 0, vel = 0, hov = -1, lastWk = 0, lastSv = -1, active = -1;
const ptr = { x: .5, y: .3, tx: .5, ty: .3, on: 0, cx: -200, cy: -200, seen: false, idle: 9 }, spin = { v: 0, a: 0, d: false, x: 0 };
const st = { scene: 0, a: 0, b: 0, t: 0, p: 0, time: 0, open: 1, deal: 0, dt: .016, active: false, deck: null, openEnd: 1, dyEnd: 0, ptr: { x: .5, y: .5, on: 0 }, touch: mobile, hit: -1, onHit: (i) => tick(i, .3), ctx: { time: 0, px: 0, flip: 0, svc: 0, spin: 0 } };
function measure() { VH = innerHeight; M = secs.map((s) => ({ top: s.getBoundingClientRect().top + scrollY, h: s.offsetHeight, bg: s.dataset.bg })); bg.size(); if (gl) gl.resize(); }
const cols = wks.map((w) => w.dataset.bg);
/* hero: a click or a few quiet seconds reprints the whole deck */
const hb = { a: STATES[0].bg, b: STATES[0].bg, t: 0 }, hc = $('.hc'), tag = $('#tag'); let hs = 0, lastWave = 0, inkNow = 0;
function ink(i) { root.style.setProperty('--hi', STATES[i].ink); root.style.setProperty('--hb', STATES[i].bg); }
function reprint(from, to = (hs + 1) % STATES.length) {
  if (!gl || !gl.fire(from, to, st.time)) return; lastWave = st.time; riffle(); setTimeout(riffle, 260);
  hb.a = STATES[hs].bg; hb.b = STATES[to].bg; hb.t = 0; hs = to; gsap.to(hb, { t: 1, duration: RM ? .01 : 1.5, ease: 'power1.inOut' });
  if (!RM) gsap.fromTo('.hc h1 .w', { '--s': 58 }, { '--s': 100, duration: 1.5, ease: 'elastic.out(1,.5)', stagger: .09 });
}
const goWork = (i) => { const y = M[2].top + (i + .18) / (PROJECTS - .6) * (M[2].h - VH * 1.4); lenis ? lenis.scrollTo(y, { duration: 2.4, force: true, easing: (t) => 1 - Math.pow(1 - t, 4) }) : scrollTo(0, y); };
let fN = 0, fT = 0, fk = -1; const outs = secs.map((s) => $$('.wks,.cr,.six,.bx,.svw,.ch', s)); // texts leave before the swatches do
const out = (i, o) => outs[i].forEach((e) => { e.style.opacity = o; e.style.pointerEvents = o < .3 ? 'none' : ''; });

function showWork(i) {
  if (i === lastWk) return; wks[lastWk].classList.remove('on'); lastWk = i; const w = wks[i]; w.classList.add('on'); const k = kins.find((x) => x.el === $('.kin', w)); riffle();
  if (k) { if (k.off || !k.done) { fit(k); k.done = true; } if (!RM) { gsap.killTweensOf(k); k.push = 1; gsap.to(k, { push: 0, duration: 1.1, ease: 'elastic.out(1,.55)' }); } }
  if (!RM) { gsap.fromTo($$('.kin b', w), { yPercent: (j) => (j % 2 ? 60 : -60), opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: 'back.out(1.6)', stagger: .018, overwrite: true }); gsap.fromTo($$('p', w), { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: .45, stagger: .07, overwrite: true }); }
}
function showSv(i) { if (i === lastSv) return; lastSv = i; svs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-expanded', k === i); }); st.ctx.svc = i; tick(i, .3); }

function tickAll(now) {
  const t = now / 1000, dt = Math.min(.05, t - st.time || .016); st.time = t; st.dt = dt; st.ctx.time = RM ? 0 : t;
  sc = window.scrollY; vel = lerp(vel, sc - lastSc, .2); lastSc = sc;
  let k = 0; for (let i = 0; i < M.length; i++) if (sc >= M[i].top - 1) k = i;
  const nx = M[k + 1], te = nx ? cl((sc - (nx.top - VH)) / VH) : 0, len = Math.max(1, M[k].h - VH), p = cl((sc - M[k].top) / len);
  Object.assign(st, { scene: k, a: k, b: te > 0 ? k + 1 : k, t: te, p }); st.ctx.px = sc;
  // work: hold on a project, then flip
  if (k === 2 || (k === 1 && te > 0)) { const f = k === 1 ? 0 : cl((sc - M[2].top) / (M[2].h - VH * 1.4)) * (PROJECTS - 1 + .4), n = Math.min(PROJECTS - 1, Math.floor(f)); st.ctx.flip = n >= PROJECTS - 1 ? PROJECTS - 1 : n + ss((f - n - .42) / .58); showWork(Math.min(PROJECTS - 1, Math.floor(st.ctx.flip + .5))); }
  else if (k > 2) st.ctx.flip = PROJECTS - 1; else st.ctx.flip = 0;
  if (k !== fk && fk >= 0) out(fk, 1); fk = k; out(k, cl(1.25 - te * 2.1));
  const inHero = k === 0; root.classList.toggle('hero', inHero && p < .3);
  if (inHero) { const o = cl(1.3 - p * 9); hc.style.opacity = o; hc.style.transform = `translateX(-50%) translateY(${(1 - o) * 40}px)`; hc.style.visibility = o < .02 ? 'hidden' : ''; st.active = ptr.seen && ptr.idle < (fine ? 15 : 3) && !ptr.ui;
    if (!RM && p < .04 && t - lastWave > 6.5 && st.deal > .99 && !(st.active && st.deck?.over >= 0) && !document.hidden) reprint((Math.random() - .5) * 1.6); if (p > .1 && hs !== 0) reprint(0, 0); }
  // background
  let A = M[k].bg, B2 = A, bt = 0; if (inHero) { A = hb.a; B2 = hb.b; bt = hb.t; const n = hb.t > .3 ? hs : -1; if (n >= 0 && n !== inkNow) { inkNow = n; ink(n); } } if (k === 2) { const n = Math.floor(st.ctx.flip); A = cols[n]; B2 = cols[Math.min(PROJECTS - 1, n + 1)]; bt = st.ctx.flip - n; } if (te > 0) { if (inHero) A = hb.b; B2 = M[k + 1].bg; bt = te; if (k === 2) A = cols[PROJECTS - 1]; } bg.draw(A, B2, bt);
  if (k === 3) { const n = p < .16 ? 0 : p < .42 ? 1 : 2; six.forEach((s, i) => s.classList.toggle('on', i === n)); }
  if (k === 4 || (k === 3 && te > .5)) { if (hov < 0) showSv(k === 3 ? 0 : Math.min(5, Math.floor(p * 6))); }
  const act = te > .5 ? k + 1 : k; if (act !== active) { active = act; hov = -1; rail.forEach((a, i) => { a.classList.toggle('on', i === act - 1); i === act - 1 ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); $('meta[name=theme-color]').content = M[act].bg; }
  const end = M[6] ? cl((sc - (M[6].top + M[6].h - VH * 2)) / (VH * .9)) : 0; st.dyEnd = lerp(-9.5, 0, ss(end)); st.openEnd = ss(end * 1.3 - .3);
  // pointer; when nobody touches anything, the ink wanders on its own
  ptr.idle += dt; let on = ptr.on; if (ptr.idle > 2.6 && !RM) { const e = innerWidth / innerHeight < .85; ptr.tx = .5 + Math.sin(t * .55) * (e ? .3 : .34); ptr.ty = (e ? .24 : .4) + Math.sin(t * 1.27) * .12; on = 1; }
  ptr.x = lerp(ptr.x, ptr.tx, ptr.idle > 2.6 ? .03 : .22); ptr.y = lerp(ptr.y, ptr.ty, ptr.idle > 2.6 ? .03 : .22); Object.assign(st.ptr, { x: ptr.x, y: ptr.y, on });
  if (!spin.d) { spin.a += spin.v; spin.v *= .95; if (k !== 3 && k !== 4) spin.a = lerp(spin.a, 0, .1); if (k === 4) { spin.a = Math.atan2(Math.sin(spin.a), Math.cos(spin.a)); spin.a = lerp(spin.a, 0, .03); } } st.ctx.spin = spin.a;
  if (gl) gl.frame(st);
  fN++; fT += t - (tickAll.p || t); tickAll.p = t; if (fN >= 70) { if (fT / fN > .027 && !document.hidden && gl) gl.slower(); fN = 0; fT = 0; } // keep it smooth on weaker devices
  const mp = { x: ptr.tx * innerWidth, y: (1 - ptr.ty) * innerHeight }; if (!RM) for (const q of kins) kinTick(q, t, ptr.seen && ptr.idle < 2.6 ? mp : { x: -999, y: -999 }, vel);
  if (fine) { const ov = inHero && p < .05 && st.active ? (st.deck?.over >= 0 ? 1 : st.deck?.inRing ? 2 : 0) : 0; if (tag.dataset.k !== String(ov)) { tag.dataset.k = ov; if (ov) tag.textContent = ov === 1 ? (EN ? 'Open' : 'Otevřít') : (EN ? 'Click to reprint' : 'Kliknutím přetisknete'); } tag.style.transform = `translate(${ptr.cx + 26}px,${ptr.cy + 14}px)`; const c = $('#cur'); c.style.transform = `translate(${ptr.cx}px,${ptr.cy}px) rotate(${sc * .12}deg)`; }
}

/* input */
addEventListener('pointermove', (e) => { ptr.tx = e.clientX / innerWidth; ptr.ty = 1 - e.clientY / innerHeight; ptr.on = 1; ptr.idle = 0; ptr.ui = !!e.target.closest?.('a,button,.hc'); ptr.cx = e.clientX; ptr.cy = e.clientY; if (!ptr.seen) { ptr.seen = true; if (fine && !RM) root.classList.add('cur'); } $('#cur').classList.toggle('h', !!e.target.closest?.('a,button,label,input,textarea')); if (spin.d) { spin.v = (e.clientX - spin.x) * .009; spin.a += spin.v; spin.x = e.clientX; } }, { passive: true });
addEventListener('pointerdown', (e) => { ptr.tx = e.clientX / innerWidth; ptr.ty = 1 - e.clientY / innerHeight; ptr.idle = 0; ptr.on = 1; if ((st.scene === 3 || st.scene === 4) && !e.target.closest('a,button')) { spin.d = true; spin.x = e.clientX; spin.v = 0; } }, { passive: true });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { spin.d = false; if (mobile) ptr.on = 0; });
document.addEventListener('pointerleave', () => { ptr.on = 0; });
addEventListener('click', (e) => { if (st.scene !== 0 || st.p > .06 || !gl || e.target.closest('a,button,.hc,#menu')) return; const o = st.deck; if (!o) return; o.over >= 0 ? goWork(o.over) : reprint(o.th); });
svs.forEach((b, i) => { b.addEventListener('click', () => { hov = i; showSv(i); }); if (fine) b.addEventListener('pointerenter', () => { hov = i; showSv(i); }); }); $('.svw ul').addEventListener('pointerleave', () => { if (fine) hov = -1; });
const goTo = (h) => { const el = $(h); if (!el) return; const y = Math.round(el.getBoundingClientRect().top + scrollY) + (h === '#atelier' ? innerHeight * .45 : h === '#uvod' ? 0 : 2); lenis ? lenis.scrollTo(y, { duration: 2.2, force: true, easing: (t) => 1 - Math.pow(1 - t, 4) }) : scrollTo(0, y); };
const menu = $('#menu'), mb = $('#mb'), setMenu = (o) => { menu.hidden = !o; mb.setAttribute('aria-expanded', o); mb.textContent = o ? (EN ? 'Close' : 'Zavřít') : 'Menu'; if (lenis) o ? lenis.stop() : lenis.start(); if (o) riffle(); };
let EN = false; mb.addEventListener('click', () => setMenu(menu.hidden)); addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus(); } });
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); if (!menu.hidden) setMenu(false); const h = a.getAttribute('href'); goTo(h); const s = $(h); s.tabIndex = -1; s.focus({ preventScroll: true }); }));
$('#snd').addEventListener('click', (e) => { sound = !sound; if (sound) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); riffle(); } e.currentTarget.setAttribute('aria-pressed', sound); });
if (fine && !RM) $$('.btn,.go').forEach((b) => { b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .22, y: (e.clientY - r.top - r.height / 2) * .3, duration: .3 }); }); b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' })); });

/* language */
const cz = new Map(); $('#lang').addEventListener('click', (e) => { EN = !EN; root.lang = EN ? 'en' : 'cs'; e.currentTarget.textContent = EN ? 'CZ' : 'EN'; e.currentTarget.setAttribute('aria-label', EN ? 'Přepnout do češtiny' : 'Switch to English');
  $$('[data-en]').forEach((el) => { if (!cz.has(el)) cz.set(el, el.dataset.txt || el.textContent); const s = EN ? el.dataset.en : cz.get(el); if (el.classList.contains('kin')) { el.dataset.txt = s; kinetic(el); } else el.textContent = s; });
  $('#text').placeholder = EN ? 'For example a tea box, 5,000 pieces, by spring.' : 'Třeba obal na čaj, 5 000 kusů, na jaro.'; kins.forEach((k) => { k.done = false; }); measure(); });

/* inquiry: hands over a finished e-mail, sends nothing by itself */
$('#form').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target, bad = ['jmeno', 'mail', 'text'].filter((n) => { const i = f.elements[n], ok = i.checkValidity() && i.value.trim(); i.setAttribute('aria-invalid', !ok); return !ok; }), err = $('#err');
  if (bad.length) { const m = { jmeno: ['Doplňte jméno.', 'Add your name.'], mail: ['Zkontrolujte e-mail, třeba jan@firma.cz.', 'Check the e-mail address, e.g. jan@firma.cz.'], text: ['Napište pár slov o zakázce.', 'Write a few words about the job.'] }; err.textContent = bad.map((b) => m[b][EN ? 1 : 0]).join(' '); f.elements[bad[0]].focus(); return; }
  err.textContent = ''; riffle(); const v = (n) => f.elements[n].value.trim(); location.href = `mailto:marie@eskira.cz?subject=${encodeURIComponent('Poptávka: ' + v('co'))}&body=${encodeURIComponent(`${v('text')}\n\n${v('jmeno')}\n${v('mail')}`)}`; });

/* start */
(async () => {
  await Promise.race([Promise.all(['900 40px Anybody', '800 40px Outfit', '600 40px "Instrument Sans"', '700 40px "Instrument Sans"'].map((f) => document.fonts.load(f, 'ESKIRA Žluťoučký kůň'))), new Promise((r) => setTimeout(r, 3000))]);
  $$('.kin').forEach(kinetic); measure(); scrollTo(0, 0); if (gl) await gl.init(window.ROWS, window.CHIPS, (p) => root.style.setProperty('--p', p * 100 + '%'));
  let w = innerWidth; addEventListener('resize', () => { if (mobile && innerWidth === w) return; w = innerWidth; kins.forEach((k) => { k.done = false; fit(k); }); measure(); });
  root.classList.add('ready'); if (lenis) lenis.start(); const loop = (n) => { lenis?.raf(n); tickAll(n); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  ink(0); lastWave = performance.now() / 1000 - 3.1; if (RM) st.deal = 1; else { gsap.to(st, { deal: 1, duration: 2.1, ease: 'power3.out', onStart: () => { riffle(); setTimeout(riffle, 220); } }); gsap.from('.hc h1 .w', { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: .1, delay: .55 }); gsap.from('.hrow > *', { y: 24, opacity: 0, duration: .7, stagger: .1, delay: 1 }); }
  window.__e = { st, reprint, lenis, measure, goTo };
})();
