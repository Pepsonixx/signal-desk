const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255);
const $ = (s) => document.querySelector(s), COARSE = matchMedia('(pointer: coarse)').matches;
/* halftone background: each new colour is printed over the old one */
export const bg = (() => {
  const c = $('#bg'), g = c.getContext('webgl', { antialias: false }); if (!g) return { draw(a, b, t) { document.body.style.background = t > .5 ? b : a; }, size() {} };
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;uniform vec2 r;uniform vec3 a,b;uniform float t,c;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.54);}
  void main(){vec2 f=gl_FragCoord.xy;vec2 q=mat2(.7071,-.7071,.7071,.7071)*f/c;vec2 ce=floor(q)+.5;vec2 w=mat2(.7071,.7071,-.7071,.7071)*ce*c;
  float bd=.34,am=clamp((t*(1.+bd)-w.y/r.y)/bd,0.,1.),d=length(q-ce);float k=t<=0.?0.:t>=1.?1.:smoothstep(d-.04,d+.04,am*.8-.03);
  vec3 col=mix(a,b,k);col+=(h(floor(f/1.5))-.5)*.022;gl_FragColor=vec4(col,1.);}`));
  g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0);
  const u = (n) => g.getUniformLocation(p, n), U = { r: u('r'), a: u('a'), b: u('b'), t: u('t'), c: u('c') }; let key = '';
  return { size() { const d = COARSE ? 1 : Math.min(devicePixelRatio || 1, 1.5); c.width = innerWidth * d; c.height = c.clientHeight * d; g.viewport(0, 0, c.width, c.height); g.uniform2f(U.r, c.width, c.height); g.uniform1f(U.c, Math.max(16, innerWidth / 52) * d); key = ''; },
    draw(a, b, t) { const k = a + b + t.toFixed(4); if (k === key) return; key = k; g.uniform3fv(U.a, rgb(a)); g.uniform3fv(U.b, rgb(b)); g.uniform1f(U.t, t); g.drawArrays(g.TRIANGLES, 0, 3); } };
})();

/* paper riffle, synthesised; off until the visitor turns it on */
let ac = null, sound = false;
export const setSound = (o) => { sound = o; if (o) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } };
export const tick = (n = 0, v = .22) => { if (!sound || !ac) return; const t = ac.currentTime + n * .035, b = ac.createBuffer(1, 1400, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 1400; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 190); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1500 + n * 260; f.Q.value = .8; g.gain.value = v; s.connect(f).connect(g).connect(ac.destination); s.start(t); };
export const riffle = () => { for (let i = 0; i < 6; i++) tick(i); };

