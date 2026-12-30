// Logos as stickers you can throw around. Runs only while something moves.
const NAMES = ['ochotnici', 'mia', 'seminko', 'pony', 'super', 'fytona', 'home4', 'kuks', 'parket'];
const SPOTS = [[.2, .2], [.62, .1], [.8, .42], [.42, .5], [.1, .62], [.6, .74], [.24, .86], [.84, .8], [.44, .14]];
export function stickers(box, haptic = () => {}, base = 'img/', size = .13) {
  if (!box) return; const RM = matchMedia('(prefers-reduced-motion: reduce)').matches; let raf = 0, top = 10;
  const L = NAMES.map((n, i) => { const el = new Image(); el.src = `${base}s_${n}.webp`; el.alt = ''; el.draggable = false; el.className = 'st'; box.append(el); return { el, x: 0, y: 0, vx: 0, vy: 0, r: (i * 47) % 36 - 18, vr: 0, s: 1, d: false, i }; });
  const place = () => { const W = box.clientWidth, H = box.clientHeight, w = Math.max(92, Math.min(190, Math.sqrt(W * H) * size)); L.forEach((o) => { const k = o.el.naturalWidth && o.el.naturalHeight / o.el.naturalWidth || .6; o.w = w * (k > .8 ? .8 : 1.08); o.h = o.w * k; o.el.style.width = o.w + 'px'; if (!o.moved) { o.x = SPOTS[o.i][0] * W; o.y = SPOTS[o.i][1] * H; } draw(o); }); };
  const draw = (o) => { o.el.style.transform = `translate(${o.x - o.w / 2}px,${o.y - o.h / 2}px) rotate(${o.r}deg) scale(${o.s})`; };
  const step = () => { const W = box.clientWidth, H = box.clientHeight; let live = false;
    for (const o of L) { const to = o.d ? 1.16 : 1; o.s += (to - o.s) * .22; if (!o.d) { o.x += o.vx; o.y += o.vy; o.r += o.vr; o.vx *= .955; o.vy *= .955; o.vr *= .95;
        const hx = o.w * .4, hy = o.h * .4; if (o.x < hx || o.x > W - hx) { o.x = Math.min(W - hx, Math.max(hx, o.x)); if (Math.abs(o.vx) > 2) haptic(); o.vx *= -.62; o.vr += o.vy * .12; } if (o.y < hy || o.y > H - hy) { o.y = Math.min(H - hy, Math.max(hy, o.y)); if (Math.abs(o.vy) > 2) haptic(); o.vy *= -.62; o.vr -= o.vx * .12; } }
      if (o.d || Math.abs(o.vx) + Math.abs(o.vy) + Math.abs(o.vr) > .08 || Math.abs(to - o.s) > .004) live = true; draw(o); }
    raf = live ? requestAnimationFrame(step) : 0; };
  const wake = () => { raf ||= requestAnimationFrame(step); };
  L.forEach((o) => { const el = o.el; el.addEventListener('load', place);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); const b = box.getBoundingClientRect(); o.d = true; o.moved = true; o.ox = e.clientX - b.left - o.x; o.oy = e.clientY - b.top - o.y; o.lx = e.clientX; o.ly = e.clientY; o.vx = o.vy = 0; el.style.zIndex = ++top; el.classList.add('up'); haptic(); wake(); });
    el.addEventListener('pointermove', (e) => { if (!o.d) return; const b = box.getBoundingClientRect(); o.x = e.clientX - b.left - o.ox; o.y = e.clientY - b.top - o.oy; o.vx = o.vx * .5 + (e.clientX - o.lx) * .5; o.vy = o.vy * .5 + (e.clientY - o.ly) * .5; o.r += (e.clientX - o.lx) * .12; o.lx = e.clientX; o.ly = e.clientY; });
    const end = () => { if (!o.d) return; o.d = false; if (RM) o.vx = o.vy = 0; o.vr = o.vx * .25; el.classList.remove('up'); wake(); }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); });
  let w = 0; new ResizeObserver(() => { if (box.clientWidth !== w) { w = box.clientWidth; place(); } }).observe(box); return { L, wake };
}
