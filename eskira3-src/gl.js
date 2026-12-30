// Six paper swatches (E S K I R A). Every scene only describes where each swatch should be.
import * as T from 'three';
import { createDeck, STATES } from './deck.js';
export { STATES };
T.ColorManagement.enabled = false;
export const BLUES = ['#7AD3F7', '#00B5F0', '#0089D0', '#0062AE', '#14489C', '#0B1D3A'];
const PRESS = ['#00AEEF', '#EC008C', '#FFE14D', '#F3F5F4', '#EC008C', '#00AEEF'];
const LET = ['#0B1D3A', '#0B1D3A', '#ffffff', '#ffffff', '#ffffff', '#ffffff'];
export const PROJECTS = 9;
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

const VERT = `
uniform vec2 uSize; uniform float uBend, uWave, uTime, uPh, uTwist;
varying vec2 vUv, vP; varying vec3 vN, vW;
void main(){
  vUv = uv; vec2 p = position.xy * uSize; vP = p;
  vec3 q = vec3(p, 0.), n = vec3(0., 0., 1.);
  if (abs(uBend) > .002) { float R = uSize.y / uBend, a = p.y / R; q.y = R * sin(a); q.z = R * (1. - cos(a)); n = vec3(0., -sin(a), cos(a)); }
  float f = .9, w = p.x * f + uTime * 1.3 + uPh;
  q.z += sin(w) * uWave; q.y += cos(w * .7) * uWave * .35; n = normalize(n + vec3(-cos(w) * f * uWave, 0., 0.));
  float tw = uTwist * (p.y / uSize.y + .5); mat2 m = mat2(cos(tw), -sin(tw), sin(tw), cos(tw)); q.xz = m * q.xz; n.xz = m * n.xz;
  vec4 wp = modelMatrix * vec4(q, 1.); vW = wp.xyz; vN = mat3(modelMatrix) * n;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FRAG = `
precision highp float;
uniform vec2 uSize, uRes, uArt, uPtr; uniform float uR, uWork, uFace, uNames, uLetter, uLy, uLs, uLr, uDots, uShade, uDelta, uTime, uInkA, uPx, uNOff, uNRep, uCell;
uniform vec3 uCol, uColB, uLCol; uniform float uColT; uniform vec4 uSl; uniform sampler2D uA, uB, uF, uN, uL, uInk, uArtT;
varying vec2 vUv, vP; varying vec3 vN, vW;
float ht(vec2 p, float cell, float amt){
  if (amt >= .995) return 1.; if (amt <= .005) return 0.;
  p = mat2(.7071, -.7071, .7071, .7071) * p / cell; float d = length(fract(p) - .5), r = amt * .78, e = fwidth(d) * .8 + .002;
  return 1. - smoothstep(r - e, r + e, d);
}
void main(){
  vec2 q = abs(vP) - uSize * .5 + uR; float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uR, aa = fwidth(sd);
  float al = 1. - smoothstep(-aa, aa * .2, sd); if (al < .02) discard;
  bool fr = gl_FrontFacing; vec3 n = normalize(fr ? vN : -vN);
  vec3 cc = mix(uCol, uColB, ht(vP + 3., .2, uColT)); vec3 c = fr ? cc : mix(cc, vec3(.96, .97, .96), .82);
  if (uDots > .01) { float g = .5 + .5 * sin(vUv.y * 25.13 + vUv.x * 9.); c = mix(c, c * .28, ht(vP, .17, g * .62) * uDots); }
  if (uWork > .005) {
    vec2 s = fr ? vUv : vec2(1. - vUv.x, vUv.y); s.x = (uSl.x + s.x) / 6.;
    s = (s - .5) * uSl.zw + .5; vec3 t = fr ? texture2D(uA, s).rgb : texture2D(uB, s).rgb;
    c = mix(c, t, ht(vP, uCell, uWork));
  }
  if (uFace > .005) c = mix(c, fr ? texture2D(uF, vUv).rgb : vec3(.93, .92, .89), ht(vP, uCell, uFace));
  if (uLetter > .01 && fr) {
    vec2 l = vP - vec2(0., uLy); float cs = cos(uLr), sn = sin(uLr); l = mat2(cs, -sn, sn, cs) * l / uLs + .5;
    if (l.x > 0. && l.x < 1. && l.y > 0. && l.y < 1.) c = mix(c, uLCol, texture2D(uL, l).a * ht(vP, .09, uLetter));
  }
  if (uNames > .01 && fr) c = mix(c, uLCol, texture2D(uN, vec2(vUv.x * uNRep + uNOff, vUv.y)).a * uNames);
  if (uInkA > .01 && fr) {
    vec2 s = gl_FragCoord.xy / uRes; float m = texture2D(uInk, s).r * uInkA;
    vec3 art = texture2D(uArtT, (s - .5) * uArt + .5).rgb; c = mix(c, art, ht(gl_FragCoord.xy, 11. * uPx, smoothstep(.04, .75, m) * 1.05));
  }
  vec3 L = normalize(vec3(.35, .55, 1.)); float df = max(dot(n, L), 0.);
  c *= .5 + .6 * df;
  vec3 v = normalize(vec3(0., 0., 18.) - vW), pl = normalize(vec3(uPtr, 3.2) - vW);
  c += pow(max(dot(n, normalize(v + pl)), 0.), 70.) * .22 + pow(max(dot(n, normalize(v + L)), 0.), 40.) * .05;
  if (uShade > .01) {
    vec2 o = vec2(vP.x, vP.y + uSize.y * .5); float cd = cos(uDelta), sd2 = sin(uDelta);
    float x = o.x * cd - o.y * sd2; c *= 1. - uShade * .55 * smoothstep(-uSize.x * .5 - .42, -uSize.x * .5, x);
  }
  if (!fr && uFace > .5) c *= .86;
  gl_FragColor = vec4(c, al);
}`;
const INK = `
precision highp float; varying vec2 vUv; uniform sampler2D uP; uniform vec2 uA0, uA1, uV; uniform float uAsp, uT, uOn, uRad;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 a = vec2(uAsp, 1.); float e = .02; vec2 p = vUv * a * 5. + uT * .12;
  vec2 cu = vec2(ns(p + vec2(0, e)) - ns(p - vec2(0, e)), ns(p - vec2(e, 0)) - ns(p + vec2(e, 0))) / e;
  vec4 s = texture2D(uP, vUv); vec4 o = texture2D(uP, vUv - s.gb * .012 - cu * .0011);
  vec2 pa = (vUv - uA0) * a, ba = (uA1 - uA0) * a; float k = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0., 1.), d = length(pa - ba * k);
  float sp = exp(-d * d / (uRad * uRad)) * uOn;
  gl_FragColor = vec4(min(1., max(o.r * .978 - .0012, sp)), o.gb * .94 + sp * uV * .35, 1.);
}`;

export function createGL(canvas, { mobile, img = 'img/', m = false }) {
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, stencil: false, powerPreference: 'high-performance' });
  R.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 1, 60), DZ = 5 / Math.tan(Math.PI / 12);
  const geo = new T.PlaneGeometry(1, 1, 64, 48), L = new T.TextureLoader();
  let W = 16, por = false, px = 1, asp = 1.6, qual = 1;
  const blank = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true;
  const load = (u) => new Promise((ok) => { L.load(u, (t) => { t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 8; try { R.initTexture(t); } catch (e) {} ok(t); }, undefined, () => ok(blank)); });
  const glyph = (ch) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.font = '800 250px Outfit, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.fillText(ch, 128, 216); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; };
  const ribbon = (txt) => { const c = document.createElement('canvas'); c.width = 4096; c.height = 160; const x = c.getContext('2d'); let f = 108; x.fillStyle = '#fff'; x.textBaseline = 'middle';
    const arr = txt, meas = () => arr.reduce((s, t) => s + x.measureText(t).width, 0); x.font = `700 ${f}px "Instrument Sans", sans-serif`; while (meas() > 3700) { f -= 3; x.font = `700 ${f}px "Instrument Sans", sans-serif`; }
    const gap = (4096 - meas()) / arr.length; let X = gap / 2; for (const t of arr) { x.fillText(t, X, 86); X += x.measureText(t).width; x.beginPath(); x.arc(X + gap / 2, 82, 9, 0, 7); x.fill(); X += gap; }
    const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 8; return t; };

  const rt = () => new T.WebGLRenderTarget(192, 120, { type: T.HalfFloatType, depthBuffer: false }); let r0 = rt(), r1 = rt();
  const iu = { uP: { value: null }, uA0: { value: new T.Vector2(.5, .5) }, uA1: { value: new T.Vector2(.5, .5) }, uV: { value: new T.Vector2() }, uAsp: { value: 1 }, uT: { value: 0 }, uOn: { value: 0 }, uRad: { value: .1 } };
  const iS = new T.Scene(), iC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  iS.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: iu, fragmentShader: INK, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }' })));

  const sh = { uRes: { value: new T.Vector2() }, uArt: { value: new T.Vector2(1, 1) }, uPtr: { value: new T.Vector2() }, uTime: { value: 0 }, uPx: { value: 1 }, uInk: { value: null }, uArtT: { value: blank }, uInkA: { value: 1 }, uCell: { value: .1 } };
  const S = BLUES.map((c, i) => {
    const u = { ...sh, uSize: { value: new T.Vector2(1, 1) }, uBend: { value: 0 }, uWave: { value: 0 }, uTwist: { value: 0 }, uPh: { value: i * 1.1 }, uR: { value: .1 }, uWork: { value: 0 }, uFace: { value: 0 }, uNames: { value: 0 }, uLetter: { value: 1 }, uLy: { value: 0 }, uLs: { value: 1 }, uLr: { value: 0 }, uDots: { value: 0 }, uShade: { value: 0 }, uDelta: { value: 0 }, uNOff: { value: 0 }, uNRep: { value: 1 }, uCol: { value: new T.Color() }, uColB: { value: new T.Color() }, uColT: { value: 0 }, uLCol: { value: new T.Color(LET[i]) }, uSl: { value: new T.Vector4(i, 0, 1, 1) }, uA: { value: blank }, uB: { value: blank }, uF: { value: blank }, uN: { value: blank }, uL: { value: blank } };
    const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide, transparent: true })); m.frustumCulled = false; scene.add(m);
    return { u, m, hov: 0 };
  });
  const shadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float a; void main(){ float d = length(v) * 2.; gl_FragColor = vec4(.02, .06, .14, a * pow(max(0., 1. - d), 1.6)); }' }));
  shadow.renderOrder = -1; scene.add(shadow);

  const deck = createDeck(BLUES, (p) => p ? { len: 5.6, w: .94, py: -6.1, sp: 8 * Math.PI / 180 } : { len: 8.1, w: 2.05, py: -6.75, sp: 16.8 * Math.PI / 180 }, { m }); scene.add(deck.group);

  // ---------- poses ----------
  const cB = BLUES.map((c) => new T.Color(c)), cP = PRESS.map((c) => new T.Color(c)), Z = new T.Vector3(0, 0, 1), Y = new T.Vector3(0, 1, 0), X = new T.Vector3(1, 0, 0);
  const qz = (a) => new T.Quaternion().setFromAxisAngle(Z, a), qy = (a) => new T.Quaternion().setFromAxisAngle(Y, a), qx = (a) => new T.Quaternion().setFromAxisAngle(X, a);
  const base = () => ({ p: new T.Vector3(), q: new T.Quaternion(), w: 1, h: 1, bend: 0, wave: 0, twist: 0, r: .1, col: null, letter: 0, ly: 0, ls: 1, lr: 0, work: 0, face: 0, names: 0, dots: 0, shade: 0, delta: 0 });

  function fan(i, c) { // logo 13
    const o = base(), k = c.open, sp = (por ? 8 : 16.8) * Math.PI / 180, a = (i - 2.5) * sp * k + (1 - k) * (i - 2.5) * .012 + Math.sin(c.time * .7 + i * .6) * .012 * k * c.lt;
    const len = por ? 5.6 : 8.1, w = por ? .94 : 2.05, py = (por ? -6.1 : -6.75) + c.dy, h = S[i].hov;
    const off = len / 2 + h * (por ? .35 : .55) + (1 - k) * -.4, ang = a;
    o.p.set(Math.sin(ang) * off, py + Math.cos(ang) * off, i * .07 + h * .25); o.q.copy(qz(-ang)).multiply(qx(-h * .1));
    o.w = w; o.h = len; o.r = .16; o.bend = h * .42 + (1 - k) * .25 + Math.sin(c.time * .9 + i) * .03 * c.lt; o.letter = c.lt; o.ls = w * .82; o.ly = len / 2 - w * .72; o.col = cB[i]; o.shade = i < 5 ? 1 : 0; o.delta = sp * k; return o;
  }
  function press(i, c) { // six rollers, the text runs between them
    const o = base(), rr = por ? .5 : .74, top = i > 2, n = i % 3, d = top ? 1 : -1;
    o.w = W * 1.35; o.h = Math.PI * 2 * rr; o.bend = -6.2; o.r = .001; o.col = cP[i]; o.dots = 1;
    const y = (por ? 3.9 : 3.65) + n * rr * 1.72, ang = c.px * (n % 2 ? 1 : -1) * d / 90;
    const q = qz(por ? 0 : -.05).multiply(qx(ang)); o.q.copy(q);
    const cen = new T.Vector3(0, 0, o.h / o.bend).applyQuaternion(q); o.p.set(0, d * y, n % 2 ? -.5 : .35).sub(cen); return o;
  }
  let lay = { work: [4.1, .4], fold: [2.6, -2.7], svc: [4.1, -.3] }; const mid = (k) => (lay[k][0] + lay[k][1]) / 2, hgt = (k) => Math.max(1, lay[k][0] - lay[k][1]); // free space between the texts on phones
  const B = () => por ? m ? { bw: Math.min(W * .9, 5.4, hgt('work') / .9), cx: 0, cy: mid('work') } : { bw: Math.min(W * .88, 4.6), cx: 0, cy: 1.35 } : { bw: Math.min(8.3, W * .475), cx: W * .5 - Math.min(8.3, W * .475) / 2 - W * .035 - .55, cy: -.15 };
  function board(i, c) { // rotating billboard
    const o = base(), { bw, cx, cy } = B(), bh = bw * .893, f = c.flip, k = Math.floor(f), fr = f - k, g = sm(0, 1, fr * 1.75 - i * .15);
    const near = c.touch ? 0 : Math.exp(-Math.pow((c.wx - (cx + (i - 2.5) * bw / 6)) / 1.1, 2)) * (Math.abs(c.wy - cy) < bh / 2 ? 1 : 0);
    S[i].nr = lerp(S[i].nr || 0, near, .08);
    o.p.set(cx + (i - 2.5) * bw / 6, cy, Math.sin(g * Math.PI) * .5 + S[i].nr * .3); o.q.copy(qy(Math.PI * (k + g) + S[i].nr * (c.wx > cx + (i - 2.5) * bw / 6 ? .32 : -.32)));
    o.w = bw / 6 - .022; o.h = bh; o.r = .03; o.work = 1; o.col = cB[i]; o.bend = Math.sin(g * Math.PI) * .25; return o;
  }
  const PW = 2.3, PH = 2.41, PD = 2.11, M = () => new T.Matrix4(), tr = (x, y, z) => M().makeTranslation(x, y, z), rx = (a) => M().makeRotationX(a), ry = (a) => M().makeRotationY(a), HP = Math.PI / 2;
  const LR = [0, HP, 0, -HP, Math.PI, 0];
  function boxAt(i, { side, wall, lid, g, cx, cy, sc, yaw, tilt }) {
    const m = tr(cx, cy, 0).multiply(rx(tilt)).multiply(ry(yaw)).multiply(rx(HP * g)).multiply(M().makeScale(sc, sc, sc)).multiply(tr(0, 0, PH / 2 * g));
    let w = PW, h = PD;
    if (i === 0) { m.multiply(tr(0, PD / 2, 0)).multiply(rx(-wall)).multiply(tr(0, PH / 2, 0)); h = PH; }
    if (i === 1) { m.multiply(tr(-PW / 2, 0, 0)).multiply(ry(-side)).multiply(tr(-PH / 2, 0, 0)); w = PH; }
    if (i === 3) { m.multiply(tr(PW / 2, 0, 0)).multiply(ry(side)).multiply(tr(PH / 2, 0, 0)); w = PH; }
    if (i === 4) { m.multiply(tr(0, -PD / 2, 0)).multiply(rx(wall)).multiply(tr(0, -PH / 2, 0)); h = PH; }
    if (i === 5) m.multiply(tr(0, -PD / 2, 0)).multiply(rx(wall)).multiply(tr(0, -PH, 0)).multiply(rx(lid)).multiply(tr(0, -PD / 2, 0));
    const o = base(), s = new T.Vector3(); m.decompose(o.p, o.q, s); o.w = w * sc; o.h = h * sc; o.r = .012; o.col = cB[i]; o.ls = 1.25 * sc; return o;
  }
  function fold(i, c) { // letters -> print sheet -> box
    const p = c.p, fs = Math.min(hgt('fold') / 9.3, W * .92 / 7.12), g = sm(.42, .8, p), o = boxAt(i, { side: HP * sm(.36, .56, p), wall: HP * sm(.44, .68, p), lid: HP * sm(.64, .82, p), g, cx: por ? 0 : W * .235, cy: (por ? lerp(m ? mid('fold') + 1.05 * fs : .45, m ? mid('fold') : -1.4, g) : lerp(.75, -.15, g)) + (c.hop || 0), sc: lerp(por ? (m ? fs : .54) : .84, por ? (m ? Math.min(hgt('fold') / 3.7, W * .9 / 3.4) : 1.05) : 1.85, g), yaw: lerp(0, -.62, g) + sm(.84, 1, p) * -Math.PI * 2 + c.spin * g, tilt: lerp(0, .26, g) });
    o.face = sm(.12 + i * .02, .24 + i * .02, p); o.letter = 1 - o.face; o.p.z += (1 - g) * Math.sin(c.time + i) * .05; return o;
  }
  const VIEW = [[-.42, .2], [HP - .4, .2], [-.5, -1.0], [-HP + .4, .2], [Math.PI - .4, .2], [-.35, 1.02]];
  const cur = { yaw: -.62, tilt: .26 };
  function serve(i, c) { // each side of the box is one service
    const o = boxAt(i, { side: HP, wall: HP, lid: HP, g: 1, cx: por ? 0 : -W * .24, cy: (por ? (m ? mid('svc') - .05 : 2.05) : -.15) + (c.hop || 0), sc: por ? (m ? Math.min(hgt('svc') / 4.05, W * .92 / 3.85) : .92) : 1.95, yaw: cur.yaw + c.spin, tilt: cur.tilt });
    S[i].act = lerp(S[i].act || 0, c.svc === i ? 1 : 0, .1); o.face = 1 - S[i].act; o.letter = S[i].act; o.lr = LR[i]; return o;
  }
  function ribbons(i, c) {
    const o = base(); o.w = W * 1.5; o.h = por ? .98 : 1.12; o.p.set(0, (2.5 - i) * (por ? 1.42 : 1.5) - .25, Math.sin(i * 2) * .5); o.q.copy(qz((i % 2 ? 1 : -1) * (por ? .1 : .055))); o.wave = .26; o.r = .01; o.col = cB[i]; o.names = 1; return o;
  }
  const fns = [(i, c) => fan(i, c), press, board, fold, serve, ribbons, (i, c) => fan(i, c)];
  const same = (o, a, b, t, ks) => ks.forEach((k) => { o[k] = lerp(a[k], b[k], t); });
  const KS = ['w', 'h', 'bend', 'wave', 'twist', 'r', 'letter', 'ly', 'ls', 'lr', 'work', 'face', 'names', 'dots', 'shade', 'delta'];
  const last = new T.Vector2(.5, .5); let tex = {}, inkFade = 0;

  function resize() {
    const w = innerWidth, h = canvas.clientHeight || innerHeight; px = Math.min(devicePixelRatio || 1, m ? 1.5 : mobile ? 1.6 : 1.75) * qual; R.setPixelRatio(px); R.setSize(w, h, false);
    asp = w / h; por = asp < .85; W = 10 * asp; cam.aspect = asp; cam.position.z = DZ; cam.updateProjectionMatrix(); sh.uRes.value.set(w * px, h * px); sh.uPx.value = px;
    const ia = 1669 / 733; sh.uArt.value.set(...(asp > ia ? [1, ia / asp] : [asp / ia, 1])); iu.uAsp.value = asp; iu.uRad.value = por ? .085 : .115; sh.uCell.value = por ? .07 : .1; deck.resize(W, por);
  }
  function frame(st) { // st: scene a, scene b, mix t, ctx per scene, pointer
    sh.uTime.value = st.time; const P = st.ptr; sh.uPtr.value.set((P.x - .5) * W, (P.y - .5) * 10);
    const inked = st.a === 0 || st.b === 0 || st.a === 6 || st.b === 6; inkFade = lerp(inkFade, inked ? 1 : 0, .08); sh.uInkA.value = inkFade;
    iu.uP.value = r0.texture; iu.uA0.value.copy(last); iu.uA1.value.set(P.x, P.y); iu.uV.value.set(P.x - last.x, P.y - last.y).multiplyScalar(9).clampLength(0, 1); iu.uOn.value = P.on; iu.uT.value = st.time; last.set(P.x, P.y);
    if (inkFade > .01 && !(st.scene === 0 && st.p < .5)) { R.setRenderTarget(r1); R.render(iS, iC); R.setRenderTarget(null); [r0, r1] = [r1, r0]; } sh.uInk.value = r0.texture;
    const vt = VIEW[Math.max(0, st.ctx.svc)]; let dy = vt[0] - cur.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cur.yaw += dy * .07; cur.tilt = lerp(cur.tilt, vt[1], .07);
    // which swatch is under the pointer (fan only)
    const wx = (P.x - .5) * W, wy = (P.y - .5) * 10; st.ctx.wx = wx; st.ctx.wy = wy; st.ctx.touch = st.touch; let hit = -1;
    const c0 = st.scene === 0 ? sm(.1, .66, st.p) : 1, open = st.scene === 0 && c0 < 1; deck.group.visible = open; S.forEach((s) => { s.m.visible = !open; }); st.ctx.lt = 1;
    if (open) st.deck = deck.update({ time: st.time, dt: st.dt, c: c0, deal: st.deal, wx, wy, active: st.active, W, dial: st.dial, tapOnly: m });
    if (st.scene === 0) st.ctx.lt = sm(.68, .84, st.p);
    if (inked && P.on && !open) { const pv = (por ? -6.1 : -6.75) + (st.a === 6 || st.b === 6 ? st.dyEnd : 0), an = Math.atan2(wx, wy - pv), rad = Math.hypot(wx, wy - pv), sp = (por ? 8 : 16.8) * Math.PI / 180; if (rad < (por ? 6.2 : 9) && rad > 2.4) { const k = Math.round(an / sp + 2.5); if (k >= 0 && k < 6) hit = k; } }
    if (hit !== st.hit && hit >= 0) st.onHit(hit); st.hit = hit;
    S.forEach((s, i) => {
      s.hov = lerp(s.hov, hit === i ? 1 : 0, .13);
      const ca = { ...st.ctx, dy: st.a === 6 ? st.dyEnd : 0, open: st.a === 6 ? st.openEnd : st.open, p: st.a === st.scene ? st.p : 1 }, a = fns[st.a](i, ca);
      let o = a, col = a.col;
      if (st.b !== st.a && st.t > 0) {
        const b = fns[st.b](i, { ...st.ctx, dy: st.b === 6 ? st.dyEnd : 0, open: st.b === 6 ? st.openEnd : st.open, p: 0, lt: 1, flip: st.b === 2 ? 0 : st.ctx.flip }), t = sm(0, 1, st.t * 1.5 - i * .1);
        o = base(); o.p.lerpVectors(a.p, b.p, t); o.q.slerpQuaternions(a.q, b.q, t); same(o, a, b, t, KS);
        const arc = Math.sin(t * Math.PI); o.p.z += arc * (1.2 + i * .35); o.p.x += arc * Math.sin(i * 2.1) * .9; if (st.a !== 1 && st.b !== 1) o.twist += arc * (i % 2 ? 1.1 : -1.1); if (Math.abs(a.bend) < 1 && Math.abs(b.bend) < 1) o.bend += arc * .7;
        s.u.uCol.value.copy(a.col); s.u.uColB.value.copy(b.col); s.u.uColT.value = a.col === b.col ? 0 : t;
        const big = (n) => n === 1 || n === 5; if (big(st.b)) o.w = lerp(a.w, b.w, Math.pow(t, 4)); else if (big(st.a)) o.w = lerp(a.w, b.w, 1 - Math.pow(1 - t, 5));
        if (st.b === 1) { const q = sm(0, .55, t); o.bend = lerp(a.bend, b.bend, q); o.h = lerp(a.h, b.h, q); o.dots = sm(.3, .9, t); } if (st.a === 1) { const q = sm(.4, 1, t); o.bend = lerp(a.bend, b.bend, q); o.h = lerp(a.h, b.h, q); }
      } else { s.u.uCol.value.copy(col); s.u.uColT.value = 0; }
      const u = s.u; s.m.position.copy(o.p); s.m.quaternion.copy(o.q); s.m.renderOrder = i;
      u.uSize.value.set(o.w, o.h); u.uBend.value = o.bend; u.uWave.value = o.wave; u.uTwist.value = o.twist; u.uR.value = o.r; u.uWork.value = o.work; u.uFace.value = o.face; u.uNames.value = o.names; u.uLetter.value = o.letter; u.uLy.value = o.ly; u.uLs.value = o.ls; u.uLr.value = o.lr; u.uDots.value = o.dots; u.uShade.value = o.shade; u.uDelta.value = o.delta;
      u.uNRep.value = o.w / (o.h * 25.6); u.uNOff.value = (i % 2 ? 1 : -1) * (st.time * .012 + st.ctx.px * .00012) + i * .17;
      u.uLCol.value.set(LET[i]);
      if (tex.w) { const f = Math.min(PROJECTS - 1, Math.max(0, st.ctx.flip)), k = Math.floor(f + 1e-4), n = Math.min(PROJECTS - 1, k + (k % 2 ? 0 : 1)), e = k % 2 ? Math.min(PROJECTS - 1, k + 1) : k; u.uA.value = tex.w[e]; u.uB.value = tex.w[k % 2 ? k : n]; }
    });
    const bx = (s) => s === 3 ? sm(.5, .8, st.p) : s === 4 ? 1 : 0; let sa = bx(st.a); if (st.b !== st.a) sa = lerp(sa, st.b === 4 ? 1 : 0, sm(0, .6, st.t));
    shadow.material.uniforms.a.value = sa * .5; if (sa > .01) { const f = S[2].m.position, c = S[0].m.position.clone().add(S[4].m.position).multiplyScalar(.5), k = por ? 1.05 : 1.9; shadow.position.set(c.x, c.y - k * 1.32, -.3); shadow.scale.set(k * 5.2, k * 1.15, 1); }
    cam.position.x = lerp(cam.position.x, (P.x - .5) * 1.1, .05); cam.position.y = lerp(cam.position.y, (P.y - .5) * .7, .05); cam.lookAt(0, 0, 0);
    R.render(scene, cam);
  }
  async function init(names, chips, onP) {
    S.forEach((s, i) => { s.u.uL.value = glyph('ESKIRA'[i]); s.u.uN.value = ribbon(names[i]); });
    const f = ['b_front', 'b_left', 'b_base', 'b_right', 'b_back', 'b_lid'], u = ['art', ...f, ...Array.from({ length: PROJECTS }, (_, i) => 'w' + i)]; let n = 0;
    const t = await Promise.all(u.map((x) => load(`${img}${x}.webp`).then((r) => { onP(++n / u.length); return r; })));
    const cards = t.slice(7, 15).map((tx, i) => { const c = document.createElement('canvas'), w = 660, h = 864; c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); const im = tx.image; if (im && im.width > 1) { const q = Math.min(im.width, im.height); x.drawImage(im, (im.width - q) / 2, (im.height - q) / 2, q, q, 0, 0, w, w); }
      x.fillStyle = '#0B1D3A'; let f = 66; x.font = `900 ${f}px Anybody, sans-serif`; while (x.measureText(chips[i][0]).width > w - 72) { f -= 2; x.font = `900 ${f}px Anybody, sans-serif`; } x.fillText(chips[i][0], 34, w + 92); x.font = '600 38px "Instrument Sans", sans-serif'; x.fillText(chips[i][1], 36, w + 152); const k = new T.CanvasTexture(c); k.anisotropy = 8; return k; });
    deck.setTex([]); deck.setChips(cards); Promise.all([1, 2, 3].map((i) => load(`${img}h${i}.webp`).then((x) => { if (x !== blank) deck.addTex(i, x); })));
    sh.uArtT.value = t[0]; S.forEach((s, i) => { s.u.uF.value = t[1 + i]; }); tex.w = t.slice(7);
  }
  return { init, resize, frame, S, hub: (y) => deck.hub(y), layout: (l) => { lay = l; }, hit: (x, y) => deck.hit((x - .5) * W, (y - .5) * 10), get W() { return W; }, slower() { if (qual < .5) return; qual *= .78; resize(); }, fire: (a, to, t) => deck.fire(a, to, t), get por() { return por; } };
}
