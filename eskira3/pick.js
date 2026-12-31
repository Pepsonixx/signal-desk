/* every address, number and place opens a small swatch book of ways to use it, picked for the device in hand. Below that, the letter that writes itself */
export default function ({ phone, calm, buzz }) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement, en = root.dataset.l === 'en', t = (c, e) => (en ? e : c);
  const ua = navigator.userAgent, touch = navigator.maxTouchPoints > 1, ios = /iPhone|iPad/.test(ua) || (/Macintosh/.test(ua) && touch), droid = /Android/.test(ua), mac = /Macintosh/.test(ua) && !ios, win = /Windows/.test(ua), hand = ios || droid;
  const E = encodeURIComponent, C = ['#7AD3F7', '#00B5F0', '#0089D0', '#0062AE', '#14489C', '#0B1D3A'], ADR = 'Mirovická 1712/5, 182 00 Praha 8', TEL = '+420 284 681 628';
  const ic = { tab: 'M7 17 17 7M9 7h8v8', app: 'M5 12h13M13 6l6 6-6 6', copy: 'M9 9h10v11H9zM15 9V4H5v11h4', ok: 'M5 13l5 5L20 7', card: 'M12 4v11M7 11l5 5 5-5M5 20h14' }, svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ic[n]}"/></svg>`;
  const keep = { get: () => { try { return localStorage.getItem('eskira-mail'); } catch (e) { return null; } }, set: (v) => { try { localStorage.setItem('eskira-mail', v); } catch (e) {} } };

  /* what can be done with it. The first line always copies */
  const mail = (href, letter) => {
    const u = new URL(href), to = decodeURIComponent(u.pathname), q = (k) => { const m = u.search.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : ''; }, su = q('subject'), bo = q('body');
    const W = {
      gmail: { n: 'Gmail', h: `https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=${E(to)}&su=${E(su)}&body=${E(bo)}` },
      seznam: { n: 'Seznam Email', h: 'https://email.seznam.cz/newMessageScreen?mailto=' + E(href) },
      outlook: { n: 'Outlook', h: `https://outlook.live.com/mail/0/deeplink/compose?to=${E(to)}&subject=${E(su)}&body=${E(bo)}` },
      app: { n: ios ? t('Mail v telefonu', 'Mail on this phone') : droid ? t('Aplikace v telefonu', 'App on this phone') : mac ? 'Apple Mail' : t('Jiný e-mail v počítači', 'Other mail app'), h: href, i: 'app' },
      gapp: { n: t('Aplikace Gmail', 'Gmail app'), h: `googlegmail:///co?to=${E(to)}&subject=${E(su)}&body=${E(bo)}`, i: 'app' } };
    /* never more than three */
    let o = ios ? ['app', 'gapp'] : droid ? ['app'] : ['gmail', en ? 'outlook' : 'seznam', 'app'];
    const l = keep.get(); if (o.includes(l)) o = [l, ...o.filter((k) => k !== l)];
    const R = o.map((k) => ({ ...W[k], id: k, s: k === l ? t('naposledy', 'last time') : '' })); if (letter) R.push({ n: t('Jen zkopírovat text', 'Just copy the text'), c: `${su}\n\n${bo.trim()}`, i: 'copy' });
    return { v: to, c: to, say: t('Adresa je zkopírovaná', 'Address copied'), l: t('Odkud to pošlete?', 'Where do you send it from?'), head: letter, R };
  };
  const tel = () => ({ v: TEL, c: TEL, say: t('Číslo je zkopírované', 'Number copied'), l: t('Telefon', 'Phone'), R: [{ n: t('Zavolat z počítače', 'Call from this computer'), h: 'tel:' + TEL.replace(/ /g, ''), i: 'app' }, { n: t('Uložit do kontaktů', 'Save to contacts'), h: 'eskira.vcf', i: 'card' }] });
  const map = () => {
    const G = { n: t('Mapy Google', 'Google Maps'), h: 'https://www.google.com/maps/search/?api=1&query=' + E('Mirovická 1712/5, Praha 8') }, S = { n: 'Mapy.com', h: 'https://mapy.com/fnc/v1/search?query=' + E(ADR) }, A = { n: t('Apple Mapy', 'Apple Maps'), h: 'https://maps.apple.com/?q=ESKIRA&address=' + E(ADR) };
    return { v: ADR, c: 'ESKIRA s.r.o., ' + ADR, say: t('Adresa je zkopírovaná', 'Address copied'), l: t('Kde otevřít mapu?', 'Open the map in'), R: ios || mac ? [A, ...(en ? [G, S] : [S, G])] : en ? [G, S] : [S, G] };
  };

  let cur = null; const say = $('#say');
  async function copy(b, text, msg) { let ok = true; try { await navigator.clipboard.writeText(text); } catch (e) { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; (cur ? cur.box : document.body).append(a); a.select(); try { ok = document.execCommand('copy'); } catch (x) { ok = false; } a.remove(); } done(b, ok ? msg : text, ok); if (ok) buzz(12); }
  function done(b, msg, ok = true) { b.classList.add('ok'); $('b', b).textContent = msg; if (ok) $('svg', b).outerHTML = svg('ok'); say.textContent = msg; const me = cur; setTimeout(() => { if (cur === me) shut(); say.textContent = ''; }, 1500); }

  function open(el, d, at, onshut) {
    shut(true); const host = at ? at.host : el.closest('dialog') || document.body, box = document.createElement('div'); box.className = 'pk' + (phone ? ' pkp' : ''); buzz(8);
    const row = (r, k) => `<${r.h ? 'a' : 'button type="button"'} class="pk-i" role="menuitem" style="--c:${C[k + (d.R.length < 5 ? 1 : 0)]};--t:${k + (d.R.length < 5 ? 1 : 0) < 2 ? '#0B1D3A' : '#fff'};--n:${k + 1}"${r.h ? ` href="${r.h.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"${/^http/.test(r.h) ? ' target="_blank" rel="noopener"' : /vcf$/.test(r.h) ? ' download' : ''}` : ''}><b>${r.n}</b>${r.s ? `<small>${r.s}</small>` : ''}${svg(r.i || 'tab')}</${r.h ? 'a' : 'button'}>`;
    box.innerHTML = `<div class="pk-b"></div><div class="pk-m" role="menu" aria-label="${d.l}">${d.head ? `<p class="pk-h"><b>${d.l}</b><small>${t('Zpráva už je napsaná.', 'Your message is already written.')}</small></p>` : `<button type="button" class="pk-i pk-c" role="menuitem" style="--n:0"><span><b>${d.v}</b><small>${t('Zkopírovat', 'Copy')}</small></span>${svg('copy')}</button>`}${d.R.map(row).join('')}</div>`;
    host.append(box); const m = $('.pk-m', box), I = $$('.pk-i', m), S = [...m.children], O = d.head ? 0 : 1;
    if (at) { m.style.left = at.left - m.offsetWidth / 2 + 'px'; m.style.top = at.top + 'px'; box.ride = m.animate({ transform: [`translateY(${-at.dy}px)`, 'none'] }, { duration: at.ms, easing: at.ease, fill: 'both' }); } else if (!phone) { const r = el.getBoundingClientRect(), h = m.offsetHeight, w = m.offsetWidth, up = r.bottom + 10 + h > innerHeight - 12 && r.top - h - 10 > 12; m.style.left = Math.max(14, Math.min(innerWidth - w - 14, r.left)) + 'px'; m.style.top = (up ? r.top - h - 10 : Math.max(12, Math.min(r.bottom + 10, innerHeight - h - 12))) + 'px'; box.up = up; }
    cur = { box, el, m, I, S, y: scrollY + (at ? at.slide : 0), onshut, back: document.activeElement }; el.setAttribute('aria-expanded', 'true'); if (!calm) swing(S, false, box.up); requestAnimationFrame(() => box.classList.add('on')); if (!root.classList.contains('ptr')) I[0].focus({ preventScroll: true });
    if (O) I[0].addEventListener('click', () => copy(I[0], d.c, d.say)); d.R.forEach((r, k) => I[k + O].addEventListener('click', () => { buzz(8); if (r.c) { copy(I[k + O], r.c, t('Dopis je zkopírovaný', 'Letter copied')); return; } if (r.id) keep.set(r.id); done(I[k + O], /^http/.test(r.h) ? t('Otevřeno v nové záložce', 'Opened in a new tab') : /vcf$/.test(r.h) ? t('Staženo', 'Downloaded') : t('Otevírám', 'Opening')); }));
    $('.pk-b', box).addEventListener('click', () => shut());
  }
  /* the strips lie on one rivet and slide out from under the first one */
  const swing = (I, back, up) => I.map((n, k) => { const j = up ? I.length - 1 - k : k, y = phone ? 90 + k * 8 : (up ? 1 : -1) * j * 56, f = { transform: phone ? `translateY(${y}px)` : `translateY(${y}px) rotate(${(up ? 1 : -1) * j * 2.4}deg)`, opacity: phone || j ? 0 : 1 }, z = { transform: 'none', opacity: 1 }; return n.animate(back ? [z, f] : [f, z], back ? { duration: 170, delay: (I.length - 1 - j) * 14, easing: 'ease-in', fill: 'both' } : { duration: phone ? 320 : 380, delay: j * (phone ? 26 : 34), easing: phone ? 'cubic-bezier(.2,.8,.2,1)' : 'cubic-bezier(.2,1.15,.35,1)', fill: 'backwards' }); });
  function shut(now) { if (!cur) return; const { box, el, S, onshut, back } = cur; cur = null; el.removeAttribute('aria-expanded'); box.classList.remove('on'); box.style.pointerEvents = 'none'; if (box.contains(document.activeElement)) back?.focus?.({ preventScroll: true }); if (!now && !calm) { swing(S, true, box.up); box.ride?.reverse(); } setTimeout(() => box.remove(), now || calm ? 0 : 280); onshut?.(); }
  addEventListener('scroll', () => { if (cur && !phone && Math.abs(scrollY - cur.y) > 60) shut(); }, { passive: true }); addEventListener('resize', () => { if (cur && !phone) shut(true); }); addEventListener('popstate', () => shut(true));
  document.addEventListener('pointerdown', (e) => { if (cur && !cur.box.contains(e.target) && !cur.el.contains(e.target)) shut(); }, true);
  addEventListener('keydown', (e) => { if (!cur) return; const { I } = cur, k = I.indexOf(document.activeElement), go = (n) => { e.preventDefault(); e.stopImmediatePropagation(); root.classList.remove('ptr'); I[(n + I.length) % I.length].focus({ preventScroll: true }); }; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); shut(); } else if (e.key === 'ArrowDown' || e.key === 'Tab' && !e.shiftKey) go(k + 1); else if (e.key === 'ArrowUp' || e.key === 'Tab') go(k < 0 ? I.length - 1 : k - 1); }, true);
  document.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a || a.closest('.pk') || e.metaKey || e.ctrlKey || e.shiftKey) return; const h = a.getAttribute('href') || '', d = /^mailto:/.test(h) ? () => mail(a.href) : /^tel:/.test(h) && !hand ? tel : a.id === 'map' ? map : null; if (!d) return; e.preventDefault(); e.stopPropagation(); if (cur && cur.el === a) shut(); else open(a, d(), null); }, true);

  /* ---------------- the letter */
  const ask = $('.ask'), L = $('.ltr'), P = $('.lp', L), w = $('.l-w', L), tx = $('.l-t', L), s = $('.l-s', L), area = $('textarea', ask), hint = w.textContent; let folded = null;
  const list = (A) => (A.length < 2 ? A[0] || '' : A.slice(0, -1).join(', ') + t(' a ', ' and ') + A[A.length - 1]), on = () => $$('input:checked', ask);
  const write = (hit) => { const I = on(), v = area.value.trim(); s.textContent = t('Poptávka', 'Enquiry') + (I.length ? ': ' + I.map((n) => n.value).join(', ') : ''); w.classList.toggle('no', !I.length && !v); w.replaceChildren(); if (!I.length) { if (!v) w.textContent = hint; } else { w.append(t('potřebuji ', 'I need ')); I.forEach((n, k) => { const b = document.createElement('b'); b.textContent = n.dataset.a; if (hit === n) b.className = 'nw'; w.append(k ? (k === I.length - 1 ? t(' a ', ' and ') : ', ') : '', b); }); w.append('.'); } tx.textContent = v; if (hit && !calm) P.animate({ transform: ['rotate(var(--lr))', 'rotate(calc(var(--lr) + .9deg)) translateY(-3px)', 'rotate(var(--lr))'] }, { duration: 320, easing: 'ease-out' }); };
  ask.addEventListener('change', (e) => { if (e.target.matches('input')) { buzz(5); write(e.target); } }); area.addEventListener('input', () => write()); write();
  /* sent: it folds in three, the ways to send it come out from behind. Closed: it unfolds again */
  let wait = false;
  const slide = (d) => { if (Math.abs(d) < 2) return; const a = scrollY, t0 = performance.now(); let go = true; const stop = () => { go = false; }; addEventListener('wheel', stop, { passive: true, once: true }); addEventListener('pointerdown', stop, { once: true }); const f = (t) => { const q = Math.max(0, Math.min(1, (t - t0) / 560)); if (!go) return; scrollTo({ top: a + d * (q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2), behavior: 'instant' }); if (q < 1) requestAnimationFrame(f); else { removeEventListener('wheel', stop); removeEventListener('pointerdown', stop); } }; requestAnimationFrame(f); };
  const fold = (rows) => {
    /* three panels in whole pixels. The middle one reaches a little under both flaps, so no seam shows between them */
    const H = P.offsetHeight, h = Math.round(H / 3), T = [0, h, 2 * h], S = [h, h, H - 2 * h], W = document.createElement('div'), F = document.createElement('div'); W.className = 'lw'; F.className = 'lf'; W.innerHTML = '<i class="lsh"></i>'; W.append(F); W.style.cssText = `width:${P.offsetWidth}px;height:${H}px;left:${P.offsetLeft}px;top:${P.offsetTop}px`;
    F.innerHTML = T.map((y, n) => `<div class="lq" style="top:${y}px;height:${S[n]}px"><div class="lqf"></div><i class="lqb">${n ? '' : $('.l-o', P).innerHTML}</i></div>`).join('');
    $$('.lqf', F).forEach((q, n) => { const c = P.cloneNode(true); $$('.nw', c).forEach((b) => b.classList.remove('nw')); c.style.cssText = `position:absolute;left:0;top:${-T[n]}px;width:100%;height:${H}px;transform:none;box-shadow:none;margin:0`; q.append(c); });
    L.append(W); P.style.visibility = 'hidden'; const Q = $$('.lq', F), D = $('.lsh', W), ez = 'cubic-bezier(.45,.05,.3,1)', ALL = 600, MV = 170; Q[0].style.transformOrigin = '50% 100%'; Q[2].style.transformOrigin = '50% 0';
    /* folded, it rises so that the letter and the strips under it stand together in the middle of this part. What would not fit on the screen, the page slides to meanwhile */
    const w = P.offsetWidth, eh = h * .92 + w * .92 * .035, all = eh + 16 + 62 + rows * 56, a = ask.getBoundingClientRect(), l = L.getBoundingClientRect(), hd = $('header'), low = hd && !hd.classList.contains('hid') ? hd.getBoundingClientRect().bottom + 10 : 14, top = (Math.min(a.top, l.top) + Math.max(a.bottom, l.bottom) - all) / 2, dy = top + eh / 2 - (l.top + P.offsetTop + H / 2), over = top + all + 14 - innerHeight;
    const sl = over > 0 ? Math.min(over, top - 14) : top < low ? top - low : 0; slide(sl);
    /* the bottom third lies flat before the top one comes over it, as with real paper. All parts last equally long, so the way back is the same film played backwards: top first, then the bottom */
    const go = (n, K, delay, duration, easing = ez) => n.animate(K, { delay, duration, endDelay: ALL - delay - duration, easing, fill: 'both' });
    const A = [go(Q[2], { transform: ['translateZ(0px) rotateX(0deg)', 'translateZ(1px) rotateX(180deg)'] }, 0, 300), go(Q[0], { transform: ['translateZ(0px) rotateX(0deg)', 'translateZ(2px) rotateX(-180deg)'] }, 200, 300), go(W, { transform: ['rotate(var(--lr))', `translateY(${dy}px) rotate(-2deg) scale(.92)`] }, MV, ALL - MV)];
    /* the shadow is as tall as the paper looks at every moment */
    const at = (a, t) => { a.currentTime = t; const c = Math.cos(Math.PI * a.effect.getComputedTiming().progress); a.currentTime = 0; return Math.max(0, c) * h; }, K = []; for (let t = 0; t <= ALL; t += 20) { const up = at(A[1], t), dn = at(A[0], t); K.push({ transform: `translateY(${h - up}px) scaleY(${(up + h + dn) / H})` }); }
    A.push(D.animate(K, { duration: ALL, fill: 'both' }));
    folded = { W, A }; return { host: L, left: P.offsetLeft + w / 2, top: top - l.top + eh + 16, dy, ms: ALL - MV, ease: ez, wait: MV, slide: sl };
  };
  const unfold = () => { if (!folded) return; const { W, A } = folded; folded = null; wait = true; A.forEach((a) => a.reverse()); Promise.race([Promise.all(A.map((a) => a.finished)), new Promise((r) => setTimeout(r, 1500))]).catch(() => {}).then(() => { P.style.visibility = ''; W.remove(); wait = false; }); };
  ask.addEventListener('submit', async (e) => {
    e.preventDefault(); if (wait) return; const I = on(), v = area.value.trim(), b = $('.btn', ask), href = 'mailto:marie@eskira.cz?subject=' + E(s.textContent) + '&body=' + E(t('Dobrý den,', 'Hello,') + '\n\n' + (I.length ? t('potřebuji ', 'I need ') + list(I.map((n) => n.dataset.a)) + '.\n' : '') + (v ? v + '\n' : '') + '\n' + t('Děkuji', 'Thank you'));
    if (cur) { shut(); return; } const d = mail(href, true); if (phone || calm || !L.offsetParent) { open(b, d); return; }
    /* the strips hang on the letter from the moment it starts to rise, so there is nothing to wait for */
    wait = true; const q = fold(d.R.length); setTimeout(() => { wait = false; open(b, d, q, unfold); }, q.wait);
  });
}
