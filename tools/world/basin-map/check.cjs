// Stub-canvas check on synthetic data: finite output, text in bounds, no label collisions.
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'basin.html'), 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
let bad = 0; const fail = (...a) => { bad++; console.log(...a); };
function mk() {
  const texts = [], st = {font: '10px x', textAlign: 'left'}, size = () => +st.font.match(/([\d.]+)px/)[1];
  const t = {
    createImageData: (w, h) => { if (!Number.isInteger(w) || !Number.isInteger(h)) fail('NONINT', w, h); return {data: new Uint8ClampedArray(w * h * 4)}; },
    measureText: s => ({width: s.length * size() * .53}),
    fillText: (s, x, y) => {
      const z = size(), w = s.length * z * .53, l = st.textAlign === 'center' ? x - w / 2 : st.textAlign === 'right' ? x - w : x;
      if (/NaN|undefined|Infinity/.test(s) || !isFinite(x + y)) fail('BAD', s, x, y);
      texts.push({s, x: l, y: y - z * .75, w, h: z * .95});
    },
  };
  return {texts, ctx: new Proxy(t, {
    get: (o, k) => k in o ? o[k] : k in st ? st[k] : (...a) => { if (a.some(v => typeof v === 'number' && !isFinite(v))) fail('NaN arg', String(k), a); },
    set: (o, k, v) => { st[k] = v; return true; }})};
}
const C = {overview: mk(), detail: mk()}, g = {document: {getElementById: i => ({getContext: () => C[i].ctx})}, console};
g.window = g; vm.createContext(g); vm.runInContext(src, g);
function frame(nx, ex, ey) {
  const ny = 120, n = nx * ny, F = {nx, ny, x0: -30000, y0: -30000}, X = i => i % nx, Y = i => Math.floor(i / nx);
  F.initial = Array.from({length: n}, (_, i) => 400 + 300 * Math.sin(X(i) / 9) * Math.cos(Y(i) / 8) + X(i) * 4 - Y(i) * 5);
  F.h = F.initial.map(v => v - 5); F.river = F.h; F.fill = F.h; F.wet = F.h.map(v => v < 0 ? 1 : 0);
  F.site = 34 * nx + 160; F.path = [F.site];
  let c = 160, r = 34; while (c !== ex || r !== ey) { c += Math.sign(ex - c); r += Math.sign(ey - r); F.path.push(r * nx + c); }
  F.down = F.h.map((v, i) => { let b = i; for (const d of [-1, 1, -nx, nx]) { const j = i + d; if (j >= 0 && j < n && Math.abs(X(j) - X(i)) < 2 && F.h[j] < F.h[b]) b = j; } return b; });
  F.Q = Array(n).fill(3e6); [...F.h.keys()].sort((a, b) => F.h[b] - F.h[a]).forEach(i => { if (F.down[i] !== i) F.Q[F.down[i]] += F.Q[i]; });
  F.catchment = F.h.map((_, i) => Math.hypot(X(i) - 158, Y(i) - 46) < 12 || i === F.site ? 1 : 0);
  return F;
}
console.time('render');
const out = g.render({dx: 3020, frames: [frame(180, 59, 6), frame(190, 169, 0)]});
console.timeEnd('render');
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
for (const k in C) {
  const T = C[k].texts; console.log(k, T.length, 'texts, lowest edge', Math.max(...T.map(t => t.y + t.h)).toFixed(0));
  T.forEach((a, i) => {
    if (a.x < 0 || a.x + a.w > 1800 || a.y < 0 || a.y + a.h > 1150) fail(' OUT', a.s, a.x | 0, a.y | 0, a.w | 0);
    T.slice(i + 1).forEach(b => hit(a, b) && fail(' HIT', a.s, '|', b.s));
  });
}
const chk = (n, B) => B.forEach((a, i) => { if (a.cost >= 1e6) fail(' COST', n, a); B.slice(i + 1).forEach(b => (a.cost ?? b.cost) !== undefined && hit(a, b) && fail(' BOX', n, a, b)); }); // map symbols alone may touch
chk('overview', out.overview); out.detail.forEach((b, i) => chk('panel ' + i, b));
console.log(bad ? bad + ' problems' : 'ok'); process.exitCode = bad ? 1 : 0;
