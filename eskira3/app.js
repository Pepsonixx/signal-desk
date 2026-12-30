(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const calm = root.classList.contains('calm'), buzz = (n) => { try { navigator.vibrate?.(n); } catch (e) {} };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), io = (t) => t * t * (3 - 2 * t), out = (t) => 1 - (1 - t) ** 3, sgn = Math.sign;
  const deskQ = matchMedia('(min-width:900px) and (orientation:landscape)'), phone = !deskQ.matches; deskQ.addEventListener('change', () => location.reload());

  /* the scene colour lives on the page itself: Safari paints its bars from it */
  const meta = $('meta[name=theme-color]'); let page = '', metaT = 0; const setPage = (c) => { if (c === page) return; page = c; if (phone) { $('.hero').style.background = c; return; } root.style.backgroundColor = document.body.style.backgroundColor = c; if (!metaT) metaT = setTimeout(() => { metaT = 0; meta.content = page; }, 70); };

  /* the swatch book: it reprints itself every 12 seconds, or when you tap it */
  const A = [
    { bg: '#F2AE2E', ink: '#0B1D3A', bt: '#ffffff', ac: ['#7AD3F7', '#FFF1CF'], src: 'img/a1.webp', s: 'img/m/a1.webp' },
    { bg: '#C4162E', ink: '#ffffff', bt: '#C4162E', ac: ['#F06A2A', '#8E0F22'], src: 'img/a2.webp', s: 'img/m/a2.webp' },
    { bg: '#0062AE', ink: '#ffffff', bt: '#0062AE', ac: ['#0B1D3A', '#00A3DA'], src: 'img/a3.webp', s: 'img/m/a3.webp' }];
  const show = $('.show'), fan = $('.fan'), S = $$('.s'), hero = $('.hero'), riv = $('.riv'), src = (a) => (phone ? a.s : a.src); let ground = $('.ground'), now = 0, shown = 0, turn = 0, busy = false, ink = '', ink2 = '', inHero = true, rolled = 0;
  const setInk = (c) => { if (c !== ink) { ink = c; root.style.setProperty('--ink', c); } }, setInk2 = (c) => { if (c !== ink2) { ink2 = c; root.style.setProperty('--ink2', c); } };
  const load = (n) => A[n].ok || (A[n].ok = (() => { const i = new Image(); i.src = src(A[n]); return i.decode().catch(() => {}); })()); A[0].ok = Promise.resolve();
  async function reprint(from = 0, step = 1) {
    if (busy) return; busy = true; const n = (now + step + A.length) % A.length, a = A[n]; await load(n); turn += step;
    S.forEach((s, i) => { const f = $(turn % 2 ? '.fb img' : '.fa img', s); f.removeAttribute('srcset'); f.src = src(a); s.style.setProperty('--d', Math.abs(i - from)); s.style.setProperty('--y', turn * 180 + 'deg'); }); riv.style.setProperty('--rv', turn * 90 + 'deg');
    /* three rings of colour run out from the rivet: two inks, then the new page */
    const h = hero.getBoundingClientRect(), r = riv.getBoundingClientRect(), x = r.left - h.left + r.width / 2, y = r.top - h.top + r.height / 2, z = Math.hypot(Math.max(x, h.width - x), Math.max(y, h.height - y)) / 47; ground.style.cssText = `left:${x}px;top:${y}px`;
    ground.innerHTML = [...a.ac, a.bg].map((c, k) => `<i style="background:${c};--k:${k}"></i>`).join(''); void ground.offsetWidth; ground.classList.add('run'); for (const i of ground.children) i.style.transform = `scale(${z})`; now = n;
    setTimeout(() => { root.style.setProperty('--bt', a.bt); if (inHero) { setInk(a.ink); ink2 = ''; setInk2(a.ink); } }, calm ? 0 : 420);
    setTimeout(() => { shown = n; if (inHero) setPage(a.bg); const g = document.createElement('div'); g.className = 'ground'; g.setAttribute('aria-hidden', 'true'); ground.replaceWith(g); ground = g; busy = false; load((n + 1) % A.length); }, calm ? 60 : 1240);
  }
  let clock = 0; const tick = () => { clearTimeout(clock); if (!calm) clock = setTimeout(() => { if (!document.hidden && scrollY < innerHeight * .4) reprint(0); tick(); }, 12000); }; tick(); addEventListener('load', () => setTimeout(() => load(1), 600));
  let spv = 0, hot = -1; const sp0 = () => spv || (spv = parseFloat(getComputedStyle(show).getPropertyValue('--sp0')));
  const part = (k) => { if (rolled > .02) k = -1; if (k === hot) return; if (k >= 0 && hot >= 0) buzz(4); hot = k; S.forEach((s, i) => { const d = i - k; s.style.setProperty('--p', k < 0 || !d ? '0deg' : sgn(d) * 5.2 / Math.abs(d) + 'deg'); s.style.setProperty('--u', i === k ? '-5.5%' : '0px'); }); };
  const which = (e) => { const r = riv.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = r.top + r.height / 2 - e.clientY; return dy < 0 ? -1 : cl(Math.round(Math.atan2(dx, dy) * 57.3 / sp0() + 2.5), 0, 5); };
  let fx = null, swiped = false; fan.addEventListener('pointermove', (e) => part(which(e))); fan.addEventListener('pointerdown', (e) => { fx = e.clientX; swiped = false; part(which(e)); }); for (const n of ['pointerleave', 'pointerup', 'pointercancel']) fan.addEventListener(n, (e) => { if (n === 'pointerup' && fx !== null && Math.abs(e.clientX - fx) > 24) { swiped = true; const d = e.clientX - fx; reprint(d < 0 ? 5 : 0, d < 0 ? 1 : -1); tick(); } fx = null; if (n !== 'pointerup' || e.pointerType !== 'mouse') part(-1); });
  fan.addEventListener('click', (e) => { if (swiped) return; buzz(9); reprint(e.detail ? Math.max(0, which(e)) : 0); tick(); });
  requestAnimationFrame(() => requestAnimationFrame(() => fan.style.setProperty('--o', 1)));
  let taps = 0, tt; $('.logo').addEventListener('click', () => { clearTimeout(tt); tt = setTimeout(() => { taps = 0; }, 1500); if (++taps < 6) return; taps = 0; buzz([10, 40, 10, 40, 10]); S.forEach((s, i) => { s.style.transitionDelay = i * 60 + 'ms'; s.style.setProperty('--p', '360deg'); setTimeout(() => { s.style.transition = 'none'; s.style.setProperty('--p', '0deg'); void s.offsetWidth; s.style.transition = s.style.transitionDelay = ''; }, 1700); }); });

  /* copy the address: the button turns into a tick */
  const mail = $('.mail'); mail.addEventListener('click', async () => { try { await navigator.clipboard.writeText(mail.dataset.m); } catch (e) { location.href = 'mailto:' + mail.dataset.m; return; } mail.classList.add('ok'); $('#say').textContent = 'Adresa je zkopírovaná.'; buzz(12); setTimeout(() => { mail.classList.remove('ok'); $('#say').textContent = ''; }, 1800); });
  const title = document.title, fav = $('#fav'); document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'Bez vás je to černobílé' : title; fav.href = document.hidden ? 'favicon-away.svg' : 'favicon.svg'; });
  const hio = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); hio.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.hw,.rv').forEach((h) => hio.observe(h));
  /* the enquiry writes itself into an e-mail */
  const ask = $('.ask'); ask.addEventListener('submit', (e) => { e.preventDefault(); const d = new FormData(ask), co = d.getAll('co'), t = (d.get('t') || '').trim(); buzz(9); location.href = 'mailto:marie@eskira.cz?subject=' + encodeURIComponent('Poptávka' + (co.length ? ': ' + co.join(', ') : '')) + '&body=' + encodeURIComponent('Dobrý den,\n\n' + (co.length ? 'potřebuji: ' + co.join(', ') + '\n' : '') + (t ? t + '\n' : '') + '\nDěkuji'); });
  document.addEventListener('touchstart', () => {}, { passive: true });
  const maps = /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? 'https://maps.apple.com/?q=ESKIRA&address=' + encodeURIComponent('Mirovická 1712/5, 182 00 Praha 8') : $('#map').href; $('#map').href = maps; $$('.mapl').forEach((a) => { a.href = maps; });

  /* the tape: scrolling pulls it faster, a hand on it stops it */
  if (!calm) { const T = $$('.tape').map((el, i) => { const tr = $('.tr', el), an = tr.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-50%,0,0)' }], { duration: 1, iterations: Infinity }); an.pause(); return { el, tr, an, dir: i ? -1 : 1, hold: false, r: 0 }; });
    let on = false, v = 0, ly = scrollY, lt = 0, sd = 1, run = false; const fit = () => T.forEach((t) => { const d = t.tr.scrollWidth / 2 / (phone ? .045 : .075), p = t.an.effect.getComputedTiming().progress || 0; t.an.effect.updateTiming({ duration: d }); t.an.currentTime = d * (4000 + p); });
    const step = (t) => { const dt = Math.min(60, t - lt || 16); lt = t; const y = scrollY, nv = (y - ly) / dt; ly = y; v += (nv - v) * .16; if (Math.abs(nv) > .05) sd = sgn(nv); let calmd = Math.abs(v) < .01; for (const k of T) { const g = k.hold ? 0 : k.dir * sd * (1 + Math.min(9, Math.abs(v) * 5)); k.r += (g - k.r) * (k.hold ? .2 : .1); if (Math.abs(g - k.r) < .01) k.r = g; else calmd = false; k.an.updatePlaybackRate ? k.an.updatePlaybackRate(k.r) : (k.an.playbackRate = k.r); } if (on && !calmd) requestAnimationFrame(step); else run = false; };
    const go = () => { if (on && !run) { run = true; lt = performance.now(); ly = scrollY; requestAnimationFrame(step); } }; new IntersectionObserver((l) => { on = l[0].isIntersecting; T.forEach((t) => (on ? t.an.play() : t.an.pause())); go(); }).observe($('.cli')); addEventListener('scroll', go, { passive: true });
    T.forEach((t) => { const h = (b) => () => { t.hold = b; go(); }; t.el.addEventListener('pointerenter', h(true)); for (const n of ['pointerleave', 'pointercancel']) t.el.addEventListener(n, h(false)); t.el.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') h(false)(); }); }); fit(); document.fonts?.ready.then(fit); addEventListener('resize', fit); }

  if (phone) return mobile();

  /* the box */
  const cw = $('#cube'), cube = $('.cube'); let cy = 0, cv = 0, cid = null, lx = 0; const drawCube = (p) => { cube.style.transform = `rotateX(${-13 + cl(p, -1, 1) * 10}deg) rotateY(${-32 + cl(p, -1.2, 1.2) * 190 + cy}deg)`; };
  cw.addEventListener('pointerdown', (e) => { e.stopPropagation(); cid = e.pointerId; lx = e.clientX; cv = 0; cw.setPointerCapture(cid); }); cw.addEventListener('pointermove', (e) => { if (e.pointerId !== cid) return; const d = (e.clientX - lx) * .55; lx = e.clientX; cv = cv * .4 + d * .6; cy += d; wake(); }); for (const n of ['pointerup', 'pointercancel']) cw.addEventListener(n, () => { cid = null; wake(); });
  if (calm) { drawCube(0); window.__still = 1; function wake() { drawCube(0); } return; }

  /* ------------------------------------------------ scroll scenes */
  const pin = $('.pin'), wheel = $('.wheel'), h1 = $$('.hero h1 span'), un = $$('.un'), serv = $('.serv'), SW = $$('.sw'), cli = $('.cli'), con = $('.con'), cg = $('.cg'), end = $('.end'), chips = $('.chips'), CH = $$('.chips button'), dock = $('.dock');
  const L = $$('.sl').map((el, i) => ({ el, i, gr: $('.gr', el), h: $('h3', el), ob: $('.ob', el), cap: $('.cap', el), ink: el.dataset.ink, pale: el.dataset.pale, bg: getComputedStyle(el).getPropertyValue('--bg').trim(), pg: $('.mag', el) && [$('.pl', el), $('.pr', el)], on: false, ly: $$('.ly', el).map((n) => { const [d, y, r] = n.dataset.m.split(',').map(Number); return { n, d, y, r }; }) }));
  const N = L.length; let desk, W, H, sv, HL, ST, TL, top0, sTop, cTop, cH, kTop, kH, eTop, R, lenis = null;
  function size() {
    desk = deskQ.matches; W = root.clientWidth; spv = 0; root.classList.toggle('deck', !desk); const t = document.createElement('i'); t.style.cssText = 'position:absolute;height:100svh;visibility:hidden'; document.body.append(t); sv = t.offsetHeight; t.style.height = '100lvh'; H = t.offsetHeight; t.remove();
    HL = desk ? 980 : sv * .95; ST = desk ? 780 : sv * .62; TL = HL + (N - 1) * ST + (desk ? 260 : sv * .3); show.style.height = TL + H + 'px'; serv.style.height = 5 * (desk ? 430 : sv * .48) + (desk ? 300 : sv * .3) + H + 'px';
    $$('.snap').forEach((n) => n.remove()); if (!desk) for (let i = -1; i < N; i++) { const n = document.createElement('i'); n.className = 'snap'; n.style.top = (i < 0 ? 0 : HL + i * ST) + 'px'; show.append(n); }
    const y = scrollY, at = (e) => e.getBoundingClientRect().top + y; top0 = at(show); sTop = at(serv); cTop = at(cli); cH = cli.offsetHeight; kTop = at(con); kH = con.offsetHeight; eTop = at(end); R = fan.offsetHeight / 1.13; const r0 = wheel.offsetTop + fan.offsetHeight * .885; wheel._d = H; wheel._cy = r0; for (const l of L) { l.el.style.cssText += ''; for (const e of [l.el, l.gr, l.ob, l.cap, l.h]) e.style.transform = ''; l.ob.style.visibility = ''; l.k = ''; } wheel.style.transformOrigin = `50% ${(R / (R * 1.13)) * 100}%`; wake();
  }
  const setCur = (c) => { if (c === cur) return; cur = c; chips.classList.toggle('on', c >= 0); CH.forEach((b, i) => { b.classList.toggle('dn', i <= c); i === c ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); };
  const see = (l, v) => { if (l.on !== v) { l.on = v; l.el.classList.toggle('on', v); if (v) for (const n of $$('img[loading=lazy]', l.el)) n.loading = 'eager'; } };
  const warm = (i) => { const l = L[i]; if (l && !l.w) { l.w = 1; for (const n of $$('img[loading=lazy]', l.el)) n.loading = 'eager'; } };
  let sx = 0, sd = null, sy0 = 0, pulse = 0, pv = 0, mx = 0, my = 0, tx = 0, ty = 0, vel = 0, last = scrollY, cur = -2, phase = '';
  const flat = (p) => sgn(p) * Math.max(0, Math.abs(p) - .05) / .95;
  function layers(l, q, w, h, k) { for (const a of l.ly) a.n.style.transform = `translate3d(${(q * a.d * w - mx * a.d * 60 * k).toFixed(1)}px,${(Math.abs(q) * a.y * h - my * a.d * 40 * k).toFixed(1)}px,0) rotate(${(q * a.r + pulse * a.r * .5).toFixed(2)}deg) scale(${(1 + pulse * a.d * .5).toFixed(3)})`; if (l.pg) { const o = cl(Math.abs(q) * 1.25) * 82; l.pg[0].style.transform = `rotateY(${o}deg)`; l.pg[1].style.transform = `rotateY(${-o}deg)`; } if (l.i === 0) drawCube(q); }

  function frame() {
    const y = scrollY, dv = y - last; last = y; vel += (cl(dv, -90, 90) - vel) * .18; mx += (tx - mx) * .09; my += (ty - my) * .09; if (sd === null) { sx *= .82; if (Math.abs(sx) < .3) sx = 0; } pv += -pulse * .16; pv *= .8; pulse += pv; if (Math.abs(pulse) + Math.abs(pv) < .002) pulse = pv = 0; if (cid === null && cv) { cv *= .95; cy += cv; if (Math.abs(cv) < .05) cv = 0; }
    /* 1. the fan opens into a wheel and rolls away */
    const s = y - top0;
    if (s < TL + H) {
      const a = cl(s / HL), op = io(cl(a / .55)), t = cl((a - .38) / .62); rolled = a;
      fan.classList.toggle('scrub', a > .004); if (a > .004 && hot >= 0) part(-1);
      const vis = a < 1 ? 'visible' : 'hidden'; if (hero._v !== vis) { hero._v = vis; for (const e of [wheel, h1[0].parentNode, ...un]) e.style.visibility = vis; }
      if (a < 1) {
        fan.style.setProperty('--sp1', sp0() + (60 - sp0()) * op + 'deg'); const te = t * t * (1.6 - .6 * t), dir = desk ? -1 : 1, dist = (W / 2 + R * 1.25) * te, z = desk ? 1 + op * .28 : 1 - op * .24;
        wheel.style.transform = `translate3d(${dir * dist}px,${(sv * .5 - wheel._cy) * op}px,0) rotate(${dir * dist / (R * z) * 57.3 + op * dir * 40}deg) scale(${z})`;
        const hx = io(cl(a / .5)) * W; h1[0].style.transform = `translate3d(${-hx}px,0,0)`; h1[1].style.transform = `translate3d(${hx}px,0,0)`; un.forEach((e, i) => { e.style.transform = `translate3d(${i || desk ? 0 : -hx * .8}px,${i || desk ? a * sv * .9 : 0}px,0)`; });
      }
      /* 2. the portfolio */
      const u = cl((s - HL) / ST, 0, N - 1), f = u - Math.floor(u);
      if (desk) {
        const v = a < 1 ? t * t * (1.5 - .5 * t) - 1 : Math.floor(u) + f - Math.sin(6.2832 * f) / 6.2832 * .72, sk = cl(vel * .05, -4, 4);
        for (const l of L) { const p = l.i - v, on = Math.abs(p) < 1.42 && v > -1; see(l, on); if (!on) continue; warm(l.i + 1); const q = flat(p), b = p > 0 ? p * (W + H * .54) : p * W * .42, ox = p * W; l.gr.style.transform = `translate3d(${b}px,0,0)`; l.gr.style.zIndex = l.i + 1; l.h.style.transform = `translate3d(${(p > 0 ? q * W * -.3 : q * W * .1) - mx * -14}px,0,0) skewX(${-sk}deg)`; l.ob.style.transform = `translate3d(${ox}px,0,0)`; layers(l, q, W, H, 1); l.cap.style.transform = `translate3d(${ox * 1.25}px,0,0)`; l.cap.style.opacity = cl(1.5 - Math.abs(p) * 3.4); }
        setCur(Math.round(v));
        const li = Math.floor(v + .1), ri = Math.floor(v + .72), get = (i) => (i < 0 ? A[now] : L[Math.min(i, N - 1)]); inHero = li < 0; setInk(get(li).ink); setPage(v < -.01 ? A[shown].bg : L[Math.min(Math.floor(v + .02), N - 1)].bg); setInk2(get(ri).ink);
      }
    }
    if (s >= TL + H) setPage(y + H * .5 > kTop ? '#0062ae' : '#ffffff');
    const dk = !desk && s > HL * .55 && y + H * .7 < kTop; if (dock._v !== dk) { dock._v = dk; dock.classList.toggle('on', dk); }
    /* 3. services swing in on the rivet */
    const b = y - sTop; if (b > -H && b < serv.offsetHeight) { const g = cl(b / (desk ? 430 : sv * .48), -1, 5); for (let i = 0; i < 6; i++) { const d = i - g, e = i === 0 ? cl((b + H * .75) / (H * .75)) : cl(1 - d), on = e > 0; if (SW[i]._o !== on) { SW[i]._o = on; SW[i].classList.toggle('on', on); } if (on) SW[i].style.transform = `rotate(${(1 - out(e)) * 96 - cl(g - i, 0, 5) * (desk ? 6.5 : 2.6)}deg)`; } }
    /* 5. a drop of blue floods the page, the fan opens again */
    if (y + H > kTop - 10) { const k = io(cl((y + H - kTop) / (H * .62))); cg.style.transform = `scale(${k * Math.hypot(W / 2, kH) / 48})`; const e = cl((y + H - eTop) / (end.offsetHeight * .98)); end.style.setProperty('--es', 1.5 + 17 * out(e) + 'deg'); }
    return Math.abs(dv) > .1 || Math.abs(vel) > .08 || Math.abs(tx - mx) + Math.abs(ty - my) > .004 || cv || sx || pulse || pv;
  }
  let run = false, idle = 0; function loop() { if (frame()) idle = 0; else idle++; if (idle < 6) requestAnimationFrame(loop); else run = false; } function wake() { idle = 0; if (!run) { run = true; requestAnimationFrame(loop); } }
  addEventListener('scroll', wake, { passive: true }); let ow = 0; const rs = () => { if (innerWidth !== ow || deskQ.matches) { ow = innerWidth; size(); } }; addEventListener('resize', rs); rs(); document.fonts?.ready.then(size); addEventListener('load', () => { size(); warm(0); warm(1); });
  /* depth follows the mouse, or the tilt of the phone where that is allowed without asking */
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (fine) addEventListener('pointermove', (e) => { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; wake(); }, { passive: true });
  else if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) { let g0 = null, b0 = 0; addEventListener('deviceorientation', (e) => { if (e.gamma === null) return; if (g0 === null) { g0 = e.gamma; b0 = e.beta; } g0 += (e.gamma - g0) * .01; b0 += (e.beta - b0) * .01; const nx = cl((e.gamma - g0) / 16, -1, 1), ny = cl((e.beta - b0) / 16, -1, 1); if (Math.abs(nx - tx) + Math.abs(ny - ty) > .05 && scrollY < sTop) { tx = nx; ty = ny; wake(); } }); }
  /* go to a project: colour chips, arrow keys, drag */
  const go = (y, now) => (lenis ? lenis.scrollTo(y, now ? { immediate: true } : { duration: 1.3 }) : scrollTo({ top: y, behavior: now ? 'instant' : 'smooth' })), toCard = (i) => go(i < 0 ? 0 : top0 + HL + cl(i, 0, N - 1) * ST);
  CH.forEach((b, i) => b.addEventListener('click', () => toCard(i)));
  addEventListener('keydown', (e) => { if (!desk || scrollY > TL + 40 || !/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault(); toCard(cur + (e.key === 'ArrowRight' ? 1 : -1)); });
  let dx = null, dvx = 0, dt = 0; pin.addEventListener('pointerdown', (e) => { if (!desk || e.pointerType !== 'mouse' || e.button || e.target.closest('a,button')) return; dx = e.clientX; dvx = 0; dt = scrollY; }); addEventListener('pointermove', (e) => { if (dx === null) return; const d = e.clientX - dx; dx = e.clientX; dvx = dvx * .5 + d * .5; pin.classList.add('drag'); dt = cl(dt - d * ST / W * 1.25, 0, top0 + TL); go(dt, true); }); addEventListener('pointerup', () => { if (dx === null) return; dx = null; pin.classList.remove('drag'); if (Math.abs(dvx) > 2) go(cl(dt - dvx * 16, 0, top0 + TL)); });
  pin.addEventListener('pointerdown', (e) => { if (desk || cur < 0 || e.target.closest('a,button')) return; sd = e.clientX; sy0 = e.clientY; }); pin.addEventListener('pointermove', (e) => { if (sd === null) return; const d = e.clientX - sd; if (Math.abs(d) > 8) { sx = d; wake(); } });
  pin.addEventListener('pointerup', (e) => { if (sd === null) return; const d = e.clientX - sd, v = e.clientY - sy0; sd = null; if (Math.abs(d) > 44 && Math.abs(d) > Math.abs(v) * 1.3) { toCard(cl(cur + (d < 0 ? 1 : -1), 0, N - 1)); buzz(6); } else if (Math.abs(d) < 8 && Math.abs(v) < 8) { pv = .34; buzz(6); } wake(); }); pin.addEventListener('pointercancel', () => { sd = null; wake(); });
  pin.addEventListener('dragstart', (e) => e.preventDefault());
  SW.forEach((s, i) => s.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) go(sTop + i * (desk ? 430 : sv * .48)); }));
  if (fine) { const tag = $('.tag'); let gx = 0, gy = 0, px = 0, py = 0, on = false, word = '', go2 = false; const step = () => { gx += (px - gx) * .22; gy += (py - gy) * .22; tag.style.transform = `translate3d(${gx + 20}px,${gy + 22}px,0)`; if (on || Math.abs(px - gx) + Math.abs(py - gy) > .5) requestAnimationFrame(step); else go2 = false; };
    const what = (e) => (!e.closest('.show') || e.closest('header,.chips,.btn') ? '' : e.closest('.fan') ? (rolled < .02 ? 'Přetisknout' : '') : e.closest('#cube') ? 'Otočit' : cur >= 0 ? 'Táhnout' : ''); const at = (e) => { px = e.clientX; py = e.clientY; const w = e.pointerType === 'mouse' && e.target.closest ? what(e.target) : ''; if (w && !on) { gx = px; gy = py; } on = !!w && desk; tag.classList.toggle('on', on); if (w && w !== word) { word = w; tag.textContent = w; } if (on && !go2) { go2 = true; requestAnimationFrame(step); } }; addEventListener('pointermove', at, { passive: true }); addEventListener('scroll', () => { const n = document.elementFromPoint(px, py); if (n && on) at({ clientX: px, clientY: py, pointerType: 'mouse', target: n }); }, { passive: true }); root.addEventListener('pointerleave', () => { on = false; tag.classList.remove('on'); }); }
  if (fine) import('./lenis.js').then((m) => { lenis = new m.default({ lerp: .11, anchors: true }); root.style.scrollBehavior = 'auto'; const r = (t) => { lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); }).catch(() => {});

  /* ------------------------------------------------ phone: nothing here follows the scroll frame by frame */
  function mobile() {
    const sec = $('.mw'), track = $('.mt'), C = $$('.mc'), G = $$('.mg i'), pz = $('.mpz'), con = $('.con'), N = C.length, half = N / 2; let i = 0, w = 1;
    $('.cg').remove(); con.style.background = '#0062AE'; $('.end').style.setProperty('--es', '4deg'); sec.classList.add('live', 'held');
    const warm = (k) => { const c = C[(k + N) % N]; if (!c.w) { c.w = 1; $$('img[loading=lazy]', c).forEach((n) => { n.loading = 'eager'; n.decode?.().catch(() => {}); }); } };
    const rel = (k) => ((k - i + N + half) % N + N) % N - half;
    /* only the shown job and its two neighbours exist on screen */
    const lay = (d = 0, move = true) => C.forEach((c, k) => { const r = rel(k), v = Math.abs(r) <= 1; c.classList.toggle('m', move && v && c.r !== undefined && Math.abs(c.r) <= 1 && Math.abs(r - c.r) <= 1); c.classList.toggle('v', v); c.style.transform = v ? `translate3d(${r * w + d}px,0,0)` : ''; c.r = r; });
    const go = (k) => { i = (k + N) % N; lay(); C.forEach((c, n) => { c.classList.toggle('on', n === i); c.inert = n !== i; }); G.forEach((g, n) => { g.className = n < i ? 'd' : ''; }); void G[i].offsetWidth; G[i].className = 'n'; sec.style.setProperty('--mfg', getComputedStyle(C[i]).getPropertyValue('--fg')); warm(i); warm(i + 1); warm(i - 1); };
    /* it moves on after 3.6 s, waits while touched, hidden, out of view or stopped */
    const why = new Set(['away']), hold = (n, b) => { b ? why.add(n) : why.delete(n); sec.classList.toggle('held', why.size > 0); };
    sec.addEventListener('animationend', (e) => { if (e.animationName === 'fill') go(i + 1); });
    new IntersectionObserver((l) => hold('away', l[l.length - 1].intersectionRatio < .6), { threshold: [0, .6, 1] }).observe(sec); document.addEventListener('visibilitychange', () => hold('tab', document.hidden));
    pz.addEventListener('click', () => { const b = pz.getAttribute('aria-pressed') !== 'true'; pz.setAttribute('aria-pressed', b); pz.setAttribute('aria-label', b ? 'Spustit posouvání' : 'Zastavit posouvání'); hold('stop', b); buzz(5); });
    const size = () => { w = sec.clientWidth; lay(0, false); }; size(); go(0); addEventListener('resize', size); addEventListener('load', () => { warm(0); warm(1); warm(2); });
    /* tap right or left, or swipe: any sideways move at all lands on the next one */
    let x0 = null, y0 = 0, t0 = 0, d = 0, side = false; track.addEventListener('pointerdown', (e) => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; d = 0; side = false; hold('hand', true); });
    track.addEventListener('pointermove', (e) => { if (x0 === null) return; d = e.clientX - x0; if (!side) { if (Math.abs(d) < 5 || Math.abs(d) < Math.abs(e.clientY - y0)) return; side = true; try { track.setPointerCapture(e.pointerId); } catch (x) {} } lay(d, false); });
    const drop = (e) => { if (x0 === null) return; const tap = e.type === 'pointerup' && !side && Math.hypot(e.clientX - x0, e.clientY - y0) < 9 && e.timeStamp - t0 < 350; x0 = null; hold('hand', false); if (side) { void track.offsetWidth; go(i + (d < 0 ? 1 : -1)); buzz(6); } else if (tap) { go(i + (e.clientX > w * .34 ? 1 : -1)); buzz(6); } side = false; }; track.addEventListener('pointerup', drop); track.addEventListener('pointercancel', drop); track.addEventListener('dragstart', (e) => e.preventDefault()); track.addEventListener('contextmenu', (e) => e.preventDefault());
    $('.mprev').addEventListener('click', () => { go(i - 1); buzz(6); }); $('.mnext').addEventListener('click', () => { go(i + 1); buzz(6); }); sec.addEventListener('keydown', (e) => { if (/Arrow(Left|Right)/.test(e.key)) go(i + (e.key === 'ArrowRight' ? 1 : -1)); }); sec.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) hold('focus', true); }); sec.addEventListener('focusout', () => hold('focus', false));
    /* services */
    const B = $$('.macc button'); B[0].closest('li').querySelector('.mp').classList.add('open'); B.forEach((b) => b.addEventListener('click', () => { const was = b.getAttribute('aria-expanded') === 'true'; B.forEach((o) => { const v = o === b && !was; o.setAttribute('aria-expanded', v); o.closest('li').querySelector('.mp').classList.toggle('open', v); }); buzz(5); }));
    /* sheet from the bottom */
    const sh = $('.sheet'), sb = $('.sb'), work = $('.s-work'); const close = () => { if (!sh.open) return; sh.classList.remove('up'); sb.style.transform = ''; setTimeout(() => { sh.close(); hold('sheet', false); }, 280); };
    $('.mdet').addEventListener('click', () => { const c = C[i]; $('h3', work).textContent = c.dataset.n; $('.who', work).textContent = c.dataset.w; $('.tx', work).textContent = c.dataset.t; $('.btn', work).href = 'mailto:marie@eskira.cz?subject=' + encodeURIComponent('Něco jako ' + c.dataset.n); hold('sheet', true); sh.showModal(); requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('up'))); buzz(8); });
    $('.sx').addEventListener('click', close); sh.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); sh.addEventListener('click', (e) => { if (e.target === sh) close(); });
    let sy = null, st = 0; sb.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button')) return; sy = e.clientY; st = e.timeStamp; sb.setPointerCapture(e.pointerId); }); sb.addEventListener('pointermove', (e) => { if (sy === null) return; sb.classList.add('drag'); sb.style.transform = `translateY(${Math.max(0, e.clientY - sy)}px)`; }); const let2 = (e) => { if (sy === null) return; const m = e.clientY - sy, q = m / Math.max(1, e.timeStamp - st); sy = null; sb.classList.remove('drag'); if (m > 90 || q > .5) close(); else sb.style.transform = ''; }; sb.addEventListener('pointerup', let2); sb.addEventListener('pointercancel', let2);
    /* the bar below shows where you are; the line above how far */
    const D = $$('.dock a[href^="#"]').map((a) => [a, $(a.getAttribute('href'))]), at = new IntersectionObserver((l) => l.forEach((x) => { const a = D.find((q) => q[1] === x.target)[0]; x.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -54% 0px' }); D.forEach((q) => at.observe(q[1]));
    const bar = $('.bar'); let q = false, H = 1; const meas = () => { H = Math.max(1, root.scrollHeight - innerHeight); }; meas(); addEventListener('load', meas); addEventListener('resize', meas); setTimeout(meas, 1500);
    addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; bar.style.setProperty('--pg', cl(scrollY / H).toFixed(4)); }); } }, { passive: true });
    new IntersectionObserver((l) => $('.end').style.setProperty('--es', l[0].isIntersecting ? '18.5deg' : '4deg'), { threshold: .35 }).observe($('.end'));
  }
})();
