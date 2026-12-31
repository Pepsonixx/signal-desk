(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const calm = root.classList.contains('calm'), buzz = (n) => { try { navigator.vibrate?.(n); } catch (e) {} };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), io = (t) => t * t * (3 - 2 * t), out = (t) => 1 - (1 - t) ** 3, sgn = Math.sign;
  const deskQ = matchMedia('(min-width:900px) and (orientation:landscape)'), phone = !deskQ.matches; deskQ.addEventListener('change', () => location.reload());

  /* the scene colour lives on the page itself: Safari paints its bars from it */
  const lum = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };
  /* the scrollbar sits at the right edge, where the next picture arrives first, so it changes sooner than the page */
  const bar0 = (c, t) => { root.style.setProperty('--sbb', c); root.style.setProperty('--sbt', t || (lum(c) > .5 ? '#0B1D3A' : '#ffffff')); }; let barC = ''; const setBar = (c, t) => { if (c === barC) return; barC = c; bar0(c || page, t); };
  const meta = $('meta[name=theme-color]'); let page = '', metaT = 0; const setPage = (c) => { if (c === page) return; page = c; if (phone) { $('.hero').style.background = c; return; } root.style.backgroundColor = document.body.style.backgroundColor = c; if (!barC) bar0(c); if (!metaT) metaT = setTimeout(() => { metaT = 0; meta.content = page; }, 70); };

  /* the swatch book: it reprints itself every 6.7 seconds, or when you tap it */
  const A = [
    { bg: '#F2AE2E', ink: '#0B1D3A', bt: '#ffffff', ac: ['#7AD3F7', '#FFF1CF'], src: 'img/a1.webp', s: 'img/m/a1.webp' },
    { bg: '#C4162E', ink: '#ffffff', bt: '#C4162E', ac: ['#F06A2A', '#8E0F22'], src: 'img/a2.webp', s: 'img/m/a2.webp' },
    { bg: '#0062AE', ink: '#ffffff', bt: '#0062AE', ac: ['#0B1D3A', '#00A3DA'], src: 'img/a3.webp', s: 'img/m/a3.webp' }];
  const show = $('.show'), fan = $('.fan'), S = $$('.s'), hero = $('.hero'), riv = $('.riv'), src = (a) => (phone ? a.s : a.src); let ground = $('.ground'), now = 0, shown = 0, turn = 0, busy = false, ink = '', inHero = true, rolled = 0;
  const setInk = (c) => { if (c !== ink) { ink = c; root.style.setProperty('--ink', c); } };
  const load = (n) => A[n].ok || (A[n].ok = (() => { const i = new Image(); i.src = src(A[n]); return i.decode().catch(() => {}); })()); A[0].ok = Promise.resolve();
  async function reprint(from = 0, step = 1, at = null) {
    if (busy) return; busy = true; const n = (now + step + A.length) % A.length, a = A[n]; await load(n); turn += step;
    S.forEach((s, i) => { const f = $(turn % 2 ? '.fb img' : '.fa img', s); f.removeAttribute('srcset'); f.src = src(a); s.style.setProperty('--d', Math.abs(i - from)); s.style.setProperty('--y', turn * 180 + 'deg'); }); riv.style.setProperty('--rv', turn * 90 + 'deg');
    /* three rings of colour run out from the rivet, or from the spot that was clicked: two inks, then the new page */
    const h = hero.getBoundingClientRect(), r = riv.getBoundingClientRect(), x = at ? at[0] - h.left : r.left - h.left + r.width / 2, y = at ? at[1] - h.top : r.top - h.top + r.height / 2, z = Math.hypot(Math.max(x, h.width - x), Math.max(y, h.height - y)) / 47; ground.style.cssText = `left:${x}px;top:${y}px`;
    ground.innerHTML = [...a.ac, a.bg].map((c, k) => `<i style="background:${c};--k:${k}"></i>`).join(''); void ground.offsetWidth; ground.classList.add('run'); for (const i of ground.children) i.style.transform = `scale(${z})`; now = n;
    /* the scrollbar takes each colour the moment its ring reaches the right edge */
    if (!phone) { const G = [...ground.children], cs = [...a.ac, a.bg]; let k = 0; const reach = () => { while (k < G.length && G[k].getBoundingClientRect().right >= innerWidth + 6) { if (inHero && !barC) bar0(cs[k]); k++; } if (busy && k < G.length) requestAnimationFrame(reach); }; requestAnimationFrame(reach); }
    setTimeout(() => { root.style.setProperty('--bt', a.bt); setInk(a.ink); navInk(); }, calm ? 0 : 420);
    setTimeout(() => { shown = n; if (inHero) setPage(a.bg); navInk(); const g = document.createElement('div'); g.className = 'ground'; g.setAttribute('aria-hidden', 'true'); ground.replaceWith(g); ground = g; busy = false; load((n + 1) % A.length); }, calm ? 60 : 1240);
  }
  let clock = 0; const tick = () => { clearTimeout(clock); if (!calm) clock = setTimeout(() => { if (!document.hidden && scrollY < innerHeight * .4) reprint(0); tick(); }, 6700); }; tick(); addEventListener('load', () => setTimeout(() => load(1), 600));
  let spv = 0, hot = -1; const sp0 = () => spv || (spv = parseFloat(getComputedStyle(show).getPropertyValue('--sp0')));
  const part = (k) => { if (rolled > .02) k = -1; if (k === hot) return; if (k >= 0 && hot >= 0) buzz(4); hot = k; S.forEach((s, i) => { const d = i - k; s.style.setProperty('--p', k < 0 || !d ? '0deg' : sgn(d) * 5.2 / Math.abs(d) + 'deg'); s.style.setProperty('--u', i === k ? '-5.5%' : '0px'); }); };
  /* only the paper itself counts: the nearest card by angle, and only if the point lies on one of the cards */
  const near = (e) => { const r = riv.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = r.top + r.height / 2 - e.clientY; return [dx, dy, cl(Math.round((Math.atan2(dx, dy) * 57.3 - (parseFloat(fan.style.rotate) || 0)) / sp0() + 2.5), 0, 5)]; };
  const which = (e) => { const [dx, dy, k] = near(e); if (dy < 0) return -1; const w = S[0].offsetWidth, h = S[0].offsetHeight * .893, a = ((k - 2.5) * sp0() + (parseFloat(fan.style.rotate) || 0)) / 57.3, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a), m = phone ? 8 : 1; return Math.abs(u) <= w / 2 + m && v <= h * (k === hot ? 1.062 : 1) + m ? k : -1; };
  const T = $$('.tabs a').length ? $$((phone ? '.dock' : '.tabs') + ' a') : [], names = T.map((a) => $('span', a).textContent), pick = $('.pick'), rest = 'Vytáhněte kartu nebo posuňte dolů';
  const say = (k) => { const w = k < 0 ? rest : names[k]; if (pick.textContent === w) return; pick.firstChild.textContent = w; pick.classList.remove('sw1'); void pick.offsetWidth; pick.classList.add('sw1'); };
  /* a card is a tab: point at it and it slides out, press it and it opens its part of the page */
  const feel = (e) => { const k = which(e); part(k); if (phone) say(k); };
  fan.addEventListener('pointermove', feel); fan.addEventListener('pointerdown', feel); for (const n of ['pointerleave', 'pointercancel']) fan.addEventListener(n, () => { part(-1); say(-1); });
  fan.addEventListener('pointerup', (e) => { if (e.target.closest('.riv') || e.button > 0) return; const k = which(e); if (k >= 0 && rolled < .02) { buzz(9); open(k, e.clientX, e.clientY); } setTimeout(() => { part(-1); say(-1); }, 700); });
  /* the empty space around the cards prints the next colour, starting where it was clicked */
  let hx = 0, hy = 0; hero.addEventListener('pointerdown', (e) => { hx = e.clientX; hy = e.clientY; });
  hero.addEventListener('click', (e) => { if (e.target.closest('a,button,h1,.lead') || rolled > .02 || going || Math.hypot(e.clientX - hx, e.clientY - hy) > 8 || which(e) >= 0) return; buzz(9); reprint(near(e)[2], 1, [e.clientX, e.clientY]); tick(); });
  riv.addEventListener('click', () => { buzz(9); reprint(0); tick(); });
  let place = () => 0, jump = (y) => scrollTo({ top: y, behavior: 'instant' }), going = false, navInk = () => {};
  /* the picked colour floods the screen, the page changes behind it, the letter folds into the bookmark */
  const cover = $('.cover'); async function open(k, x = innerWidth / 2, y = innerHeight / 2) {
    if (going) return; if (calm || !cover.animate) { jump(place(k)); return; } going = true; const a = T[k]; cover.style.setProperty('--c', getComputedStyle(a).getPropertyValue('--c')); cover.style.setProperty('--t', getComputedStyle(a).getPropertyValue('--t')); const big = cover.firstChild, lab = cover.lastChild; big.textContent = 'ESKIRA'[k]; lab.textContent = k === 4 ? 'Náš přístup' : names[k]; cover.style.visibility = 'visible';
    const c = cover.getBoundingClientRect(), cx = x - c.left, cy = y - c.top, R = Math.hypot(Math.max(cx, c.width - cx), Math.max(cy, c.height - cy)) + 4, ez = 'cubic-bezier(.45,0,.15,1)';
    try {
      big.animate([{ transform: 'translateY(16%) rotate(-7deg) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.2,.9,.25,1.1)', delay: 60, fill: 'both' }); lab.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 150, easing: 'ease-out', fill: 'both' });
      await cover.animate([{ clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${R}px at ${cx}px ${cy}px)` }], { duration: 430, easing: ez, fill: 'forwards' }).finished;
      jump(place(k)); await new Promise((f) => setTimeout(f, 190)); const m = $$('.bm').find((n) => n.offsetParent && Math.abs(n.getBoundingClientRect().top - c.top) < 90 && $('b', n).textContent === 'ESKIRA'[k]), e = m && $('b', m); let end = `inset(0 0 100% 0)`, tf = 'translateY(-60%)';
      if (e) { m.classList.add('in'); const w = e.offsetWidth, h = e.offsetHeight, l = m.offsetLeft, B = big.getBoundingClientRect(), z = parseFloat(getComputedStyle(e).fontSize) / parseFloat(getComputedStyle(big).fontSize); end = `inset(0 ${c.width - l - w}px ${c.height - h}px ${l}px round 0 0 ${w / 2}px ${w / 2}px)`; tf = `translate(${l + w / 2 + c.left - B.left - B.width / 2}px,${h * .66 + c.top - B.top - B.height / 2}px) scale(${z})`; }
      lab.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }); big.animate([{ transform: 'none' }, { transform: tf }], { duration: 560, easing: ez, fill: 'forwards' });
      await cover.animate([{ clipPath: 'inset(0 0 0 0 round 0 0 0 0)' }, { clipPath: end }], { duration: 560, easing: ez, fill: 'forwards' }).finished;
    } catch (x) {} cover.style.visibility = 'hidden'; for (const n of [cover, big, lab]) n.getAnimations().forEach((q) => q.cancel()); going = false;
  }
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-k]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); buzz(8); const r = a.getBoundingClientRect(); open(+a.dataset.k, e.detail ? e.clientX : r.left + r.width / 2, e.detail ? e.clientY : r.top + r.height / 2); });
  requestAnimationFrame(() => requestAnimationFrame(() => fan.style.setProperty('--o', 1)));
  const spin = () => { buzz([10, 40, 10, 40, 10]); S.forEach((s, i) => { s.style.transitionDelay = i * 60 + 'ms'; s.style.setProperty('--p', '360deg'); setTimeout(() => { s.style.transition = 'none'; s.style.setProperty('--p', '0deg'); void s.offsetWidth; s.style.transition = s.style.transitionDelay = ''; }, 1700); }); };
  /* hidden: tap the logo six times, or just type eskira */
  let taps = 0, tt, typed = ''; $$('.logo').forEach((n) => n.addEventListener('click', (e) => { e.preventDefault(); if (scrollY > 4) { calm || Math.abs(scrollY) < innerHeight * 2 ? scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }) : jump(0); } clearTimeout(tt); tt = setTimeout(() => { taps = 0; }, 1500); if (++taps >= 6) { taps = 0; spin(); } })); addEventListener('keydown', (e) => { if (e.key.length !== 1 || e.target.closest('textarea')) return; typed = (typed + e.key.toLowerCase()).slice(-6); if (typed === 'eskira') { jump(0); setTimeout(() => { spin(); reprint(2); }, 120); } });

  /* copy the address: the button turns into a tick */
  const mail = $('.mail'); mail.addEventListener('click', async () => { try { await navigator.clipboard.writeText(mail.dataset.m); } catch (e) { location.href = 'mailto:' + mail.dataset.m; return; } mail.classList.add('ok'); $('#say').textContent = 'Adresa je zkopírovaná.'; buzz(12); setTimeout(() => { mail.classList.remove('ok'); $('#say').textContent = ''; }, 1800); });
  const title = document.title, fav = $('#fav'); document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'Bez vás je to černobílé' : title; fav.href = document.hidden ? 'favicon-away.svg' : 'favicon.svg'; });
  const hio = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); hio.unobserve(x.target); if (x.target.matches('.hw')) setTimeout(() => x.target.classList.add('done'), 1300); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.hw,.rv,.bm,.why dl').forEach((h) => { if (!h.closest('.kin')) hio.observe(h); });
  /* selected letters of a heading are set in another typeface; each keeps its own width, so nothing moves */
  const HD = $$('.hero h1,.hw'); let sq = 0, had = false; document.addEventListener('selectionchange', () => { if (!sq) sq = requestAnimationFrame(() => { sq = 0; const q = getSelection(), any = !q.isCollapsed; if (!any && !had) return; had = any; for (const h of HD) { const hit = any && q.containsNode(h, true); if (!hit && !h.sl) continue; h.sl = hit; const C = h.ch ||= $$('.ch', h), W = hit && !h.wd ? (h.wd = 1, C.map((c) => c.offsetWidth)) : 0; if (W) C.forEach((c, i) => { c.style.width = W[i] + 'px'; }); C.forEach((c) => c.classList.toggle('sel', hit && q.containsNode(c, true))); if (!hit) { h.wd = 0; C.forEach((c) => { c.style.width = ''; }); } } }); });
  /* the enquiry writes itself into an e-mail */
  const ask = $('.ask'); ask.addEventListener('submit', (e) => { e.preventDefault(); const d = new FormData(ask), co = d.getAll('co'), t = (d.get('t') || '').trim(); buzz(9); location.href = 'mailto:marie@eskira.cz?subject=' + encodeURIComponent('Poptávka' + (co.length ? ': ' + co.join(', ') : '')) + '&body=' + encodeURIComponent('Dobrý den,\n\n' + (co.length ? 'potřebuji: ' + co.join(', ') + '\n' : '') + (t ? t + '\n' : '') + '\nDěkuji'); });
  document.addEventListener('touchstart', () => {}, { passive: true });
  $('.yr').textContent = Math.max(2026, new Date().getFullYear());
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
  const pin = $('.pin'), wheel = $('.wheel'), h1 = $$('.hero h1>span'), un = $$('.un'), kin = $('.kin'), kh = $('.kin .hw'), head = $('header'), why = $('.why'), how = $('.how'), serv = $('.serv'), SW = $$('.sw'), cli = $('.cli'), con = $('.con'), cg = $('.cg'), end = $('.end'), chips = $('.chips'), CH = $$('.chips button');
  const L = $$('.sl').map((el, i) => ({ el, i, gr: $('.gr', el), h: $('h3', el), ob: $('.ob', el), cap: $('.cap', el), ink: el.dataset.ink, tc: getComputedStyle(el).getPropertyValue('--tc').trim(), bg: getComputedStyle(el).getPropertyValue('--bg').trim(), pg: $('.mag', el) && [$('.pl', el), $('.pr', el)], on: false, ly: $$('.ly', el).map((n) => { const [d, y, r] = n.dataset.m.split(',').map(Number); return { n, d, y, r }; }) }));
  const N = L.length; let desk, W, H, sv, HL, ST, TL, top0, sTop, cTop, cH, kTop, kH, eTop, R, NX = [], SE = [], vv = -1, tabK = -2, hidden = false, solid = false, lenis = null;
  function size() {
    desk = deskQ.matches; W = root.clientWidth; spv = 0; root.classList.toggle('deck', !desk); const t = document.createElement('i'); t.style.cssText = 'position:absolute;height:100svh;visibility:hidden'; document.body.append(t); sv = t.offsetHeight; t.style.height = '100lvh'; H = t.offsetHeight; t.remove();
    HL = 1480; ST = desk ? 780 : sv * .62; TL = HL + (N - 1) * ST + (desk ? 260 : sv * .3); show.style.height = TL + H + 'px'; serv.style.height = 5 * (desk ? 430 : sv * .48) + (desk ? 300 : sv * .3) + H + 'px';
    $$('.snap').forEach((n) => n.remove()); if (!desk) for (let i = -1; i < N; i++) { const n = document.createElement('i'); n.className = 'snap'; n.style.top = (i < 0 ? 0 : HL + i * ST) + 'px'; show.append(n); }
    const y = scrollY, at = (e) => e.getBoundingClientRect().top + y; top0 = at(show); sTop = at(serv); cTop = at(cli); cH = cli.offsetHeight; kTop = at(con); kH = con.offsetHeight; eTop = at(end); NX = T.map((a) => { const b = a.getBoundingClientRect(); return b.left + b.width / 2; }); SE = [[at(why), '#bde5f7', 0], [sTop, '#ffffff', 1], [at(how), '#f2ae2e', 4], [cTop, '#ffffff', 3], [kTop, '#0062ae', 5]].sort((a, b) => a[0] - b[0]); R = fan.offsetHeight / 1.13; const r0 = wheel.offsetTop + fan.offsetHeight * .885; wheel._d = H; wheel._cy = r0; for (const l of L) { l.el.style.cssText += ''; for (const e of [l.el, l.gr, l.ob, l.cap, l.h]) e.style.transform = ''; l.ob.style.visibility = ''; l.k = ''; } wheel.style.transformOrigin = `50% ${(R / (R * 1.13)) * 100}%`; wake();
  }
  const setCur = (c) => { if (c === cur) return; cur = c; if (c > 0) seen++; chips.classList.toggle('on', c >= 0); CH.forEach((b, i) => { b.classList.toggle('dn', i <= c); i === c ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); };
  const see = (l, v) => { if (l.on !== v) { l.on = v; l.el.classList.toggle('on', v); if (v) for (const n of $$('img[loading=lazy]', l.el)) n.loading = 'eager'; } };
  const warm = (i) => { const l = L[i]; if (l && !l.w) { l.w = 1; for (const n of $$('img[loading=lazy]', l.el)) n.loading = 'eager'; } };
  let sx = 0, sd = null, sy0 = 0, pulse = 0, pv = 0, mx = 0, my = 0, tx = 0, ty = 0, vel = 0, last = scrollY, cur = -2, phase = '';
  /* which ground lies under a point of the header, so every word there keeps its contrast */
  const under = (x, y = 38) => { if (scrollY - top0 >= TL + H * .9) return null; const q = H / 2, d = Math.min(q, Math.abs(q - y)), c = q - Math.sqrt(q * q - d * d); for (let i = N - 1; i >= 0; i--) { const p = i - vv; if (p >= 1) continue; if ((p > 0 ? p * (W + H * .54) - H * .52 + c : -1e9) < x) return L[i]; } return null; };
  navInk = () => { const f = (x) => (under(x) || A[now]).ink; T.forEach((a, i) => { const c = f(NX[i]); if (a.c !== c) { a.c = c; a.style.setProperty('--lk', c); } }); const c = f(130); if (head.c !== c) { head.c = c; head.style.setProperty('--lg', c); } };
  const setTab = (k) => { if (k === tabK) return; tabK = k; T.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); };
  const flat = (p) => sgn(p) * Math.max(0, Math.abs(p) - .05) / .95;
  function layers(l, q, w, h, k) { for (const a of l.ly) a.n.style.transform = `translate3d(${(q * a.d * w - mx * a.d * 60 * k).toFixed(1)}px,${(Math.abs(q) * a.y * h - my * a.d * 40 * k).toFixed(1)}px,0) rotate(${(q * a.r + pulse * a.r * .5).toFixed(2)}deg) scale(${(1 + pulse * a.d * .5).toFixed(3)})`; if (l.pg) { const o = cl(Math.abs(q) * 1.25) * 82; l.pg[0].style.transform = `rotateY(${o}deg)`; l.pg[1].style.transform = `rotateY(${-o}deg)`; } if (l.i === 0) drawCube(q); }

  let nd = 0; const peek = () => { nd = 0; if (!nt) return 0; const k = (performance.now() - nt) / 1300; if (k >= 1) { nt = 0; return 0; } return nd = .075 * Math.sin(Math.PI * io(k)); };
  function frame() {
    const y = scrollY, dv = y - last; last = y; vel += (cl(dv, -90, 90) - vel) * .18; mx += (tx - mx) * .09; my += (ty - my) * .09; if (sd === null) { sx *= .82; if (Math.abs(sx) < .3) sx = 0; } pv += -pulse * .16; pv *= .8; pulse += pv; if (Math.abs(pulse) + Math.abs(pv) < .002) pulse = pv = 0; if (cid === null && cv) { cv *= .95; cy += cv; if (Math.abs(cv) < .05) cv = 0; }
    /* 1. the fan opens into a wheel and rolls away */
    const s = y - top0;
    if (s < TL + H) {
      const a = cl(s / HL), op = io(cl(a / .36)), t = cl((a - .26) / .42), t2 = cl((a - .72) / .28); rolled = a;
      fan.classList.toggle('scrub', a > .004); if (a > .004 && hot >= 0) part(-1);
      if (a >= 1 && kin.v) { kin.v = false; kin.style.visibility = ''; } const vis = a < 1 ? 'visible' : 'hidden'; if (hero._v !== vis) { hero._v = vis; for (const e of [wheel, h1[0].parentNode, ...un]) e.style.visibility = vis; }
      if (a < 1) {
        fan.style.setProperty('--sp1', sp0() + (60 - sp0()) * op + 'deg'); const te = t * t * (1.6 - .6 * t), dir = desk ? -1 : 1, dist = (W / 2 + R * 1.25) * te, z = desk ? 1 + op * .28 : 1 - op * .24;
        wheel.style.transform = `translate3d(${dir * dist}px,${(sv * .5 - wheel._cy) * op}px,0) rotate(${dir * dist / (R * z) * 57.3 + op * dir * 40}deg) scale(${z})`;
        const hx = io(cl(a / .34)) * W; h1[0].style.transform = `translate3d(${-hx}px,0,0)`; h1[1].style.transform = `translate3d(${hx}px,0,0)`; un.forEach((e, i) => { e.style.transform = `translate3d(${i || desk ? 0 : -hx * .8}px,${i || desk ? a * sv * 1.3 : 0}px,0)`; });
        const kv = a > .3; if (kin.v !== kv) { kin.v = kv; kin.style.visibility = kv ? 'visible' : ''; } const kn = a > .4; if (kin.n !== kn) { kin.n = kn; kh.classList.toggle('in', kn); } if (kv) kh.style.transform = `translate3d(${(-t2 * W * .3).toFixed(1)}px,0,0)`;
      }
      /* 2. the portfolio */
      const u = cl((s - HL) / ST, 0, N - 1), f = u - Math.floor(u);
      if (desk) {
        const v = vv = a < 1 ? io(t2) - 1 : Math.floor(u) + f - Math.sin(6.2832 * f) / 6.2832 * .72 + peek(), sk = cl(vel * .05, -4, 4);
        for (const l of L) { const p = l.i - v, on = Math.abs(p) < 1.42 && v > -1; see(l, on); if (!on) continue; warm(l.i + 1); const q = flat(p), b = p > 0 ? p * (W + H * .54) : p * W * .42, ox = p * W; l.gr.style.transform = `translate3d(${b}px,0,0)`; l.gr.style.zIndex = l.i + 1; l.h.style.transform = `translate3d(${(p > 0 ? q * W * -.3 : q * W * .1) - mx * -14}px,0,0) skewX(${-sk}deg)`; l.ob.style.transform = `translate3d(${ox}px,0,0)`; layers(l, q, W, H, 1); l.cap.style.transform = `translate3d(${(ox + nd * W) * 1.25}px,0,0)`; l.cap.style.opacity = cl(1.5 - Math.abs(p) * 3.4); }
        setCur(Math.round(v));
        const bi = Math.min(Math.floor(v + (W * .9 + H * .52) / (W + H * .54)), N - 1); if (s <= TL + H * .1) setBar(bi < 0 ? '' : L[bi].bg, bi < 0 ? '' : L[bi].tc);
        inHero = v < -.01; setPage(inHero ? A[shown].bg : L[Math.min(Math.floor(v + .02), N - 1)].bg); navInk(); setTab(a > .4 ? 2 : -1);
      }
    }
    if (desk && s > TL + H * .1) { let k = SE[0]; for (const e of SE) if (y + H * .9 >= e[0]) k = e; setBar(k[1]); }
    if (s >= TL + H * .5) { let k = SE[0]; for (const e of SE) if (y + H * .4 >= e[0]) k = e; setPage(k[1]); setTab(k[2]); }
    /* past the portfolio the header steps aside on the way down and comes back on the way up */
    const so = s > TL + H * .9; if (so !== solid) { solid = so; head.classList.toggle('solid', so); } const hd = so && (dv > 2 ? true : dv < -2 ? false : hidden); if (hd !== hidden) { hidden = hd; head.classList.toggle('hid', hd); }
    /* 3. services swing in on the rivet */
    const b = y - sTop; if (b > -H && b < serv.offsetHeight) { const g = cl(b / (desk ? 430 : sv * .48), -1, 5); for (let i = 0; i < 6; i++) { const d = i - g, e = i === 0 ? cl((b + H * .75) / (H * .75)) : cl(1 - d), on = e > 0; if (SW[i]._o !== on) { SW[i]._o = on; SW[i].classList.toggle('on', on); } if (on) SW[i].style.transform = `rotate(${(1 - out(e)) * 96 - cl(g - i, 0, 5) * (desk ? 6.5 : 2.6)}deg)`; } }
    /* 5. a drop of blue floods the page, the fan opens again */
    if (y + H > kTop - 10) { const k = io(cl((y + H - kTop) / (H * .62))); cg.style.transform = `scale(${k * Math.hypot(W / 2, kH) / 48})`; const e = cl((y + H - eTop) / (end.offsetHeight * .98)); end.style.setProperty('--es', 1.5 + 17 * out(e) + 'deg'); }
    return Math.abs(dv) > .1 || Math.abs(vel) > .08 || Math.abs(tx - mx) + Math.abs(ty - my) > .004 || cv || sx || pulse || pv || nt;
  }
  /* nothing happens for a while in the portfolio: the next card looks in from the right and goes back, so it is clear the page goes on */
  let nt = 0, nTimer = 0, seen = 0; const told = {}, look1 = () => { clearTimeout(nTimer); nTimer = setTimeout(() => { if (rolled >= 1 && cid === null && cur >= 0 && cur < N - 1 && seen < 5 && (told[cur] || 0) < 2 && !document.hidden && scrollY - top0 < HL + (N - 1) * ST) { told[cur] = (told[cur] || 0) + 1; nt = performance.now(); wake(); } look1(); }, 3600); };
  addEventListener('scroll', look1, { passive: true });
  let run = false, idle = 0; function loop() { if (frame()) idle = 0; else idle++; if (idle < 6) requestAnimationFrame(loop); else run = false; } function wake() { idle = 0; if (!run) { run = true; requestAnimationFrame(loop); } }
  addEventListener('scroll', wake, { passive: true }); let ow = 0; const rs = () => { if (innerWidth !== ow || deskQ.matches) { ow = innerWidth; size(); } }; addEventListener('resize', rs); rs(); document.fonts?.ready.then(size); addEventListener('load', () => { size(); warm(0); warm(1); });
  /* depth follows the mouse, or the tilt of the phone where that is allowed without asking */
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (fine) addEventListener('pointermove', (e) => { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; wake(); }, { passive: true });
  else if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) { let g0 = null, b0 = 0; addEventListener('deviceorientation', (e) => { if (e.gamma === null) return; if (g0 === null) { g0 = e.gamma; b0 = e.beta; } g0 += (e.gamma - g0) * .01; b0 += (e.beta - b0) * .01; const nx = cl((e.gamma - g0) / 16, -1, 1), ny = cl((e.beta - b0) / 16, -1, 1); if (Math.abs(nx - tx) + Math.abs(ny - ty) > .05 && scrollY < sTop) { tx = nx; ty = ny; wake(); } }); }
  place = (k) => (k === 2 ? top0 + HL : k === 1 ? sTop : SE.find((e) => e[2] === k)[0]) + 1; jump = (y) => { lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' }); last = y; frame(); hidden = true; head.classList.toggle('hid', solid); };
  /* go to a project: colour chips, arrow keys, drag */
  const go = (y, now) => (lenis ? lenis.scrollTo(y, now ? { immediate: true } : { duration: 1.3 }) : scrollTo({ top: y, behavior: now ? 'instant' : 'smooth' })), toCard = (i) => go(i < 0 ? 0 : top0 + HL + cl(i, 0, N - 1) * ST);
  $('.cue').addEventListener('click', () => toCard(0)); CH.forEach((b, i) => b.addEventListener('click', () => toCard(i)));
  addEventListener('keydown', (e) => { if (!desk || scrollY > TL + 40 || !/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault(); toCard(cur + (e.key === 'ArrowRight' ? 1 : -1)); });
  let dx = null, dvx = 0, dt = 0; pin.addEventListener('pointerdown', (e) => { if (!desk || e.pointerType !== 'mouse' || e.button || e.target.closest('a,button,.fan,h1,.lead')) return; dx = e.clientX; dvx = 0; dt = scrollY; }); addEventListener('pointermove', (e) => { if (dx === null) return; const d = e.clientX - dx; dx = e.clientX; dvx = dvx * .5 + d * .5; pin.classList.add('drag'); dt = cl(dt - d * ST / W * 1.25, 0, top0 + TL); go(dt, true); }); addEventListener('pointerup', () => { if (dx === null) return; dx = null; pin.classList.remove('drag'); if (Math.abs(dvx) > 2) go(cl(dt - dvx * 16, 0, top0 + TL)); });
  pin.addEventListener('pointerdown', (e) => { if (desk || cur < 0 || e.target.closest('a,button')) return; sd = e.clientX; sy0 = e.clientY; }); pin.addEventListener('pointermove', (e) => { if (sd === null) return; const d = e.clientX - sd; if (Math.abs(d) > 8) { sx = d; wake(); } });
  pin.addEventListener('pointerup', (e) => { if (sd === null) return; const d = e.clientX - sd, v = e.clientY - sy0; sd = null; if (Math.abs(d) > 44 && Math.abs(d) > Math.abs(v) * 1.3) { toCard(cl(cur + (d < 0 ? 1 : -1), 0, N - 1)); buzz(6); } else if (Math.abs(d) < 8 && Math.abs(v) < 8) { pv = .34; buzz(6); } wake(); }); pin.addEventListener('pointercancel', () => { sd = null; wake(); });
  pin.addEventListener('dragstart', (e) => e.preventDefault());
  SW.forEach((s, i) => s.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) go(sTop + i * (desk ? 430 : sv * .48)); }));
  if (fine) {
    /* the arrow: exact under the hand, its colour from what it lies on, its shape from what can be done there */
    const cur1 = $('.cur'), tag = $('.tag'); let px = -99, py = -99, tg = null, shape = '', cf = '', wd = '';
    const colour = (t) => { const a = t.closest('.tabs a'); if (a) return getComputedStyle(a).getPropertyValue('--t').trim(); const b = t.closest('.btn'); if (b) return b.closest('.con,.hero') ? '#0B1D3A' : '#ffffff'; const c = t.closest('.sw,.tape,.ck label,.end span'); if (c) return c.matches('.ck label') ? '#F2AE2E' : c.matches('.tape') ? (c.matches('.tb') ? '#F2AE2E' : '#0B1D3A') : getComputedStyle(c).getPropertyValue('--t').trim(); if (t.closest('textarea')) return '#0062AE'; if (t.closest('.con')) return '#F2AE2E'; if (t.closest('.show')) { const l = under(px, py); return l ? l.tc : A[now].ink; } return t.closest('.how,.why') ? '#0B1D3A' : '#0062AE'; };
    const kind = (t) => (t.closest('#cube') ? 'turn' : t.closest('a,button,label,.fan,.end span') ? 'link' : t.closest('.pin') && rolled >= .72 ? 'drag' : t.closest('h1,h2,h3,p,dt,dd,strong,textarea') && !t.closest('.pin h3,.cap,.sw,.kin') && onText(t) ? 'text' : 'arrow');
    /* the text bar comes only when the hand is on the letters themselves, not on the empty rest of the paragraph */
    const rg = document.createRange(), onText = (t) => { if (t.matches('textarea')) return true; let n, o; if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(px, py); if (c) { n = c.offsetNode; o = c.offset; } } else if (document.caretRangeFromPoint) { const c = document.caretRangeFromPoint(px, py); if (c) { n = c.startContainer; o = c.startOffset; } } if (!n || n.nodeType !== 3 || !t.contains(n)) return false; rg.setStart(n, Math.max(0, o - 1)); rg.setEnd(n, Math.min(n.length, o + 1)); for (const r of rg.getClientRects()) if (px > r.left - 4 && px < r.right + 4 && py > r.top && py < r.bottom) return true; return false; };
    const read = (t) => { if (!t.closest) return; const k = kind(t); if (k !== shape) { shape = k; cur1.dataset.s = k; } if (k === 'text') cur1.style.setProperty('--h', Math.min(110, parseFloat(getComputedStyle(t).fontSize) * 1.15) + 'px'); const c = colour(t); if (c !== cf) { cf = c; cur1.style.setProperty('--cf', c); cur1.style.setProperty('--cs', c[0] === '#' && lum(c.length < 5 ? '#ffffff' : c) > .5 ? '#0B1D3A' : '#ffffff'); }
      const f = t.closest('.fan') && !t.closest('.riv') && rolled < .02 ? which({ clientX: px, clientY: py }) : -1, w = f >= 0 ? names[f] : t.closest('.fan') && rolled < .02 ? 'Přetisknout' : ''; if (w !== wd) { wd = w; tag.classList.toggle('on', !!w); if (w) tag.textContent = w; } };
    addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') { root.classList.remove('hascur'); return; } if (px === -99) root.classList.add('hascur'); px = e.clientX; py = e.clientY; const m = `translate3d(${px}px,${py}px,0)`; cur1.style.transform = m; if (wd) tag.style.transform = `translate3d(${px + 26}px,${py + 20}px,0)`; read(e.target); if (wd) tag.style.transform = `translate3d(${px + 26}px,${py + 20}px,0)`; }, { passive: true });
    addEventListener('pointerdown', () => cur1.classList.add('dwn')); addEventListener('pointerup', () => cur1.classList.remove('dwn')); root.addEventListener('pointerleave', () => { cur1.classList.add('off'); tag.classList.remove('on'); wd = ''; }); root.addEventListener('pointerenter', () => cur1.classList.remove('off'));
    let sc = 0; addEventListener('scroll', () => { if (!sc) sc = setTimeout(() => { sc = 0; const n = document.elementFromPoint(px, py); if (n) read(n); }, 90); }, { passive: true });
    /* the front page button leans to the hand before it arrives and springs back when it leaves. It stands alone, so nothing else moves with it */
    const M = $$('.hero .btn').map((el) => ({ el, sp: $('span', el), x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, r: null })); let mr = false;
    const rect = () => M.forEach((m) => { m.r = null; }); addEventListener('scroll', rect, { passive: true }); addEventListener('resize', rect);
    const spring = () => { let live = false; for (const m of M) { m.vx = (m.vx + (m.tx - m.x) * .13) * .76; m.vy = (m.vy + (m.ty - m.y) * .13) * .76; m.x += m.vx; m.y += m.vy; if (Math.abs(m.vx) + Math.abs(m.vy) + Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) > .05) live = true; else if (!m.tx && !m.ty) m.x = m.y = 0; m.el.style.translate = m.x || m.y ? `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px` : ''; m.sp.style.translate = m.x || m.y ? `${(m.x * .45).toFixed(2)}px ${(m.y * .45).toFixed(2)}px` : ''; } if (live) requestAnimationFrame(spring); else mr = false; };
    addEventListener('pointermove', (e) => { let go1 = false; for (const m of M) { if (!m.r) { const b = m.el.getBoundingClientRect(); m.r = { x: b.left - m.x + b.width / 2, y: b.top - m.y + b.height / 2, w: b.width / 2, h: b.height / 2 }; } const dx = e.clientX - m.r.x, dy = e.clientY - m.r.y, on = m.r.w && Math.abs(dx) < m.r.w + 70 && Math.abs(dy) < m.r.h + 60, nx = on ? dx * .32 : 0, ny = on ? dy * .42 : 0; if (nx !== m.tx || ny !== m.ty) { m.tx = nx; m.ty = ny; go1 = true; } } if (go1 && !mr) { mr = true; requestAnimationFrame(spring); } }, { passive: true });
    $$('.btn').forEach((el) => { const at = (e) => { const b = el.getBoundingClientRect(); el.style.setProperty('--fx', e.clientX - b.left + 'px'); el.style.setProperty('--fy', e.clientY - b.top + 'px'); }; el.addEventListener('pointerenter', at); el.addEventListener('pointerleave', at); });
  }
  if (fine) import('./lenis.js').then((m) => { lenis = new m.default({ lerp: .11 }); root.style.scrollBehavior = 'auto'; const r = (t) => { lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); }).catch(() => {});

  /* ------------------------------------------------ phone: nothing here follows the scroll frame by frame */
  function mobile() {
    const sec = $('.mw'), track = $('.mt'), C = $$('.mc'), G = $$('.mg i'), pz = $('.mpz'), con = $('.con'), N = C.length, half = N / 2; let i = 0, w = 1;
    /* no pointer hovers here, so headings go back to plain words */
    $$('.hw i, .hero h1 em').forEach((n) => { n.textContent = n.textContent; });
    $('.cg').remove(); con.style.background = '#0062AE'; $('.end').style.setProperty('--es', '4deg'); sec.classList.add('live', 'held');
    const warm = (k) => { const c = C[(k + N) % N]; if (!c.w) { c.w = 1; $$('img[loading=lazy]', c).forEach((n) => { n.loading = 'eager'; n.decode?.().catch(() => {}); }); } };
    const rel = (k) => ((k - i + N + half) % N + N) % N - half;
    /* only the shown job and its two neighbours exist on screen */
    const lay = (d = 0, move = true) => C.forEach((c, k) => { const r = rel(k), v = Math.abs(r) <= 1; c.classList.toggle('m', move && v && c.r !== undefined && Math.abs(c.r) <= 1 && Math.abs(r - c.r) <= 1); c.classList.toggle('v', v); c.style.transform = v ? `translate3d(${r * w + d}px,0,0)` : ''; if (v) c.style.setProperty('--k', calm ? 0 : cl(Math.abs(r + d / w) * 1.5).toFixed(3)); c.r = r; });
    const go = (k) => { i = (k + N) % N; lay(); C.forEach((c, n) => { c.classList.toggle('on', n === i); c.inert = n !== i; }); G.forEach((g, n) => { g.className = n < i ? 'd' : ''; }); void G[i].offsetWidth; G[i].className = 'n'; sec.style.setProperty('--mfg', getComputedStyle(C[i]).getPropertyValue('--fg')); warm(i); warm(i + 1); warm(i - 1); };
    /* it moves on after 3.6 s, waits while touched, hidden, out of view or stopped */
    const why = new Set(['away']), hold = (n, b) => { b ? why.add(n) : why.delete(n); sec.classList.toggle('held', why.size > 0); };
    sec.addEventListener('animationend', (e) => { if (e.animationName === 'fill') go(i + 1); });
    new IntersectionObserver((l) => hold('away', l[l.length - 1].intersectionRatio < .6), { threshold: [0, .6, 1] }).observe(sec); document.addEventListener('visibilitychange', () => hold('tab', document.hidden));
    pz.addEventListener('click', () => { const b = pz.getAttribute('aria-pressed') !== 'true'; pz.setAttribute('aria-pressed', b); pz.setAttribute('aria-label', b ? 'Spustit posouvání' : 'Zastavit posouvání'); hold('stop', b); buzz(5); });
    const size = () => { w = sec.clientWidth; lay(0, false); }; size(); go(0); addEventListener('resize', size); addEventListener('load', () => { warm(0); warm(1); warm(2); });
    const hint = $('.mhint'); new IntersectionObserver((l, o) => { if (l[0].intersectionRatio < .7) return; o.disconnect(); setTimeout(() => { if (hint.style.display !== 'none') { hint.classList.add('on'); sec.classList.add('hinting'); } }, 900); setTimeout(() => { hint.classList.remove('on'); sec.classList.remove('hinting'); }, 3700); }, { threshold: [.7] }).observe(sec);
    /* the fan leans as the phone is tilted, where the phone lets a page know without asking */
    if (!calm && window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) { let g0 = null, sm = 0; addEventListener('deviceorientation', (e) => { if (e.gamma === null || scrollY > 300) return; if (g0 === null) g0 = e.gamma; g0 += (e.gamma - g0) * .02; const v = cl((e.gamma - g0) * .5, -9, 9); if (Math.abs(v - sm) < .4) return; sm = v; fan.style.rotate = v.toFixed(1) + 'deg'; }); fan.style.transformOrigin = '50% 88%'; fan.style.transition = 'rotate .3s ease-out'; }
    /* tap right or left, or swipe: any sideways move at all lands on the next one */
    let zt = 0, zm = null; const look = (x, y) => { $('.ma', C[i]).style.transform = `translate3d(${(zm[0] - x) * .75}px,${(zm[1] - y) * .75}px,0)`; }, unlook = () => { clearTimeout(zt); if (!zm) return false; zm = null; $('.ma', C[i]).style.transform = ''; C[i].classList.remove('zoom'); sec.classList.remove('zoomed'); return true; };
    let x0 = null, y0 = 0, t0 = 0, d = 0, side = false; track.addEventListener('pointerdown', (e) => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; d = 0; side = false; hold('hand', true); clearTimeout(zt); const q = $('.ma', C[i]).getBoundingClientRect(); if (y0 > q.top - 20 && y0 < q.bottom + 20) zt = setTimeout(() => { zm = [q.left + q.width / 2, q.top + q.height / 2]; look(x0, y0); sec.classList.remove('hinting'); $('.mhint').classList.remove('on'); $('.mhint').style.display = 'none'; C[i].classList.add('zoom'); sec.classList.add('zoomed'); buzz(12); }, 330); });
    track.addEventListener('touchmove', (e) => { if (zm && e.cancelable) e.preventDefault(); }, { passive: false });
    track.addEventListener('pointermove', (e) => { if (x0 === null) return; if (zm) { look(e.clientX, e.clientY); return; } d = e.clientX - x0; if (Math.hypot(d, e.clientY - y0) > 7) clearTimeout(zt); if (!side) { if (Math.abs(d) < 5 || Math.abs(d) < Math.abs(e.clientY - y0)) return; side = true; track.classList.add('drag'); try { track.setPointerCapture(e.pointerId); } catch (x) {} } lay(d, false); });
    const drop = (e) => { if (x0 === null) return; track.classList.remove('drag'); if (unlook()) { x0 = null; side = false; hold('hand', false); return; } const tap = e.type === 'pointerup' && !side && Math.hypot(e.clientX - x0, e.clientY - y0) < 9 && e.timeStamp - t0 < 350; x0 = null; hold('hand', false); if (side) { void track.offsetWidth; go(i + (d < 0 ? 1 : -1)); buzz(6); } else if (tap) { go(i + (e.clientX > w * .34 ? 1 : -1)); buzz(6); } side = false; }; track.addEventListener('pointerup', drop); track.addEventListener('pointercancel', drop); track.addEventListener('dragstart', (e) => e.preventDefault()); track.addEventListener('contextmenu', (e) => e.preventDefault());
    $('.mprev').addEventListener('click', () => { go(i - 1); buzz(6); }); $('.mnext').addEventListener('click', () => { go(i + 1); buzz(6); }); sec.addEventListener('keydown', (e) => { if (/Arrow(Left|Right)/.test(e.key)) go(i + (e.key === 'ArrowRight' ? 1 : -1)); }); sec.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) hold('focus', true); }); sec.addEventListener('focusout', () => hold('focus', false));
    /* services: a deck on one rivet, the finger swings the top card away */
    const dk = $('.deck'), K = $$('.deck li'), dn = $('.dn'), dp = $('.dprev'), dx1 = $('.dnext'); let g = 0; dk.classList.add('live');
    const deck = (dr = 0, mv = true) => { K.forEach((c, n) => { const r = n - g; let a = r < 0 ? -112 : Math.min(r, 3) * 3.4; if (dr < 0 && r === 0) a = dr; if (dr < 0 && r > 0) a -= Math.min(1, -dr / 60) * 3.4; if (dr > 0 && r === -1) a = -112 + dr; if (dr > 0 && r >= 0) a += Math.min(1, dr / 60) * 3.4; const see = r > -1 && r < 4 || r === -1 && dr > 0; c.classList.toggle('m', mv && see); c.classList.toggle('o', mv && !see); c.classList.toggle('v', see); c.style.zIndex = 10 - n; c.style.transform = `rotate(${a.toFixed(2)}deg)`; c.inert = r !== 0; }); };
    const turn1 = (n) => { g = cl(n, 0, K.length - 1); deck(); $('b', dn).textContent = g + 1; dp.disabled = !g; dx1.disabled = g === K.length - 1; }; turn1(0); dp.addEventListener('click', () => { turn1(g - 1); buzz(6); }); dx1.addEventListener('click', () => { turn1(g + 1); buzz(6); });
    let qx = null, qy = 0, qd = 0, qs = false; dk.addEventListener('pointerdown', (e) => { if (e.target.closest('a')) return; qx = e.clientX; qy = e.clientY; qd = 0; qs = false; }); dk.addEventListener('pointermove', (e) => { if (qx === null) return; qd = e.clientX - qx; if (!qs) { if (Math.abs(qd) < 5 || Math.abs(qd) < Math.abs(e.clientY - qy)) return; qs = true; try { dk.setPointerCapture(e.pointerId); } catch (x) {} } const wall = qd < 0 && g === K.length - 1 || qd > 0 && !g; deck(wall ? qd * .04 : qd < 0 ? qd * .3 : Math.min(112, qd * .5), false); });
    const qe = () => { if (qx === null) return; qx = null; if (!qs) return; void dk.offsetWidth; turn1(g + (qd < 0 ? 1 : -1)); buzz(8); }; dk.addEventListener('pointerup', qe); dk.addEventListener('pointercancel', qe);
    new IntersectionObserver((l, o) => { if (!l[0].isIntersecting) return; o.disconnect(); if (!calm) setTimeout(() => { if (g || qx !== null) return; deck(-11); setTimeout(() => { if (!g && qx === null) deck(); }, 420); }, 500); }, { threshold: .7 }).observe(dk);
    /* sheet from the bottom */
    const sh = $('.sheet'), sb = $('.sb'), work = $('.s-work'); const close = () => { if (!sh.open) return; sh.classList.remove('up'); sb.style.transform = ''; setTimeout(() => { sh.close(); hold('sheet', false); }, 280); };
    $('.mdet').addEventListener('click', () => { const c = C[i]; $('h3', work).textContent = c.dataset.n; $('.who', work).textContent = c.dataset.w; $('.tx', work).textContent = c.dataset.t; $('.btn', work).href = 'mailto:marie@eskira.cz?subject=' + encodeURIComponent('Něco jako ' + c.dataset.n); hold('sheet', true); sh.showModal(); requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('up'))); buzz(8); });
    $('.sx').addEventListener('click', close); sh.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); sh.addEventListener('click', (e) => { if (e.target === sh) close(); });
    let sy = null, st = 0; sb.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button')) return; sy = e.clientY; st = e.timeStamp; sb.setPointerCapture(e.pointerId); }); sb.addEventListener('pointermove', (e) => { if (sy === null) return; sb.classList.add('drag'); sb.style.transform = `translateY(${Math.max(0, e.clientY - sy)}px)`; }); const let2 = (e) => { if (sy === null) return; const m = e.clientY - sy, q = m / Math.max(1, e.timeStamp - st); sy = null; sb.classList.remove('drag'); if (m > 90 || q > .5) close(); else sb.style.transform = ''; }; sb.addEventListener('pointerup', let2); sb.addEventListener('pointercancel', let2);
    /* the bar below shows where you are; the line above how far */
    const P = [$('.why'), $('.ms'), $('.mk'), $('.cli'), $('.how'), con], Z = P.map((e, k) => [e, k]).concat([[sec, 2]]), ds = $('.ds'), mark = (k, b) => { if (b) { T[k].setAttribute('aria-current', 'true'); ds.style.transform = `translate3d(${k * 100}%,0,0)`; ds.style.setProperty('--c', T[k].style.getPropertyValue('--c')); } else T[k].removeAttribute('aria-current'); ds.classList.toggle('on', T.some((a) => a.hasAttribute('aria-current'))); }, at = new IntersectionObserver((l) => l.sort((p, q) => p.isIntersecting - q.isIntersecting).forEach((x) => mark(Z.find((q) => q[0] === x.target)[1], x.isIntersecting)), { rootMargin: '-45% 0px -54% 0px' }); Z.forEach((q) => at.observe(q[0]));
    place = (k) => P[k].getBoundingClientRect().top + scrollY - ($('.mh').offsetHeight - 0) + 1;
    const bf = $('.bar i'); let q = false, H = 1; const meas = () => { H = Math.max(1, root.scrollHeight - innerHeight); }; meas(); addEventListener('load', meas); addEventListener('resize', meas); setTimeout(meas, 1500);
    addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; bf.style.transform = `scaleX(${(1 - cl(scrollY / H)).toFixed(4)})`; }); } }, { passive: true });
    /* ---- small life of the phone version. Everything runs on transform and opacity */
    root.classList.add('ph');
    if (!calm) {
      /* a tap leaves three inks that slide into register */
      const ink = document.createElement('div'); ink.className = 'ink'; ink.setAttribute('aria-hidden', 'true'); ink.innerHTML = '<i></i><i></i><i></i>'; document.body.append(ink); const off = [[-13, -7], [12, -9], [1, 14]];
      document.addEventListener('click', (e) => { if (!e.clientX && !e.clientY || e.target.closest('textarea,.sheet')) return; ink.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; [...ink.children].forEach((n, k) => { n.getAnimations().forEach((a) => a.cancel()); n.animate([{ transform: `translate(${off[k][0]}px,${off[k][1]}px) scale(.12)`, opacity: 1 }, { transform: `translate(${off[k][0] * .6}px,${off[k][1] * .6}px) scale(.7)`, opacity: 1, offset: .45 }, { transform: 'none', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' }); }); });
      /* the fan ripples between two reprints, so it is clear the cards can be pulled */
      let held = false; fan.addEventListener('pointerdown', () => { held = true; fan.classList.remove('wave'); }); addEventListener('pointerup', () => { held = false; }); addEventListener('pointercancel', () => { held = false; });
      const wave = () => { if (!busy && !held && !document.hidden && scrollY < 160) { fan.classList.add('wave'); setTimeout(() => fan.classList.remove('wave'), 1300); } }; setTimeout(() => { wave(); setInterval(wave, 6700); }, 3900);
      /* the logo folds while the page moves and springs open when it stops */
      const lg = $('.mh .logo'); let ls = 0, y1 = scrollY; addEventListener('scroll', () => { if (Math.abs(scrollY - y1) > 24) lg.classList.add('shut'); clearTimeout(ls); ls = setTimeout(() => { y1 = scrollY; lg.classList.remove('shut'); }, 160); }, { passive: true });
      /* parts that wait for you to reach them */
      $$('.ck label').forEach((n, k) => n.style.setProperty('--n', k));
      const see = new IntersectionObserver((l) => l.forEach((x) => { if (!x.isIntersecting) return; see.unobserve(x.target); x.target.classList.add('in'); }), { rootMargin: '0px 0px -12% 0px' }); $$('.ck,.ln').forEach((n) => see.observe(n));
    }
    new IntersectionObserver((l) => $('.end').style.setProperty('--es', l[0].isIntersecting ? '18.5deg' : '4deg'), { threshold: .35 }).observe($('.end'));
  }
})();
