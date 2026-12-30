// The hero: one arch of ~180 real cards that share a picture, part under the pointer and reprint in waves.
import * as T from 'three';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
export const STEP = 30 * Math.PI / 180;
export const RANGE = 210 * Math.PI / 180, D = Math.PI / 180;
export const STATES = [{ bg: '#F3F5F4', ink: '#0B1D3A' }, { bg: '#C4162E', ink: '#ffffff' }, { bg: '#0B1D3A', ink: '#ffffff' }, { bg: '#FFE14D', ink: '#0B1D3A' }];
const V = `
attribute vec4 iA, iB; attribute vec3 iC; attribute float iT;
uniform vec2 uR, uP; uniform float uW, uDz;
varying vec2 vL; varying vec3 vN, vW, vC; varying float vAng, vV, vSide, vD, vFlip, vLen, vR;
void main(){
  float len = uR.y - uR.x, y = uv.y, r = uR.x + y * len + iA.z, ph = 3.14159265 * iA.y, c = cos(ph), s = sin(ph);
  float x = (uv.x * iT - .5) * uW, side = c >= 0. ? 1. : -1., cu = iA.w * y * y;
  vec3 p = vec3(x * c, r, x * s + cu * len * .5);
  float ca = cos(iA.x), sa = sin(iA.x); mat2 m = mat2(ca, -sa, sa, ca);
  vec3 n = normalize(vec3(-sin(ph + iB.y * side), -cu * y * 1.6, cos(ph + iB.y * side))) * side; n.xy = m * n.xy;
  p.xy = m * p.xy + uP; p.z += iB.w * uDz;
  vL = vec2(x, (y - .5) * len); vLen = len; vR = r; vV = y; vSide = side; vD = iB.x; vFlip = iA.y; vC = iC; vN = n;
  vAng = iB.z + atan(x * side, uR.x + y * len);
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const F = `
precision highp float;
uniform sampler2D uA, uB; uniform float uW, uK, uSolid, uRad, uKa, uKb; uniform vec2 uPtr;
varying vec2 vL; varying vec3 vN, vW, vC; varying float vAng, vV, vSide, vD, vFlip, vLen, vR;
float ht(vec2 p, float cell, float amt){ if (amt >= .995) return 1.; if (amt <= .005) return 0.; p = mat2(.7071,-.7071,.7071,.7071) * p / cell; float d = length(fract(p) - .5), e = fwidth(d) + .002; return 1. - smoothstep(amt * .78 - e, amt * .78 + e, d); }
void main(){
  vec2 q = abs(vL) - vec2(uW, vLen) * .5 + uRad; float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRad, aa = fwidth(sd);
  float al = 1. - smoothstep(-aa, aa * .2, sd); if (al < .02) discard;
  float u = vAng / ${RANGE.toFixed(6)}; vec2 ta = vec2(.5 + u * uKa, vV), tb = vec2(.5 + u * uKb, vV);
  vec3 c = vSide > 0. ? texture2D(uA, ta).rgb : texture2D(uB, tb).rgb;
  c = mix(c, vC, ht(vW.xy, .16, uSolid));
  vec3 n = normalize(vN); if (n.z < 0.) n = -n;
  vec3 L = normalize(vec3(uPtr, 4.6) - vW), S = normalize(vec3(-.5, .75, 1.)), v = normalize(vec3(0., 0., 18.) - vW);
  float k = 1. - uSolid; float d1 = max(dot(n, S), 0.), d2 = max(dot(n, L), 0.);
  c *= mix(1.03, .50 + .50 * d1 + .26 * d2, k);
  c += k * (pow(max(dot(n, normalize(L + v)), 0.), 46.) * .30 + pow(max(dot(n, normalize(S + v)), 0.), 24.) * .06);
  float sx = vL.x * vSide, edge = smoothstep(.030, .008, sx + uW * .5) * smoothstep(.0, .03, vFlip < .02 || vFlip > .98 ? 1. : 0.);
  c = mix(c, vec3(1.), edge * .30 * k);
  float cd = cos(vD), sn = sin(vD), x = sx * cd - vR * sn;                       // how far the next card's edge is
  float soft = mix(.42, clamp(vR * vD * .85, .012, .3), k), lie = 1. - smoothstep(.0, .25, min(vFlip, 1. - vFlip));
  c *= 1. - lie * mix(.55, .46, k) * smoothstep(-uW * .5 - soft, -uW * .5, x);
  gl_FragColor = vec4(c, al);
}`;
const CV = 'uniform vec2 uS; varying vec2 vL; void main(){ vL = position.xy * (uS + 1.6); gl_Position = projectionMatrix * modelViewMatrix * vec4(vL, 0., 1.); }';
const CF = `precision highp float; varying vec2 vL; uniform vec2 uS; uniform sampler2D uT; uniform float uO, uG;
float bx(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){ float d = bx(vL, uS * .5, .1), aa = fwidth(d), a = 1. - smoothstep(-aa, aa * .2, d);
  float sh = .5 * exp(-max(0., bx(vL + vec2(.0, .22), uS * .5, .2)) * 4.2) * (1. - a);
  vec3 c = texture2D(uT, vL / uS + .5).rgb; c += smoothstep(.5, 0., abs(vL.x * .8 + vL.y * .35 - uG)) * .13;
  gl_FragColor = vec4(mix(vec3(.02, .05, .12), c, a), max(a, sh) * uO); }`;

export function createDeck(BLUES, FAN, { m = false } = {}) {
  const mobile = matchMedia('(pointer: coarse)').matches, N = m ? 104 : mobile ? 132 : 186, group = new T.Group();
  const g = new T.InstancedBufferGeometry(), base = new T.PlaneGeometry(1, 1, 4, 22); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv); g.instanceCount = N;
  const A = new Float32Array(N * 4), B = new Float32Array(N * 4), C = new Float32Array(N * 3), E = new Float32Array(N), at = (n, a, s) => { const x = new T.InstancedBufferAttribute(a, s); x.setUsage(T.DynamicDrawUsage); g.setAttribute(n, x); return x; }, aA = at('iA', A, 4), aB = at('iB', B, 4), aT = at('iT', E, 1); at('iC', C, 3);
  const u = { uR: { value: new T.Vector2() }, uP: { value: new T.Vector2() }, uW: { value: 1 }, uDz: { value: .007 }, uA: { value: null }, uB: { value: null }, uKa: { value: 1 }, uKb: { value: 1 }, uK: { value: 1 }, uSolid: { value: 0 }, uRad: { value: .1 }, uPtr: { value: new T.Vector2() } };
  const mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: F, side: T.DoubleSide, transparent: true })); mesh.frustumCulled = false; group.add(mesh);
  const rnd = Array.from({ length: N }, (_, i) => { const x = Math.sin(i * 91.7) * 4375.5; return x - Math.floor(x); }), tmp = new T.Color(), rest = new Float32Array(N), ang = new Float32Array(N), pos = new Float32Array(N), velo = new Float32Array(N);
  let por = false, G = {}, tex = [], state = 0, next = 0, wave = null, chips = [], hot = -1, t0 = 0, glide = 0, idleK = 0, kImg = 1, hubY = -.62, LW = 5;
  function logoTex() { // E S K I R A printed across the whole deck
    const c = document.createElement('canvas'); c.width = 4096; c.height = 736; const x = c.getContext('2d'), px = 4096 / (RANGE / D) , sec = m ? 210 / 18 : por ? 12.6 : 20.5, w = sec * px;
    if (m) { const mid = G.r0 + (G.r1 - G.r0) * .55, sx = (4096 / (RANGE * mid)) / (736 / (G.r1 - G.r0)); x.textAlign = 'center'; x.font = '800 330px Outfit, sans-serif'; for (let i = 0; i < 18; i++) { const k = i % 6; x.fillStyle = BLUES[k]; x.fillRect(i * w, 0, w + 1, 736); x.save(); x.translate((i + .5) * w, 470); x.scale(sx, 1); x.fillStyle = k < 2 ? '#0B1D3A' : '#fff'; x.fillText('ESKIRA'[k], 0, 0); x.restore(); } const t = new T.CanvasTexture(c); t.anisotropy = 4; t.wrapS = T.RepeatWrapping; return t; }
    for (let i = 0; i < 6; i++) { const l = i === 0 ? 0 : 2048 + (i - 3) * w, r = i === 5 ? 4096 : 2048 + (i - 2) * w; x.fillStyle = BLUES[i]; x.fillRect(l, 0, r - l + 1, 736); }
    x.textAlign = 'center'; for (let i = 0; i < 6; i++) { x.save(); x.translate(2048 + (i - 2.5) * w, por ? 470 : 640); const mid = G.r0 + (G.r1 - G.r0) * .55, sx = (4096 / (RANGE * mid)) / (736 / (G.r1 - G.r0)); x.scale(sx, 1); x.font = `800 ${por ? 330 : 800}px Outfit, sans-serif`; x.fillStyle = i < 2 ? '#0B1D3A' : '#fff'; x.fillText('ESKIRA'[i], 0, 0); x.restore(); }
    const t = new T.CanvasTexture(c); t.anisotropy = 8; t.wrapS = T.MirroredRepeatWrapping; return t;
  }
  function resize(W, portrait) {
    LW = W; por = portrait; G = por ? { r0: Math.min(1.9, W * .39), r1: m ? 5.05 - hubY : 5.55, w: m ? 1.15 : 1.0, py: hubY, half: (m ? 88 : 84) * D } : { r0: 5.5, r1: Math.max(10.9, Math.min(11.4, W * .66)), w: 1.7, py: -6.3, half: 82 * D };
    for (let i = 0; i < N; i++) { rest[i] = -G.half + (i / (N - 1)) * 2 * G.half; if (!pos[i]) pos[i] = -G.half * 1.5; const k = Math.min(5, Math.floor(i / N * 6)); tmp.set(BLUES[k]); C.set([tmp.r, tmp.g, tmp.b], i * 3); }
    g.attributes.iC.needsUpdate = true; const mid = (G.r0 + G.r1) / 2; kImg = (RANGE * mid / (G.r1 - G.r0)) / (4096 / 736);
    if (tex[0]) { const o = tex[0]; tex[0] = logoTex(); o.dispose(); } chips.forEach((c, i) => layout(c, i));
  }
  const layout = (c, i) => { const n = chips.length, sp = por ? 26 : 47; c.home = m ? 0 : (-sp + i / (n - 1) * sp * 2) * D; c.m.material.uniforms.uS.value.set(...(m ? [1, 1.309].map((q) => q * Math.min(2.3, LW * .47, (G.r1 - G.r0) * .62)) : por ? [1.75, 2.3] : [2.75, 3.6])); };
  const kOf = (s) => s === 0 ? 1 : kImg;
  function setTex(list) { tex = [logoTex(), ...list]; list.forEach((t) => { if (t) { t.wrapS = T.MirroredRepeatWrapping; t.needsUpdate = true; } }); u.uA.value = tex[0]; u.uB.value = tex[0]; }
  function setChips(cv) { chips = cv.map((t, i) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: { value: new T.Vector2(1, 1) }, uT: { value: t }, uO: { value: 0 }, uG: { value: -3 } }, vertexShader: CV, fragmentShader: CF })); m.renderOrder = 20 + i; m.visible = false; group.add(m); return { m, s: 0, v: 0, home: 0 }; }); chips.forEach((c, i) => layout(c, i)); }
  function fire(from, to, time) { if (wave || !tex[to]) return false; next = to; wave = { t: time, from }; u.uB.value = tex[to]; u.uKb.value = kOf(to); return true; }
  // c: 0 = open arch, 1 = closed into the six swatches of the logo
  function update({ time, dt, c, deal, ptr, wx, wy, active, W, dial }) {
    const f = FAN(por), dist = Math.hypot(wx, wy - G.py), th = Math.atan2(wx, wy - G.py), inRing = !m && active && dist > G.r0 - .2 && dist < G.r1 + 1.3 && Math.abs(th) < G.half && c < .02 && deal > .98;
    idleK = lerp(idleK, inRing ? 1 : 0, .1); glide = lerp(glide, th, .2);
    // choose the sample to pull out: under the pointer, or one after another when nobody is here
    let want = -1; const P = STEP * chips.length, sp = 2 * G.half / (N - 1), dl = dial || 0, nShift = Math.floor(dl / sp), sh = m ? dl - nShift * sp : 0;
    if (m) { let b = STEP * .4; chips.forEach((k, i) => { k.home = ((i * STEP + dl + P / 2) % P + P) % P - P / 2; if (c < .02 && deal > .98 && !wave && Math.abs(k.home) < b) { b = Math.abs(k.home); want = i; } }); }
    else if (c < .02 && deal > .98 && !wave && chips.length) { if (inRing) { let b = 9; chips.forEach((k, i) => { const d = Math.abs(k.home - th) - (i === hot ? .04 : 0); if (d < b) { b = d; want = i; } }); } else if (!active) { const q = time % 3.2; if (q < 2.5) want = [3, 6, 0, 4, 7, 2, 5, 1][Math.floor(time / 3.2) % 8] % chips.length; } } hot = want;
    const L = Math.min(dt, .033); chips.forEach((k, i) => { k.v += ((i === want ? 1 : 0) - k.s) * 150 * L; k.v *= Math.pow(.0009, L); k.s += k.v * L; });
    const flipDone = wave ? time - wave.t : 0, spd = por ? 2.1 : 1.75; let all = true; const gap = por ? 13 * D : 9.5 * D, Sg = 24 * D;
    for (let i = 0; i < N; i++) {
      const r = rest[i] + sh, grp = Math.min(5, Math.floor(i / N * 6)); let a = r;
      for (const k of chips) if (Math.abs(k.s) > .004) { const d = r - k.home; a += (d < 0 ? -1 : 1) * gap * k.s * Math.exp(-Math.abs(d) / Sg); }
      let fl = 0, lift = 0, off = (Math.sin((i - nShift) * .13 - time * (m ? .5 : 1.1)) * .13 + Math.sin((i - nShift) * .31 + time * (m ? .4 : .8)) * .07) * (por ? .5 : 1), curl = .02 + Math.sin(i * .09 - time * .9) * .02;
      const near = Math.exp(-Math.pow((r - glide) / (por ? .2 : .13), 2)) * idleK; off += near * (por ? .25 : .5); curl += near * .07;
      if (wave) { const q = (flipDone * spd - Math.abs(r - wave.from)) / .5; fl = ss(q); if (q < 1) all = false; const s = Math.sin(fl * Math.PI); off += s * (por ? .4 : .75); lift = s * .5; }
      const de = cl(deal * 1.5 - i / N * .5); if (de < 1) { a = lerp(-G.half * 1.5, a, de); off -= (1 - de) * 1.5; }
      if (c > 0) { const q = ss(c * 1.35 - Math.abs(i / N - .5) * .5); a = lerp(a, (grp - 2.5) * f.sp, q); off *= 1 - q; curl *= 1 - q; lift *= 1 - q; }
      velo[i] = (velo[i] + (a - pos[i]) * .34) * .56; pos[i] = c > 0 || deal < 1 || m ? a : pos[i] + velo[i]; ang[i] = pos[i];
      A[i * 4] = pos[i]; A[i * 4 + 1] = fl; A[i * 4 + 2] = off; A[i * 4 + 3] = curl + lift; B[i * 4 + 1] = (.10 + rnd[((i - nShift) % N + N) % N] * .34) * (1 - c); B[i * 4 + 2] = r - dl; B[i * 4 + 3] = i;
    }
    for (let i = 0; i < N; i++) B[i * 4] = i < N - 1 ? Math.max(0, ang[i + 1] - ang[i]) : 1; const still = !wave && c <= 0 && deal >= 1; for (let i = 0; i < N; i++) E[i] = still ? Math.min(1, ((G.r1 + .9) * B[i * 4] + (por ? .16 : .3)) / G.w) : 1; aA.needsUpdate = aB.needsUpdate = aT.needsUpdate = true;
    if (wave && all) { state = next; wave = null; u.uA.value = tex[state]; u.uKa.value = kOf(state); u.uKb.value = kOf(state); }
    const e = ss(c); u.uR.value.set(lerp(G.r0, 0, e), lerp(G.r1, f.len, e)); u.uP.value.set(0, lerp(G.py, f.py, e)); u.uW.value = lerp(G.w, f.w, e); u.uSolid.value = ss((c - .15) / .6); u.uRad.value = lerp(.09, .16, e); u.uPtr.value.set(wx, wy);
    let over = -1; chips.forEach((k, i) => { const m = k.m, s = k.s; m.visible = s > .015 && c < .1; if (!m.visible) return; const rr = lerp(G.r0 + (G.r1 - G.r0) * .4, G.r0 + (G.r1 - G.r0) * (m ? .47 : por ? .60 : .63), s), h = k.home + (inRing ? cl(th - k.home, -.12, .12) * .35 : 0), z = N * u.uDz.value + .4 + s * .7;
      m.position.set(Math.sin(h) * rr, G.py + Math.cos(h) * rr, z); const sc = .55 + .45 * s; m.scale.setScalar(1); m.scale.set(sc, sc, 1); const dx = wx - m.position.x, dy = wy - m.position.y, tl = inRing ? 1 : .3; m.rotation.set(cl(-dy * .13, -.3, .3) * tl, cl(dx * .17, -.4, .4) * tl, -h * .5 + (1 - s) * .5); m.material.uniforms.uO.value = cl(s * 6); m.material.uniforms.uG.value = dx * .9;
      const S = m.material.uniforms.uS.value; if (s > .6 && active && Math.abs(dx) < S.x * .55 && Math.abs(dy) < S.y * .55) over = i; });
    return { over, want, inRing, th, busy: !!wave, state, next: wave ? next : state };
  }
  function hub(y) { hubY = y; }
  function hit(x, y) { const i = chips.findIndex((k) => { const S = k.m.material.uniforms.uS.value, q = k.m.position; return k.s > .5 && Math.abs(x - q.x) < S.x * .55 && Math.abs(y - q.y) < S.y * .55; }), d = Math.hypot(x, y - G.py); return { chip: i, ring: d > G.r0 - .3 && d < G.r1 + .6 && y > G.py - .6, th: Math.atan2(x, y - G.py) }; }
  return { group, resize, hub, hit, setTex, setChips, fire, update, addTex(i, t) { t.wrapS = T.MirroredRepeatWrapping; t.needsUpdate = true; tex[i] = t; } };
}
