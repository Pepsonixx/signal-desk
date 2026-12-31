/* a service card opens over the whole screen and folds back into itself */
export default function ({ phone, calm, buzz, lock }) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const box = $('.dts'), D = $$('.dt', box), U = $$('.dt-u', box), bar = $('.dt-bar', box), back = $('.dt-b', box), w2 = $('.dt-w2', box);
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, wait = (ms) => new Promise((f) => setTimeout(f, ms));
  const io = (t) => (t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2), out = (t) => 1 - (1 - t) ** 3;
  const nice = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  let cur = null, want = null, busy = false, leaving = false;
  /* every movement started here is written down, so all of it can be taken back at the end. Nothing is ever left on a card or on its text */
  const live = new Set(), clear = () => { live.forEach((a) => a.cancel()); live.clear(); }, till = (a, ms) => Promise.race([a.finished.catch(() => {}), wait(ms)]);
  const cards = () => $$('.sw,.deck li'), bare = (li) => cards().forEach((n) => { n.classList.toggle('opn', n === li); n.classList.remove('gone'); });

  /* the outline of the sheet: four corners travel on their own, the one at the rivet last, so it swings open like a swatch */
  const shape = (p, r, P, lag, rad) => {
    const from = [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]], to = [[P.left, P.top], [P.right, P.top], [P.right, P.bottom], [P.left, P.bottom]], span = 1 - Math.max(...lag), s = [];
    from.forEach((f, k) => { const e = io(cl((p - lag[k]) / span)), x = lerp(f[0], to[k][0], e) - P.left, y = lerp(f[1], to[k][1], e) - P.top, q = rad[k] * (1 - e), cx = x + (k === 0 || k === 3 ? q : -q), cy = y + (k < 2 ? q : -q); for (let i = 0; i <= 5; i++) { const a = Math.PI * (1 + k * .5 + i * .1); s.push(`${(cx + Math.cos(a) * q).toFixed(1)}px ${(cy + Math.sin(a) * q).toFixed(1)}px`); } });
    return `polygon(${s.join(',')})`;
  };
  const frames = (r, P, lag, rad, rev) => Array.from({ length: 31 }, (_, i) => ({ clipPath: shape(rev ? 1 - i / 30 : i / 30, r, P, lag, rad) }));
  const rad = phone ? [14, 14, 14, 42] : [12, 12, 12, 44], LG = [0, .07, .24, .26], LB = [.12, .3, .16, 0];
  const fly = (n, a) => { const b = n.getBoundingClientRect(), r = a.getBoundingClientRect(), k = parseFloat(getComputedStyle(a).fontSize) / parseFloat(getComputedStyle(n).fontSize); return `translate(${r.left - b.left}px,${r.top - b.top}px) scale(${k})`; };
  const dot = (h) => { const b = $('i', back).getBoundingClientRect(), r = h.getBoundingClientRect(); return `translate(${r.left + r.width / 2 - b.left - b.width / 2}px,${r.top + r.height / 2 - b.top - b.height / 2}px) scale(${r.width / b.width})`; };
  /* the hole of the card rides on the opening sheet: its place is always counted from the four corners, so it never leaves the colour */
  const ride = (hole, r, P, lag, rev) => {
    const b = $('i', back).getBoundingClientRect(), h = hole.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, u0 = (h.left + h.width / 2 - r.left) / r.width, v0 = (h.top + h.height / 2 - r.top) / r.height, u1 = (bx - P.left) / P.width, v1 = (by - P.top) / P.height, k0 = h.width / b.width, span = 1 - Math.max(...lag);
    const A = [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]], B = [[P.left, P.top], [P.right, P.top], [P.right, P.bottom], [P.left, P.bottom]];
    return Array.from({ length: 41 }, (_, n) => { const p = rev ? 1 - n / 40 : n / 40, C = A.map((a, k) => { const e = io(cl((p - lag[k]) / span)); return [lerp(a[0], B[k][0], e), lerp(a[1], B[k][1], e)]; }), e = io(cl((p - .12) / .88)), u = lerp(u0, u1, e), v = lerp(v0, v1, e), at = (i) => lerp(lerp(C[0][i], C[1][i], u), lerp(C[3][i], C[2][i], u), v); return { transform: `translate(${(at(0) - bx).toFixed(1)}px,${(at(1) - by).toFixed(1)}px) scale(${lerp(k0, 1, cl(e * 1.15)).toFixed(3)})` }; });
  };
  const rest = (d) => $$('.dt-s,.dt-tb,.dt-i>div,.dt-go', d), off = (b) => $$('main,header,.mh,.dock').forEach((n) => { n.inert = b; });
  const go = (n, k, o) => { const a = n.animate(k, { fill: 'both', ...o }); live.add(a); return a; };

  /* one wish at a time: open card n, or nothing. Whatever is clicked in the meantime only changes the wish, a movement is never cut in the middle */
  async function run() {
    if (busy) return; busy = true;
    while ((want && want.i) !== (cur && cur.i)) { try { if (cur) await hide(); else await show(want); } catch (e) { console.error(e); } clear(); if (!cur) reset(); }
    busy = false;
  }
  function reset() { box.classList.remove('on', 'run1', 'still'); D.forEach((d) => d.classList.remove('on')); bare(null); root.style.overflow = ''; off(false); lock(false); }

  async function show(w) {
    const { i, list, li } = w, d = D[i]; cur = w; buzz(9); setup(i); w2.href = $('.dt-w', d).href; ['--c', '--t'].forEach((v) => box.style.setProperty(v, getComputedStyle(d).getPropertyValue(v))); lock(true); turn(d, 0, true);
    if (calm || !d.animate) { box.classList.add('on', 'run1', 'still'); d.classList.add('on'); root.style.overflow = 'hidden'; off(true); d.focus({ preventScroll: true }); play(i); return; }
    bare(li); await wait(110); li.classList.add('gone'); box.classList.add('run1'); d.classList.add('on'); d.scrollTop = 0; const r = list.getBoundingClientRect(), P = d.getBoundingClientRect(), Q = D.map((n) => getComputedStyle(n).getPropertyValue('--c'));
    U.forEach((u, k) => { u.style.setProperty('--c', Q[(i + 1 + k) % 6]); go(u, frames(r, P, LG, rad), { duration: 640, delay: k * 85 }); });
    const main = go(d, frames(r, P, LG, rad), { duration: 760, delay: 190 }), ez = 'cubic-bezier(.62,0,.12,1)';
    go($('.dt-l', d), { transform: [fly($('.dt-l', d), $('b', li)), 'none'] }, { duration: 700, delay: 300, easing: ez }); go($('h2', d), { transform: [fly($('h2', d), $('h3', li)), 'none'] }, { duration: 700, delay: 330, easing: ez });
    const bi = $('i', back); if (phone) go(bi, [{ transform: dot($('.hole', li)), backgroundColor: '#fff' }, { backgroundColor: '#0B1D3A', offset: .4 }, { transform: 'none', backgroundColor: '#0B1D3A' }], { duration: 700, delay: 60, easing: 'cubic-bezier(.4,0,.15,1)' }); else { go(bi, ride($('.hole', li), r, P, LG), { duration: 760, delay: 190 }); go(bi, { scale: [1, 1.16, .96, 1] }, { duration: 420, delay: 930, easing: 'ease-out' }); } go(bi, { boxShadow: ['inset 0 2px 4px rgba(11,29,58,.45)', 'inset 0 0 0 rgba(11,29,58,0)'] }, { duration: 300, delay: 190 }); go($('svg', bi), { opacity: [0, 1], transform: ['translateX(14px)', 'none'] }, { duration: 320, delay: phone ? 560 : 900, easing: 'ease-out' }); go($('span', back), { opacity: [0, 1], transform: ['translateX(-14px)', 'none'] }, { duration: 320, delay: phone ? 620 : 960, easing: 'ease-out' });
    if (phone) { go(bar, { backgroundColor: ['rgba(255,255,255,0)', '#fff'], borderColor: ['rgba(220,226,232,0)', '#DCE2E8'] }, { duration: 260, delay: 260 }); go(w2, { opacity: [0, 1], transform: ['translateY(20px)', 'none'] }, { duration: 340, delay: 700, easing: 'ease-out' }); }
    go($('.dt-x', d), { transform: ['translate(34px,90px) rotate(8deg)', 'none'], opacity: [0, 1] }, { duration: 760, delay: 520, easing: 'cubic-bezier(.2,1.15,.35,1)' });
    rest(d).forEach((n, k) => go(n, { transform: ['translateY(30px)', 'none'], opacity: [0, 1] }, { duration: 460, delay: 600 + k * 60, easing: 'cubic-bezier(.2,.8,.2,1)' })); box.classList.add('on'); off(true);
    await till(main, 1300); box.classList.add('still'); root.style.overflow = 'hidden'; await wait(300); if (want === cur) play(i); await wait(260); if (want === cur) d.focus({ preventScroll: true });
  }

  async function hide() {
    stop(); const { i, list, li, d = D[i], last } = cur; buzz(6); root.style.overflow = ''; const home = () => (last && last.isConnected && last !== document.body ? last : $('.mo', li)).focus?.({ preventScroll: true });
    if (calm || !d.animate) { cur = null; reset(); home(); return; }
    go($(d.classList.contains('bk2') ? '.dt-i' : '.dt-x', d), { transform: ['none', 'translate(20px,70px) rotate(7deg)'], opacity: [1, 0] }, { duration: 260, easing: 'ease-in' }); rest(d).forEach((n) => go(n, { opacity: [1, 0] }, { duration: 150 })); go($('span', back), { opacity: [1, 0] }, { duration: 140 }); if (phone) go(w2, { opacity: [1, 0] }, { duration: 140 });
    await wait(130); d.scrollTop = 0; box.classList.remove('still'); const r = list.getBoundingClientRect(), P = d.getBoundingClientRect(), ez = 'cubic-bezier(.7,0,.2,1)';
    U.forEach((u, k) => go(u, frames(r, P, LB, rad, true), { duration: 560, delay: 170 - k * 80 })); const main = go(d, frames(r, P, LB, rad, true), { duration: 600 });
    const bi = $('i', back); go($('.dt-l', d), { transform: ['none', fly($('.dt-l', d), $('b', li))] }, { duration: 590, easing: ez }); go($('h2', d), { transform: ['none', fly($('h2', d), $('h3', li))] }, { duration: 590, easing: ez }); go($('svg', bi), { opacity: [1, 0] }, { duration: 160 }); if (phone) go(bi, [{ transform: 'none', backgroundColor: '#0B1D3A' }, { backgroundColor: '#0B1D3A', offset: .45 }, { transform: dot($('.hole', li)), backgroundColor: '#fff' }], { duration: 600, easing: 'cubic-bezier(.6,0,.2,1)' }); else go(bi, ride($('.hole', li), r, P, LB, true), { duration: 600 }); go(bi, { boxShadow: ['inset 0 0 0 rgba(11,29,58,0)', 'inset 0 2px 4px rgba(11,29,58,.45)'] }, { duration: 220, delay: 380 }); if (phone) go(bar, { backgroundColor: ['#fff', 'rgba(255,255,255,0)'], borderColor: ['#DCE2E8', 'rgba(220,226,232,0)'] }, { duration: 240, delay: 260 });
    await Promise.all([till(main, 1100), wait(700)]); cur = null; reset(); clear(); if (!want) home();
    /* the card is back on its rivet and swings a little. No fill: it ends on its own */
    list.style.transformOrigin = phone ? '38px calc(100% - 36px)' : '44px calc(100% - 44px)'; list.animate({ rotate: ['0deg', '-2.6deg', '1.2deg', '-.4deg', '0deg'] }, { duration: 620, easing: 'ease-out' });
  }

  const open = (i, list, li) => { if (want) return; want = { i, list, li, last: document.activeElement }; history.pushState({ dt: i }, ''); run(); };
  const shut = () => { want = null; run(); };
  /* reloaded with a card open: start clean */
  if (history.state && history.state.dt !== undefined) history.replaceState(null, '');
  /* phones: the white sheet has two faces, it turns over like a card */
  const turn = (d, k, still) => { const T = $$('.dt-tb button', d); T.forEach((b, n) => b.setAttribute('aria-selected', n === k)); if (d.classList.contains('bk2') === !!k) return; const now = k ? $('.dt-x', d) : $('.dt-i', d), nxt = k ? $('.dt-i', d) : $('.dt-x', d), s = k ? 1 : -1; if (calm || still) { d.classList.toggle('bk2', !!k); return; }
    now.animate({ transform: ['perspective(1100px) rotateY(0deg)', `perspective(1100px) rotateY(${-88 * s}deg)`] }, { duration: 170, easing: 'ease-in' }).finished.then(() => { d.classList.toggle('bk2', !!k); nxt.animate({ transform: [`perspective(1100px) rotateY(${88 * s}deg)`, 'perspective(1100px) rotateY(0deg)'] }, { duration: 330, easing: 'cubic-bezier(.2,1.2,.4,1)' }); }, () => {}); };
  D.forEach((d) => $$('.dt-tb button', d).forEach((b, k) => b.addEventListener('click', () => { buzz(6); turn(d, k); })));
  const out1 = () => { if (leaving || !want) return; if (history.state && history.state.dt !== undefined) { leaving = true; setTimeout(() => { leaving = false; }, 500); history.back(); } else shut(); };
  back.addEventListener('click', out1); addEventListener('popstate', () => { leaving = false; shut(); }); addEventListener('keydown', (e) => { if (cur === null) return; if (e.key === 'Escape') out1(); if (e.key === 'Tab') { const F = $$('a,button,input', D[cur.i]).concat([back, w2]).filter((n) => n.offsetParent), k = F.indexOf(document.activeElement); if (k < 0 || !e.shiftKey && k === F.length - 1 || e.shiftKey && k === 0) { e.preventDefault(); F[e.shiftKey && k >= 0 ? F.length - 1 : 0].focus(); } } });

  /* ---------------- things to play with */
  let demo = 0; const stop = () => { cancelAnimationFrame(demo); demo = 0; };
  const drive = (r, pts, ms) => { if (calm) { r.value = pts[pts.length - 1]; r.oninput(); return; } stop(); const t0 = performance.now(), n = pts.length - 1; const f = (t) => { const p = cl((t - t0) / ms) * n, k = Math.min(n - 1, Math.floor(p)), e = p - k; r.value = lerp(pts[k], pts[k + 1], e < .5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2); r.oninput(); if (p < n) demo = requestAnimationFrame(f); }; demo = requestAnimationFrame(f); };
  const slider = (r, fn) => { r.oninput = () => { r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%'); fn(+r.value); }; for (const n of ['pointerdown', 'keydown']) r.addEventListener(n, stop); r.oninput(); };
  const note = (i, s) => { const a = $('.dt-w', D[i]), h = 'mailto:marie@eskira.cz?subject=' + encodeURIComponent(a.dataset.s0) + '&body=' + encodeURIComponent('Dobrý den,\n\nzajímá mě: ' + s + '\n\n'); a.href = h; if (cur && cur.i === i) w2.href = h; };
  const head = (h, s) => { const n = $('span', h); if (n.textContent === s) return; const had = n.textContent; n.textContent = s; if (had && !calm) n.animate({ transform: ['translateY(105%)', 'none'] }, { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  const seg = (x, name, fn) => $$(`input[name=${name}]`, x).forEach((n) => n.addEventListener('change', () => { buzz(5); fn(+n.value); }));
  const PLAY = [], SET = [
    (x) => { const T = ['Nejdřív tužka. Hledáme tvar, který funguje i malý a v jedné barvě.', 'Pak barvy a písmo. Zkoušíme je na skutečných věcech, ne jen na obrazovce.', 'Nakonec tisková data: spadávka, ořezové značky a barvy v CMYK. Tiskárnu nic nepřekvapí.'], set = (k) => { x.dataset.a = k; $('.dt-cap', x).textContent = T[k]; }; let t = []; seg(x, 'at', (k) => { t.forEach(clearTimeout); set(k); }); set(0); PLAY[0] = () => { if (calm || x.p) return; x.p = 1; [1, 2].forEach((k) => t.push(setTimeout(() => { $$('input', x)[k].checked = true; set(k); }, k * 1700))); }; },
    (x) => {
      const TH = [1000, 1000, 300], NM = ['Vizitky', 'Letáky', 'Brožury'], r = $('.pr-r', x), o = $('output', x), v = $('.pr-v', x), h = $('.pr-h', x), two = $('.pr-2', x); let k = 1, m = '';
      const num = (q) => { const n = 10 ** (1 + q / 1000 * 3.30103), s = n < 100 ? 5 : n < 500 ? 10 : n < 1000 ? 50 : n < 5000 ? 100 : 500; return Math.round(n / s) * s; };
      const upd = () => { const n = num(+r.value), t = TH[k], w = n < t * .7 ? 'd' : n > t * 1.5 ? 'o' : 'b', s = nice(n); o.textContent = s; r.setAttribute('aria-valuetext', s + ' kusů'); v.style.setProperty('--h', (.05 + .95 * r.value / 1000).toFixed(3)); if (w !== m) { if (m) buzz(8); m = w; v.dataset.m = two.dataset.m = w; head(h, w === 'd' ? 'Vyplatí se digitál' : w === 'o' ? 'Vyplatí se ofset' : 'Na hraně, spočítáme obojí'); }
note(1, `${NM[k]}, ${s} kusů`); };
      slider(r, upd); seg(x, 'pt', (q) => { stop(); k = q; upd(); }); PLAY[1] = () => { if (!x.p) { x.p = 1; drive(r, [515, 180, 900, 515], 3400); } };
    },
    (x) => { const o = $('.wb-t output', x), v = $('.wb-v', x); let was = 7900, id = 0; const upd = () => { const a = $('input[name=wb]:checked', x), X = $$('.wb-x input[data-p]:checked', x), ho = $('.wb-h input', x), to = +a.dataset.p + X.reduce((s, n) => s + +n.dataset.p, 0), from = was, t0 = performance.now(); was = to; v.dataset.m = a.value; cancelAnimationFrame(id); const f = (t) => { const p = calm ? 1 : cl((t - t0) / 420); o.textContent = nice(p < 1 ? Math.round(lerp(from, to, out(p)) / 100) * 100 : to); if (p < 1) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); note(2, [a.nextElementSibling.firstChild.textContent, ...X.map((n) => n.value)].join(', ') + `, orientačně od ${nice(to)} Kč bez DPH` + (ho.checked ? ` a k tomu hosting a doména za ${nice(ho.dataset.y)} Kč ročně` : '')); }; $$('input', x).forEach((n) => n.addEventListener('change', () => { buzz(5); upd(); })); upd(); },
    (x) => { const v = $('.bx-v', x), c = $('.dt-cap', x), r = $('.bx-r1', x), part = (f, a, b) => { const t = cl((f - a) / (b - a)); return t * t * (3 - 2 * t); }; slider(r, (q) => { const f = q / 1000; for (const [n, a, b] of [['s', 0, .5], ['b', .3, .75], ['l', .55, 1], ['f', .05, 1]]) v.style.setProperty('--' + n, part(f, a, b).toFixed(4)); v.style.setProperty('--o', cl(1 - f * 2.2).toFixed(2)); { const c = (t) => Math.cos(t * Math.PI / 2), s = c(part(f, 0, .5)), l = c(part(f, .55, 1)), w = part(f, .05, 1), k = $('.bx-f', x).offsetWidth || 1, H = 1.05 + 1.84 * l + .5 * w, W = 1 + 1.84 * s + s * c(part(f, .3, .75)) + .55 * w; v.style.setProperty('--z', Math.min(1 + .85 * w, v.clientHeight * .96 / (k * H * (1 + .1 * w)), v.clientWidth * .97 / (k * W * (1 + .06 * w))).toFixed(4)); } const s = f < .12 ? 'Každý obal začíná jako plochý list. Růžově jsou ohyby a hrany výseku.' : f < .9 ? 'Po ohybech se list postupně složí do tvaru.' : 'Hotovo. Tahle krabička je Vůně zimy pro Megafyt Pharma.'; if (c.textContent !== s) c.textContent = s; r.setAttribute('aria-valuetext', Math.round(f * 100) + ' % složeno'); }); new ResizeObserver(() => r.oninput()).observe(v); PLAY[3] = () => { if (!x.p) { x.p = 1; drive(r, [0, 1000], 2600); } }; },
    (x) => { const r = $('.bk-r', x), o = $('output', x), b = $('.bk', x), h = $('.pr-h', x), c = $('.dt-cap', x); let m = ''; slider(r, (q) => { const n = Math.round(q / 4) * 4, mm = Math.max(1, Math.round(n / 2 * .1)), w = n <= 56 ? 's' : n > 80 ? 'v' : 'o', hard = w === 'v'; o.textContent = n; r.setAttribute('aria-valuetext', n + ' stran'); b.style.setProperty('--z', 3 + n / 2 * .1 * 2.4 + (hard ? 5 : 0) + 'px'); b.style.setProperty('--e', hard ? '6px' : '0px'); if (w !== m) { if (m) buzz(8); m = w; head(h, w === 's' ? 'Šitá vazba' : hard ? 'Vázaná vazba' : 'Jde obojí'); } c.textContent = w === 's' ? 'Listy se přeloží a ve hřbetu sešijí. Sešit je lehký a dobře se otevírá, třeba časopis nebo program.' : hard ? `Listy se spojí do knižního bloku a dostanou pevné desky. Vydrží roky na polici, hřbet má asi ${mm} mm.` : 'Tady záleží na papíru a na tom, jak dlouho má vydržet. Poradíme.'; note(4, `publikace, asi ${n} stran`); }); PLAY[4] = () => { if (!x.p) { x.p = 1; drive(r, [48, 320, 120], 2800); } }; },
    (x) => { const I = $$('.ar-v img', x), B = $$('.ar-t button', x), N = ['Jan Chovanec', 'Věra Kotlárová', 'Miluše Chovancová'], R = $$('input[name=ar]', x), c = $('.dt-cap', x); let cur1 = -1;
      const show = (n, quiet) => { if (n === cur1) return; const a = Math.floor(n / 4), old = I[cur1], im = I[n], dir = n > cur1 ? 1 : -1; B.forEach((b, k) => { b.hidden = Math.floor(k / 4) !== a; b.setAttribute('aria-pressed', k === n); }); R[a].checked = true; c.textContent = im.alt.split(': ')[1] + '.';
        for (const k of [n, n + 1, n - 1]) if (I[k]) I[k].loading = 'eager'; I.forEach((m) => m.classList.toggle('on', m === im)); cur1 = n; note(5, `obraz, ${N[a]}, číslo ${n % 4 + 1}`);
        if (quiet || calm || !old) return; old.animate({ opacity: [1, 0], transform: ['none', `translate(${-60 * dir}px,30px) rotate(${-7 * dir}deg)`] }, { duration: 230, easing: 'ease-in' }); im.animate({ opacity: [0, 1, 1, 1, 1], transform: [`translate(${50 * dir}px,-26px) rotate(${6 * dir}deg)`, `rotate(${-2.4 * dir}deg)`, `rotate(${1.1 * dir}deg)`, `rotate(${-.4 * dir}deg)`, 'none'] }, { duration: 720, easing: 'ease-out' }); };
      R.forEach((r, k) => r.addEventListener('change', () => { buzz(5); show(k * 4); })); B.forEach((b, k) => b.addEventListener('click', () => { buzz(5); show(k); })); const v = $('.ar-v', x); let dx = null; v.addEventListener('click', () => { if (dx === 'moved') { dx = null; return; } buzz(5); show((cur1 + 1) % 12); }); v.addEventListener('pointerdown', (e) => { dx = e.clientX; }); v.addEventListener('pointerup', (e) => { const m = e.clientX - dx; if (Math.abs(m) > 34) { dx = 'moved'; buzz(5); show((cur1 + (m < 0 ? 1 : 11)) % 12); } }); show(0, true); }];
  const done = []; function setup(i) { if (done[i]) return; done[i] = 1; SET[i]($('.dt-x', D[i])); } function play(i) { if (PLAY[i]) PLAY[i](); }
  return { open, shut };
}
