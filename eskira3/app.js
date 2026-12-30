(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const calm = root.classList.contains('calm'), buzz = (n) => { try { navigator.vibrate?.(n); } catch (e) {} };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), io = (t) => t * t * (3 - 2 * t), out = (t) => 1 - (1 - t) ** 3, sgn = Math.sign;

  /* the swatch book: a tap reprints it */
  const A = [{ bg: '#F2AE2E', ink: '#0B1D3A', bt: '#ffffff' }, { bg: '#F2AE2E', ink: '#0B1D3A', bt: '#ffffff', src: 'img/a1.webp' }, { bg: '#C4162E', ink: '#ffffff', bt: '#C4162E', src: 'img/a2.webp' }, { bg: '#0062AE', ink: '#ffffff', bt: '#0062AE', src: 'img/a3.webp' }];
  const fan = $('.fan'), S = $$('.s'), hero = $('.hero'), meta = $('meta[name=theme-color]'), riv = $('.riv'); let ground = $('.ground'), now = 0, shown = 0, turn = 0, busy = false, touched = false, ink = '';
  const paint = (f, a) => { f.classList.toggle('blue', !a.src); if (a.src) $('img', f).src = a.src; };
  S.forEach((s) => paint($('.fa', s), A[0]));
  const ready = A.map((a) => { if (!a.src) return Promise.resolve(); const i = new Image(); i.src = a.src; return i.decode().catch(() => {}); });
  const setInk = (c) => { if (c !== ink) { ink = c; root.style.setProperty('--ink', c); } };
  /* the scene colour lives on the page itself: Safari paints its bars and the overscroll from it. It follows the scroll, never a timer, so it is final whenever the finger stops. */
  let page = '', metaT = 0; const setPage = (c) => { if (c === page) return; page = c; root.style.backgroundColor = document.body.style.backgroundColor = c; if (!metaT) metaT = setTimeout(() => { metaT = 0; meta.content = page; }, 70); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const x = rgb(a), y = rgb(b), q = Math.round(t * 24) / 24; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * q).toString(16).padStart(2, '0')).join(''); };
  let ink2 = ''; const setInk2 = (c) => { if (c !== ink2) { ink2 = c; root.style.setProperty('--ink2', c); } };
  let inHero = true; const theme = (a) => { root.style.setProperty('--bt', a.bt); if (inHero) { setInk(a.ink); ink2 = ''; root.style.setProperty('--ink2', a.ink); } };
  async function reprint(from = 0) {
    if (busy) return; busy = true; const n = (now + 1) % A.length, a = A[n]; await ready[n]; turn++;
    S.forEach((s, i) => { paint($(turn % 2 ? '.fb' : '.fa', s), a); s.style.setProperty('--d', Math.abs(i - from)); s.style.setProperty('--y', turn * 180 + 'deg'); }); riv.style.setProperty('--rv', turn * 90 + 'deg');
    const h = hero.getBoundingClientRect(), r = riv.getBoundingClientRect(), x = r.left - h.left + r.width / 2, y = r.top - h.top + r.height / 2; ground.classList.remove('go'); ground.style.cssText = `background:${a.bg};left:${x}px;top:${y}px;transform:scale(0)`; void ground.offsetWidth; ground.classList.add('go');
    ground.style.transform = `scale(${Math.hypot(Math.max(x, h.width - x), Math.max(y, h.height - y)) / 48})`; now = n; setTimeout(() => theme(a), calm ? 0 : 260); buzz(9);
    setTimeout(() => { shown = n; if (inHero) setPage(a.bg); const g = ground.cloneNode(false); g.removeAttribute('style'); g.className = 'ground'; ground.replaceWith(g); ground = g; busy = false; }, calm ? 60 : 960);
  }
  const show = $('.show'); let hot = -1, rolled = 0; const part = (k) => { if (rolled > .02) k = -1; if (k === hot) return; if (k >= 0 && hot >= 0) buzz(4); hot = k; S.forEach((s, i) => { const d = i - k; s.style.setProperty('--p', k < 0 || !d ? '0deg' : sgn(d) * 5.2 / Math.abs(d) + 'deg'); s.style.setProperty('--u', i === k ? '-5.5%' : '0px'); }); };
  let spv = 0; const sp0 = () => spv || (spv = parseFloat(getComputedStyle(show).getPropertyValue('--sp0'))), deskQ = matchMedia('(min-width:900px) and (orientation:landscape)');
  const which = (e) => { const r = riv.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = r.top + r.height / 2 - e.clientY; return dy < 0 ? -1 : cl(Math.round(Math.atan2(dx, dy) * 57.3 / sp0() + 2.5), 0, 5); };
  fan.addEventListener('pointermove', (e) => part(which(e))); fan.addEventListener('pointerdown', (e) => { touched = true; part(which(e)); }); for (const n of ['pointerleave', 'pointerup', 'pointercancel']) fan.addEventListener(n, (e) => { if (n !== 'pointerup' || e.pointerType !== 'mouse') part(-1); });
  fan.addEventListener('click', (e) => { touched = true; reprint(e.detail ? Math.max(0, which(e)) : 0); });
  requestAnimationFrame(() => requestAnimationFrame(() => fan.style.setProperty('--o', 1)));
  if (!calm) setTimeout(() => { if (!touched && scrollY < 80) reprint(0); }, 1700);
  let taps = 0, tt; $('.logo').addEventListener('click', () => { clearTimeout(tt); tt = setTimeout(() => { taps = 0; }, 1500); if (++taps < 6) return; taps = 0; buzz([10, 40, 10, 40, 10]); S.forEach((s, i) => { s.style.transitionDelay = i * 60 + 'ms'; s.style.setProperty('--p', '360deg'); setTimeout(() => { s.style.transition = 'none'; s.style.setProperty('--p', '0deg'); void s.offsetWidth; s.style.transition = s.style.transitionDelay = ''; }, 1700); }); });

  /* copy the address */
  const mail = $('.mail'); mail.addEventListener('click', async () => { try { await navigator.clipboard.writeText(mail.dataset.m); } catch (e) { location.href = 'mailto:' + mail.dataset.m; return; } mail.classList.add('ok'); $('#say').textContent = 'Adresa je zkopírovaná.'; buzz(12); setTimeout(() => { mail.classList.remove('ok'); $('#say').textContent = ''; }, 1600); });
  const title = document.title; document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'Barva zasychá…' : title; });

  /* buttons fill from the point you touch */
  $$('.btn').forEach((b) => { const set = (e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); }, on = (e) => { set(e); void b.offsetWidth; b.classList.add('in'); }, off = (e) => { if (e.type !== 'pointercancel') set(e); b.classList.remove('in'); }; b.addEventListener('pointerenter', on); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); });
  const hio = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); hio.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.hw').forEach((h) => hio.observe(h));
  document.addEventListener('touchstart', () => {}, { passive: true });
  if (/iPhone|iPad|Macintosh/.test(navigator.userAgent)) $('#map').href = 'https://maps.apple.com/?q=ESKIRA&address=' + encodeURIComponent('Mirovická 1712/5, 182 00 Praha 8');

  /* the box */
  const cw = $('#cube'), cube = $('.cube'); let cy = 0, cv = 0, cid = null, lx = 0; const drawCube = (p) => { cube.style.transform = `rotateX(${-13 + cl(p, -1, 1) * 10}deg) rotateY(${-32 + cl(p, -1.2, 1.2) * 190 + cy}deg)`; };
  cw.addEventListener('pointerdown', (e) => { e.stopPropagation(); cid = e.pointerId; lx = e.clientX; cv = 0; cw.setPointerCapture(cid); }); cw.addEventListener('pointermove', (e) => { if (e.pointerId !== cid) return; const d = (e.clientX - lx) * .55; lx = e.clientX; cv = cv * .4 + d * .6; cy += d; wake(); }); for (const n of ['pointerup', 'pointercancel']) cw.addEventListener(n, () => { cid = null; wake(); });
  if (calm) { drawCube(0); window.__still = 1; function wake() { drawCube(0); } return; }

  /* ------------------------------------------------ scroll scenes */
  const pin = $('.pin'), wheel = $('.wheel'), h1 = $$('.hero h1 span'), un = $$('.un'), serv = $('.serv'), SW = $$('.sw'), cli = $('.cli'), CL = $$('.cli li'), con = $('.con'), cg = $('.cg'), end = $('.end'), chips = $('.chips'), CH = $$('.chips button'), dock = $('.dock');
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
      } else {
        const v = a < 1 ? cl((a - .5) / .5) - 1 : u; let topc = -1;
        for (const l of L) {
          const e = cl((v - l.i + 1) / .72), age = v - l.i, on = e > 0 && age < 2.6; see(l, on); if (!on) continue; warm(l.i + 1); if (e > .5) topc = l.i;
          const o = 1 - out(e), side = l.i % 2 ? -1 : 1, rest = side * (1.2 + l.i % 3), under = cl(age, 0, 2.6); l.el.style.zIndex = l.i + 1;
          const fx = l.i === topc ? sx : 0; l.el.style.transform = `translate3d(${side * o * W * .85 + fx * .55}px,${o * sv * .95 - under * 7}px,0) rotate(${side * o * 34 + rest * (1 - o) * cl(under * 1.6 + .25) + cl(vel * .02, -1.4, 1.4) * (1 - o) + fx * .03}deg) scale(${1 - under * .035})`;
          const q = e < 1 ? out(cl(1 - (v - l.i + 1) / 1.0)) * 1.0 : age < 0 ? cl(-age / .28) * out(.28) * 0 + out(cl(-age)) : 0; l.ob.style.visibility = age > .74 ? 'hidden' : ''; l.ob.style.transform = age > 0 ? `scale(${1 - .3 * io(cl(age / .7))})` : ''; if (age < 1) layers(l, q * side - cl(age, 0, .6) * .12, W, sv * .8, .7);
        }
        if (topc > cur && topc >= 0) buzz(5); setCur(topc);
        const nx = cl(Math.floor(v) + 1, 0, N - 1), e2 = cl(((v - nx + 1) / .72 - .25) / .55), from = nx === 0 ? A[shown].bg : L[nx - 1].pale; setPage(mix(from, L[nx].pale, v >= nx ? 1 : e2));
        inHero = topc < 0; setInk(inHero ? A[now].ink : '#0B1D3A'); setInk2(inHero ? A[now].ink : '#0B1D3A');
      }
    }
    if (s >= TL + H) setPage(y + H * .5 > kTop ? '#0062ae' : '#ffffff');
    const dk = !desk && s > HL * .55 && y + H * .7 < kTop; if (dock._v !== dk) { dock._v = dk; dock.classList.toggle('on', dk); }
    /* 3. services swing in on the rivet */
    const b = y - sTop; if (b > -H && b < serv.offsetHeight) { const g = cl(b / (desk ? 430 : sv * .48), -1, 5); for (let i = 0; i < 6; i++) { const d = i - g, e = i === 0 ? cl((b + H * .75) / (H * .75)) : cl(1 - d), on = e > 0; if (SW[i]._o !== on) { SW[i]._o = on; SW[i].classList.toggle('on', on); } if (on) SW[i].style.transform = `rotate(${(1 - out(e)) * 96 - cl(g - i, 0, 5) * (desk ? 6.5 : 2.6)}deg)`; } }
    /* 4. names ink up as you read */
    if (y + H > cTop && y < cTop + cH) { const n = Math.ceil(cl((y + H * .82 - cTop - 90) / (cH * .8)) * CL.length); if (cli._n !== n) { cli._n = n; CL.forEach((c, i) => c.classList.toggle('on', i < n)); } }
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
})();
