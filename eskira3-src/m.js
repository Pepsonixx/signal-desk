// Phone version: everything is driven by the thumb, page scrolling stays native.
import gsap from 'gsap';
import { createGL, PROJECTS, STATES } from './gl.js';
import { STEP } from './deck.js';
import { bg, setSound, tick, riffle } from './common.js';
import { stickers } from './stickers.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement, D = document;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const buzz = (n) => { try { navigator.vibrate?.(n); } catch (e) {} };
history.scrollRestoration = 'manual'; gsap.ticker.lagSmoothing(0);
let gl = null; try { gl = createGL($('#gl'), { mobile: true, m: true }); } catch (e) { console.warn(e); root.classList.add('flat'); }
const secs = $$('section'), wks = $$('.wk'), segs = $$('.seg button'), lts = $$('.lt button'), sms = $$('.sm'), six = $$('.six span'), hc = $('.hc'), hint = $('#hint'), meta = $('meta[name=theme-color]'), cols = wks.map((w) => w.dataset.bg);
let M = [], VH = 1, W = 1, LVH = 1, EN = false, seen = -1, th = '';
const st = { scene: 0, a: 0, b: 0, t: 0, p: 0, time: 0, open: 1, deal: 0, dt: .016, active: false, deck: null, dial: 0, openEnd: 1, dyEnd: 0, ptr: { x: .5, y: .6, on: 0 }, touch: true, hit: -1, onHit: (i) => tick(i, .3), ctx: { time: 0, px: 0, flip: 0, svc: 0, spin: 0, hop: 0 } };
const Y = (px) => 5 - px / LVH * 10;
function measure() {
  W = innerWidth; VH = $('.pin').offsetHeight; LVH = $('#gl').clientHeight; M = secs.map((s) => ({ top: s.getBoundingClientRect().top + scrollY, h: s.offsetHeight, bg: s.dataset.bg })); bg.size();
  if (gl) { const top = VH - hc.offsetHeight - parseFloat(getComputedStyle(hc).bottom); gl.hub(cl(Y(top) + .72, -1.4, 1.3)); const off = (e, end) => { let y = 0, n = e; while (n && !n.classList.contains('pin')) { y += n.offsetTop; n = n.offsetParent; } return Y(y + (end ? e.offsetHeight : 0)); }, hi = Y(66), wk = Math.max(...wks.map((w) => w.offsetHeight)), wb = off($('.wks')) - ($('.wks').offsetHeight - wk) / LVH * 10; gl.layout({ work: [hi, wb + .22], fold: [off($('.six'), 1) - .15, off($('.bx')) + .3], svc: [hi, off($('.svw')) + .3] }); gl.resize(); hint.style.top = top - 6 + 'px'; }
}

/* ---- hero: the deck is a dial ---- */
const hb = { a: STATES[0].bg, b: STATES[0].bg, t: 0 }; let hs = 0, inkNow = 0, lastWave = 0, dial = { to: 0, v: 0, d: false, touched: 0, tickAt: 0, hot: -1 };
const ink = (i) => { root.style.setProperty('--hi', STATES[i].ink); root.style.setProperty('--hb', STATES[i].bg); };
function reprint(from, to = (hs + 1) % STATES.length) { if (!gl || !gl.fire(from, to, st.time)) return false; lastWave = st.time; riffle(); setTimeout(riffle, 240); hb.a = STATES[hs].bg; hb.b = STATES[to].bg; hb.t = 0; hs = to; gsap.to(hb, { t: 1, duration: RM ? .01 : 1.25, ease: 'power1.inOut' }); return true; }
const snap = (v) => Math.round(v / STEP) * STEP;

/* ---- work: swipe flips the billboard ---- */
const work = { to: 0, v: 0, d: false, touched: false, next: 0, on: 0 };
function showWork(i) { if (i === work.on) return; const dir = i > work.on ? 1 : -1; wks[work.on].classList.remove('on'); work.on = i; const w = wks[i]; w.classList.add('on'); segs.forEach((s, k) => { s.classList.toggle('on', k === i); s.setAttribute('aria-pressed', k === i); }); riffle(); buzz(8);
  if (!RM) gsap.fromTo(w.children, { x: 46 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: .42, ease: 'power3.out', stagger: .05, overwrite: true }); }
/* ---- services: turn the box ---- */
const svc = { i: 0, touched: false, next: 0 };
function showSv(i) { i = (i + 6) % 6; if (i === svc.i) return; const dir = i > svc.i ? 1 : -1; svc.i = i; st.ctx.svc = i; lts.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); sms.forEach((s, k) => s.classList.toggle('on', k === i)); tick(i, .35); if (!RM) gsap.fromTo(sms[i].children, { x: 36 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: .4, ease: 'power3.out', stagger: .05, overwrite: true }); }
const hop = () => { if (RM) return; gsap.killTweensOf(st.ctx, 'hop'); gsap.timeline().to(st.ctx, { hop: .75, duration: .24, ease: 'power2.out' }).to(st.ctx, { hop: 0, duration: .5, ease: 'bounce.out' }); buzz(12); tick(3, .4); };

/* ---- fingers ---- */
let g = null; const tilt = { x: 0, y: 0, on: false };
const splash = (x, y) => { if (RM) return; const e = D.createElement('i'); e.className = 'tap'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--tc', st.scene === 0 ? STATES[hs].ink : '#EC008C'); D.body.append(e); setTimeout(() => e.remove(), 520); };
addEventListener('pointerdown', (e) => { if (!e.isPrimary || !$('#fan').hidden) return; const ui = e.target.closest('a,button,input,textarea,label,.st'); st.ptr.tx = e.clientX / W; st.ptr.ty = 1 - e.clientY / LVH; g = { x: e.clientX, y: e.clientY, lx: e.clientX, lt: e.timeStamp, v: 0, ui, k: st.scene, moved: false, dial0: dial.to, flip0: work.to, id: e.pointerId }; if (ui) return; if (st.scene === 0) { dial.v = 0; dial.d = true; dial.to = st.dial; g.dial0 = st.dial; } }, { passive: true });
addEventListener('pointermove', (e) => { if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, step = e.clientX - g.lx; st.ptr.tx = e.clientX / W; st.ptr.ty = 1 - e.clientY / LVH; st.ptr.on = 1; if (Math.hypot(dx, e.clientY - g.y) > 9) g.moved = true; g.v = lerp(g.v, step / Math.max(8, e.timeStamp - g.lt) * 16, .5); g.lx = e.clientX; g.lt = e.timeStamp; if (g.ui) return;
  if (g.k === 0 && st.p < .1) { dial.to = g.dial0 + dx / (W * .74); dial.touched = st.time; if (Math.abs(dx) > 24) hint.style.opacity = 0; }
  if (g.k === 2 && g.moved) { work.touched = true; work.d = true; work.to = cl(g.flip0 - dx / (W * .8), -.0, PROJECTS - 1); }
  if ((g.k === 3 && st.p > .8) || g.k === 4) { st.ctx.spin += step * .011; } }, { passive: true });
const up = (e) => { if (!g || e.pointerId !== g.id) return; const q = g, dx = e.clientX - q.x; g = null; st.ptr.on = 0; dial.d = false; if (q.ui) return; const cancel = e.type === 'pointercancel';
  if (q.k === 0) { dial.to = snap(st.dial + q.v * .05); if (q.moved) dial.touched = st.time; }
  if (q.k === 2) { work.d = false; const n = Math.round(q.flip0); work.to = cl(q.moved && Math.abs(dx) > 34 && !cancel ? n - Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / (W * .8))) : Math.round(work.to), 0, PROJECTS - 1); }
  if (q.k === 4 && q.moved && Math.abs(dx) > 40 && !cancel) { svc.touched = true; showSv(svc.i - Math.sign(dx)); }
  if (q.moved || cancel) return; splash(q.x, q.y);
  if (q.k === 0 && st.p < .1 && gl) { const h = gl.hit(q.x / W, 1 - q.y / LVH); if (h.chip >= 0) { buzz(14); openWork(h.chip); } else if (h.ring) { hint.style.opacity = 0; if (reprint(cl(h.th, -1.4, 1.4))) buzz([10, 40, 10]); } }
  if (q.k === 3 || q.k === 4) hop(); };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
segs.forEach((b, i) => b.addEventListener('click', () => { work.touched = true; work.to = i; })); lts.forEach((b, i) => b.addEventListener('click', () => { svc.touched = true; buzz(8); showSv(i); }));

/* ---- frame ---- */
let fN = 0, fT = 0, prev = 0, fk = -1; const outs = secs.map((s) => $$('.wks,.seg,.cr,.six,.bx,.svw,.ch', s)), fade = (i, o) => outs[i].forEach((e) => { e.style.opacity = o; e.style.pointerEvents = o < .3 ? 'none' : ''; });
function frame(now) {
  requestAnimationFrame(frame); if (D.hidden) { prev = 0; return; } const t = now / 1000, dt = prev ? Math.min(.05, t - prev) : .016; if (prev) { fN++; fT += t - prev; } prev = t; const f = dt * 60; if (fN >= 50) { if (fT / fN > .0235 && gl) gl.slower(); fN = fT = 0; }
  st.time = t; st.dt = dt; st.ctx.time = RM ? 0 : t; const sc = Math.max(0, scrollY); let k = 0; for (let i = 0; i < M.length; i++) if (sc >= M[i].top - 1) k = i;
  const nx = M[k + 1], te = nx ? cl((sc - (nx.top - VH)) / VH) : 0, p = cl((sc - M[k].top) / Math.max(1, M[k].h - VH)); Object.assign(st, { scene: k, a: k, b: te > 0 ? k + 1 : k, t: te, p }); st.ctx.px = sc;
  // dial
  if (k === 0) { if (!dial.d) { const auto = !RM && st.deal > .99 && p < .02 && t - dial.touched > 5; if (auto && t - dial.tickAt > 2.7) { dial.tickAt = t; dial.to = snap(dial.to) - STEP; } } const a0 = st.dial; st.dial += (dial.to - st.dial) * (1 - Math.pow(dial.d ? .55 : .9, f)); if (g && dial.d && Math.floor(a0 / .09) !== Math.floor(st.dial / .09)) { buzz(3); tick(Math.abs(Math.floor(st.dial / .09)) % 6, .16); }
    const o = cl(1.35 - p * 8); hc.style.opacity = o; hc.style.transform = `translateY(${(1 - o) * 36}px)`; hc.style.visibility = o < .02 ? 'hidden' : ''; if (p > .03) hint.style.opacity = 0; if (st.deck) { const h = st.deck.want; if (h !== dial.hot) { dial.hot = h; if (h >= 0 && dial.touched > t - 4) buzz(9); } }
    if (!RM && p < .03 && t - lastWave > 9 && st.deal > .99 && !g) reprint((Math.random() - .5) * 1.2); if (p > .1 && hs !== 0) reprint(0, 0); }
  // work
  if (k === 2 || (k === 1 && te > 0)) { if (k === 2 && !work.touched && !RM && te === 0) { if (!work.next) work.next = t + 1.6; if (t > work.next) { work.to = (Math.round(work.to) + 1) % PROJECTS; work.next = t + 3; } } const fl = st.ctx.flip; st.ctx.flip = Math.abs(work.to - fl) < .002 ? work.to : fl + (work.to - fl) * (1 - Math.pow(work.d ? .6 : .885, f)); showWork(Math.round(st.ctx.flip)); }
  let A = M[k].bg, B = A, bt = 0; if (k === 0) { A = hb.a; B = hb.b; bt = hb.t; if (hb.t > .3 && inkNow !== hs) { inkNow = hs; ink(hs); } } else if (k === 2) { const n = Math.min(PROJECTS - 1, Math.floor(st.ctx.flip)); A = cols[n]; B = cols[Math.min(PROJECTS - 1, n + 1)]; bt = st.ctx.flip - n; }
  if (te > 0) { A = k === 0 ? hb.b : k === 2 ? cols[Math.round(st.ctx.flip)] : A; B = k === 1 ? cols[Math.round(st.ctx.flip)] : nx.bg; bt = te; } bg.draw(A, B, bt); const cT = bt > .88 ? B : A; if (cT !== th) { th = cT; meta.content = cT; }
  if (k !== fk) { if (fk >= 0) fade(fk, 1); fk = k; } fade(k, cl(1.25 - te * 2.1));
  if (k === 3) { const n = p < .16 ? 0 : p < .42 ? 1 : 2; if (n !== seen) { if (seen >= 0) buzz(6); seen = n; six.forEach((s, i) => s.classList.toggle('on', i === n)); } }
  if (k === 4 && te === 0 && !svc.touched && !RM) { if (!svc.next) svc.next = t + 2.4; if (t > svc.next) { showSv(svc.i + 1); svc.next = t + 3; } }
  if (!(g && (k === 3 || k === 4))) { st.ctx.spin = Math.atan2(Math.sin(st.ctx.spin), Math.cos(st.ctx.spin)); if (k === 4) st.ctx.spin *= Math.pow(.88, f); else if (k !== 3) st.ctx.spin = 0; }
  const end = M[6] ? cl((sc - (M[6].top + M[6].h - VH * 2)) / (VH * .9)) : 0; st.dyEnd = lerp(-9.5, 0, ss(end)); st.openEnd = ss(end * 1.3 - .3);
  const bar = (k > 0 || p > .3) && k !== 6 && te * (k === 5) < .6; root.classList.toggle('bar', bar); root.style.setProperty('--s', cl(sc / (D.documentElement.scrollHeight - innerHeight)).toFixed(4));
  const P = st.ptr; if (!g) { P.tx = .5 + (tilt.on ? tilt.x : Math.sin(t * .6) * .32); P.ty = (k === 6 ? .26 : .62) + (tilt.on ? tilt.y : Math.sin(t * 1.1) * .1); if (k === 6) P.on = 1; } P.x = lerp(P.x, P.tx ?? .5, .14); P.y = lerp(P.y, P.ty ?? .5, .14);
  if (gl) gl.frame(st);
}

/* ---- navigation ---- */
const at = (h) => { const i = secs.findIndex((s) => '#' + s.id === h); return i < 0 ? 0 : M[i].top + (i === 1 ? VH * .42 : i === 0 ? 0 : 3); }, goTo = (h) => scrollTo({ top: at(h), behavior: RM ? 'auto' : 'smooth' });
const openWork = (i) => { work.touched = true; work.to = i; st.ctx.flip = i; showWork(i); goTo('#prace'); };
const fan = $('#fan'), fab = $('#fab'), menu = (o) => { fan.hidden = !o; fab.setAttribute('aria-expanded', o); fab.setAttribute('aria-label', o ? (EN ? 'Close' : 'Zavřít') : 'Menu'); D.body.style.overflow = o ? 'hidden' : ''; root.classList.toggle('open', o); buzz(10); if (o) riffle(); };
fab.addEventListener('click', () => menu(fan.hidden)); fan.addEventListener('click', (e) => { if (e.target === fan) menu(false); }); addEventListener('keydown', (e) => { if (e.key === 'Escape' && !fan.hidden) { menu(false); fab.focus(); } });
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); if (!fan.hidden) menu(false); const h = a.getAttribute('href'); goTo(h); const s = $(h); s.tabIndex = -1; s.focus({ preventScroll: true }); }));
let sound = false; $('#snd').addEventListener('click', (e) => { sound = !sound; setSound(sound); if (sound) riffle(); e.currentTarget.setAttribute('aria-pressed', sound); });
/* phone tilt moves the light on the paper */
const onTilt = (e) => { if (e.gamma == null) return; tilt.on = true; tilt.x = lerp(tilt.x, cl(e.gamma / 45, -.6, .6), .2); tilt.y = lerp(tilt.y, cl((45 - e.beta) / 70, -.4, .4), .2); };
if (!RM && 'DeviceOrientationEvent' in window) { if (typeof DeviceOrientationEvent.requestPermission === 'function') { const b = $('#tilt'); b.hidden = false; b.addEventListener('click', async () => { try { if (await DeviceOrientationEvent.requestPermission() === 'granted') { addEventListener('deviceorientation', onTilt); b.setAttribute('aria-pressed', true); } } catch (e) {} }); } else addEventListener('deviceorientation', onTilt); }
const cz = new Map(); $('#lang').addEventListener('click', (e) => { EN = !EN; root.lang = EN ? 'en' : 'cs'; e.currentTarget.textContent = EN ? 'CZ' : 'EN'; $$('[data-en]').forEach((el) => { if (!cz.has(el)) cz.set(el, el.textContent); el.textContent = EN ? el.dataset.en : cz.get(el); }); $('#text').placeholder = EN ? 'For example a tea box, 5,000 pieces, by spring.' : 'Třeba obal na čaj, 5 000 kusů, na jaro.'; measure(); });
addEventListener('focusin', (e) => root.classList.toggle('typing', e.target.matches('#form input:not([type=radio]),textarea'))); addEventListener('focusout', () => root.classList.remove('typing')); $$('.chips input').forEach((i) => i.addEventListener('change', () => { buzz(8); tick(2, .3); }));
$('#form').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target, bad = ['jmeno', 'mail', 'text'].filter((n) => { const i = f.elements[n], ok = i.checkValidity() && i.value.trim(); i.setAttribute('aria-invalid', !ok); return !ok; }), err = $('#err');
  if (bad.length) { const m = { jmeno: ['Doplňte jméno.', 'Add your name.'], mail: ['Zkontrolujte e-mail, třeba jan@firma.cz.', 'Check the e-mail address, e.g. jan@firma.cz.'], text: ['Napište pár slov o zakázce.', 'Write a few words about the job.'] }; err.textContent = bad.map((b) => m[b][EN ? 1 : 0]).join(' '); buzz([20, 40, 20]); f.elements[bad[0]].focus(); return; }
  err.textContent = ''; riffle(); const v = (n) => f.elements[n].value.trim(); location.href = `mailto:marie@eskira.cz?subject=${encodeURIComponent('Poptávka: ' + v('co'))}&body=${encodeURIComponent(`${v('text')}\n\n${v('jmeno')}\n${v('mail')}`)}`; });
const io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .4 }); $$('.rv').forEach((e) => io.observe(e));

(async () => {
  await Promise.race([Promise.all(['850 40px Anybody', '900 40px Anybody', '800 40px Outfit', '600 40px "Instrument Sans"', '700 40px "Instrument Sans"'].map((f) => D.fonts.load(f, 'ESKIRA Žluťoučký kůň'))), new Promise((r) => setTimeout(r, 3000))]);
  scrollTo(0, 0); measure(); if (gl) await gl.init(window.ROWS, window.CHIPS, (p) => root.style.setProperty('--p', p.toFixed(2))); segs[0].classList.add('on');
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; measure(); }); new ResizeObserver(() => { const d = D.body.offsetHeight; if (Math.abs(d - (measure.d || 0)) > 2) { measure.d = d; M = secs.map((s) => ({ top: s.getBoundingClientRect().top + scrollY, h: s.offsetHeight, bg: s.dataset.bg })); } }).observe(D.body);
  stickers($('.stk'), () => { buzz(8); tick(2, .25); }, '../img/', .235); root.classList.add('ready'); lastWave = performance.now() / 1000 - 5.4; requestAnimationFrame(frame);
  if (RM) st.deal = 1; else { gsap.to(st, { deal: 1, duration: 1.9, ease: 'power3.out', onStart: () => { riffle(); setTimeout(riffle, 200); } }); gsap.from('.hc .w', { yPercent: 115, duration: 1, ease: 'power4.out', stagger: .1, delay: .35 }); gsap.from('.hc > p', { y: 22, opacity: 0, duration: .6, delay: .75 }); }
  if (location.hash && $(location.hash)) goTo(location.hash); window.__e = { st, reprint, work, svc, dial, gl, M: () => M };
})();
