(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, buzz = (n) => { try { navigator.vibrate?.(n); } catch (e) {} };
  /* the swatch book */
  const A = [{ bg: '#EDF1F4', ink: '#0B1D3A', bt: '#ffffff' }, { bg: '#F2AE2E', ink: '#0B1D3A', bt: '#ffffff', src: 'img/a1.webp' }, { bg: '#C4162E', ink: '#ffffff', bt: '#C4162E', src: 'img/a2.webp' }, { bg: '#0062AE', ink: '#ffffff', bt: '#0062AE', src: 'img/a3.webp' }];
  const fan = $('.fan'), S = $$('.s'), hero = $('.hero'), ground = $('.ground'), riv = $('.riv'), meta = $('meta[name=theme-color]'); let now = 0, turn = 0, busy = false, touched = false;
  const paint = (f, a) => { f.classList.toggle('blue', !a.src); if (a.src) $('img', f).src = a.src; };
  S.forEach((s) => { paint($('.fa', s), A[0]); });
  const ready = A.map((a) => { if (!a.src) return Promise.resolve(); const i = new Image(); i.src = a.src; return i.decode().catch(() => {}); });
  const theme = (a) => { root.style.setProperty('--ink', a.ink); root.style.setProperty('--bt', a.bt); meta.content = a.bg; };
  async function reprint(from = 0) {
    if (busy) return; busy = true; const n = (now + 1) % A.length, a = A[n]; await ready[n]; turn++;
    S.forEach((s, i) => { paint($(turn % 2 ? '.fb' : '.fa', s), a); s.style.setProperty('--d', Math.abs(i - from)); s.style.setProperty('--y', turn * 180 + 'deg'); }); riv.style.setProperty('--rv', turn * 90 + 'deg');
    const h = hero.getBoundingClientRect(), r = riv.getBoundingClientRect(), x = r.left - h.left + r.width / 2, y = r.top - h.top + r.height / 2; ground.classList.remove('go'); ground.style.cssText = `background:${a.bg};left:${x}px;top:${y}px;transform:scale(0)`; void ground.offsetWidth; ground.classList.add('go');
    ground.style.transform = `scale(${Math.hypot(Math.max(x, h.width - x), Math.max(y, h.height - y)) / 48})`; setTimeout(() => theme(a), calm ? 0 : 260); now = n; buzz(9);
    setTimeout(() => { hero.style.setProperty('--bg', a.bg); hero.style.background = a.bg; ground.classList.remove('go'); ground.style.transform = 'scale(0)'; busy = false; }, calm ? 60 : 960);
  }
  /* cards part under the finger or cursor */
  let hot = -1; const part = (k) => { if (k === hot) return; if (k >= 0 && hot >= 0) buzz(4); hot = k; S.forEach((s, i) => { const d = i - k; s.style.setProperty('--p', k < 0 || !d ? '0deg' : Math.sign(d) * 5.2 / Math.abs(d) + 'deg'); s.style.setProperty('--u', i === k ? '-5.5%' : '0px'); }); };
  const which = (e) => { const r = riv.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = r.top + r.height / 2 - e.clientY, sp = parseFloat(getComputedStyle(hero).getPropertyValue('--sp1')); return dy < 0 ? -1 : Math.max(0, Math.min(5, Math.round(Math.atan2(dx, dy) * 57.3 / sp + 2.5))); };
  fan.addEventListener('pointermove', (e) => part(which(e))); fan.addEventListener('pointerdown', (e) => { touched = true; part(which(e)); }); for (const n of ['pointerleave', 'pointerup', 'pointercancel']) fan.addEventListener(n, (e) => { if (n !== 'pointerup' || e.pointerType !== 'mouse') part(-1); });
  fan.addEventListener('click', (e) => { touched = true; reprint(e.detail ? Math.max(0, which(e)) : 0); });
  requestAnimationFrame(() => requestAnimationFrame(() => fan.style.setProperty('--o', 1)));
  if (!calm) setTimeout(() => { if (!touched && scrollY < 80) reprint(0); }, 1900);
  /* six taps on the logo, one for each letter */
  let taps = 0, tt; $('.logo').addEventListener('click', () => { clearTimeout(tt); tt = setTimeout(() => { taps = 0; }, 1500); if (++taps < 6) return; taps = 0; buzz([10, 40, 10, 40, 10]); S.forEach((s, i) => { s.style.transitionDelay = i * 60 + 'ms'; s.style.setProperty('--p', '360deg'); setTimeout(() => { s.style.transition = 'none'; s.style.setProperty('--p', '0deg'); void s.offsetWidth; s.style.transition = s.style.transitionDelay = ''; }, 1700); }); });
  /* pictures are uncovered by six strips, once */
  const io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -12% 0px' }); $$('.w').forEach((w) => io.observe(w));
  /* the box: drag or arrow keys, with a little inertia */
  const cw = $('#cube'), cube = $('.cube', cw); let ry = -32, rx = -13, v = 0, id = null, lx = 0, raf = 0; const draw = () => { cube.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; }, glide = () => { v *= .95; ry += v; draw(); raf = Math.abs(v) > .05 ? requestAnimationFrame(glide) : 0; };
  cw.addEventListener('pointerdown', (e) => { id = e.pointerId; lx = e.clientX; v = 0; cancelAnimationFrame(raf); raf = 0; cw.setPointerCapture(id); }); cw.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const d = (e.clientX - lx) * .55; lx = e.clientX; v = v * .4 + d * .6; ry += d; draw(); }); const drop = () => { if (id === null) return; id = null; if (!calm) glide(); }; cw.addEventListener('pointerup', drop); cw.addEventListener('pointercancel', drop);
  cw.addEventListener('keydown', (e) => { const k = { ArrowLeft: -8, ArrowRight: 8 }[e.key]; if (!k) return; e.preventDefault(); v = k; if (calm) { ry += k * 5; draw(); } else if (!raf) glide(); });
  /* copy the address */
  const mail = $('.mail'); mail.addEventListener('click', async () => { try { await navigator.clipboard.writeText(mail.dataset.m); } catch (e) { location.href = 'mailto:' + mail.dataset.m; return; } mail.classList.add('ok'); $('#say').textContent = 'Adresa je zkopírovaná.'; buzz(12); setTimeout(() => { mail.classList.remove('ok'); $('#say').textContent = ''; }, 1600); });
  $$('details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) buzz(6); }));
  const title = document.title; document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'Barva zasychá…' : title; });
})();
