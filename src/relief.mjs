// Hinterland: the relief. PREVIEW-ONLY terrain rendering, pure (no DOM, no canvas).
//
// The engine works on a coarse elevation field and exports honest polygons. This
// module turns that field into something that reads as LAND: it re-traces a clean
// coast, carves the valleys the exported rivers already run in, erodes the rest
// with a stream-power pass, and lights it the way a printed atlas does (warm lit
// slopes, cool shadow, contrast rising with height). Nothing here feeds the
// model or the export; the same world always produces the same picture.
//
// Everything is in DISPLAY coordinates (x right, y DOWN), 0..WX by 0..WY.

import { rdPaint, rdClear, rdInns, rdNet } from './roads.mjs';
import { raPaint, raClear } from './rails.mjs';
import { luPaint, luClear } from './lumen.mjs';
import { cnGround, cnGrow, cnHeld } from './country.mjs';

    // ---- Relief body --------------------------------------------------------
    const RL_CELL = 2;          // world units per height cell
    const rlSmooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

    // Math.hypot of two, to the last bit as V8 works it out, but five times quicker
    const rlHypot = (a, b) => { a = Math.abs(a); b = Math.abs(b); const m = a > b ? a : b; if (!m) return m; a /= m; b /= m; return Math.sqrt(a * a + b * b) * m; };

    // seeded 2-D gradient noise in [-1, 1]
    function rlNoise(seed) {
      const P = new Uint8Array(512), GX = new Float32Array(256), GY = new Float32Array(256);
      let s = seed >>> 0;
      const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      for (let i = 0; i < 256; i++) { P[i] = i; const a = rnd() * Math.PI * 2; GX[i] = Math.cos(a); GY[i] = Math.sin(a); }
      for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = P[i]; P[i] = P[j]; P[j] = t; }
      for (let i = 0; i < 256; i++) P[256 + i] = P[i];
      return (x, y) => {
        const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        const X = xi & 255, Y = yi & 255;
        const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
        const a = P[P[X] + Y], b = P[P[X + 1] + Y], c = P[P[X] + Y + 1], d = P[P[X + 1] + Y + 1];
        const n0 = GX[a] * xf + GY[a] * yf, n1 = GX[b] * (xf - 1) + GY[b] * yf;
        const n2 = GX[c] * xf + GY[c] * (yf - 1), n3 = GX[d] * (xf - 1) + GY[d] * (yf - 1);
        const p = n0 + (n1 - n0) * u, q = n2 + (n3 - n2) * u;
        return (p + (q - p) * v) * 1.5;
      };
    }

    // even-odd scanline fill of rings into a Uint8 mask
    function rlFill(shapes, W, H, cell) {
      const out = new Uint8Array(W * H);
      for (const rings of shapes) {
        const xs = Array.from({ length: H }, () => []);
        for (const rg of rings) for (let i = 0; i < rg.length; i++) {
          const a = rg[i], b = rg[(i + 1) % rg.length];
          if (a[1] === b[1]) continue;
          const lo = a[1] < b[1] ? a : b, hi = a[1] < b[1] ? b : a;
          const r0 = Math.max(0, Math.ceil(lo[1] / cell - 0.5)), r1 = Math.min(H - 1, Math.ceil(hi[1] / cell - 0.5) - 1);
          for (let r = r0; r <= r1; r++) xs[r].push(lo[0] + (hi[0] - lo[0]) * (((r + 0.5) * cell - lo[1]) / (hi[1] - lo[1])));
        }
        for (let r = 0; r < H; r++) {
          const L = xs[r].sort((p, q) => p - q);
          for (let k = 0; k + 1 < L.length; k += 2) {
            const c0 = Math.max(0, Math.ceil(L[k] / cell - 0.5)), c1 = Math.min(W - 1, Math.ceil(L[k + 1] / cell - 0.5) - 1);
            for (let c = c0; c <= c1; c++) out[r * W + c] = 1;
          }
        }
      }
      return out;
    }

    // three box passes: a gaussian, near enough, in place
    function rlBlur(f, W, H, rad) {
      const t = new Float32Array(f.length), n = 2 * rad + 1;
      for (let pass = 0; pass < 3; pass++) {
        for (let y = 0; y < H; y++) {
          const o = y * W; let s = 0;
          for (let k = -rad; k <= rad; k++) s += f[o + Math.max(0, Math.min(W - 1, k))];
          for (let x = 0; x < W; x++) { t[o + x] = s / n; s += f[o + Math.min(W - 1, x + rad + 1)] - f[o + Math.max(0, x - rad)]; }
        }
        for (let x = 0; x < W; x++) {
          let s = 0;
          for (let k = -rad; k <= rad; k++) s += t[Math.max(0, Math.min(H - 1, k)) * W + x];
          for (let y = 0; y < H; y++) { f[y * W + x] = s / n; s += t[Math.min(H - 1, y + rad + 1) * W + x] - t[Math.max(0, y - rad) * W + x]; }
        }
      }
      return f;
    }

    // distance (in cells) to the nearest set cell, plus which cell it was
    function rlDistance(mask, W, H) {
      const N = W * H, near = new Int32Array(N).fill(-1), d = new Float32Array(N).fill(1e9);
      for (let i = 0; i < N; i++) if (mask[i]) { near[i] = i; d[i] = 0; }
      const tryN = (i, x, y, j) => {
        const s = near[j]; if (s < 0 || s === near[i]) return;
        const dx = x - s % W, dy = y - ((s / W) | 0), q = Math.sqrt(dx * dx + dy * dy);
        if (q < d[i]) { d[i] = q; near[i] = s; }
      };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (x) tryN(i, x, y, i - 1);
        if (y) { tryN(i, x, y, i - W); if (x) tryN(i, x, y, i - W - 1); if (x < W - 1) tryN(i, x, y, i - W + 1); }
      }
      for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
        const i = y * W + x;
        if (x < W - 1) tryN(i, x, y, i + 1);
        if (y < H - 1) { tryN(i, x, y, i + W); if (x) tryN(i, x, y, i + W - 1); if (x < W - 1) tryN(i, x, y, i + W + 1); }
      }
      return { d, near };
    }

    // closed iso-rings of a node field f at `level` (inside = f > level). The field
    // is padded with "outside" so every ring closes just beyond the frame.
    function rlContour(f, W, H, cell, level) {
      const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? -1e3 : f[y * W + x];
      const px = (x) => (x < 0 ? -12 : x >= W ? W * cell + 12 : (x + 0.5) * cell);
      const py = (y) => (y < 0 ? -12 : y >= H ? H * cell + 12 : (y + 0.5) * cell);
      const segs = new Map(); // start key -> { p, next }
      const cut = (x0, y0, x1, y1) => {
        const a = at(x0, y0), b = at(x1, y1);
        let t = (level - a) / (b - a);
        if (a < -500) t = 0.05; else if (b < -500) t = 0.95;
        return [px(x0) + (px(x1) - px(x0)) * t, py(y0) + (py(y1) - py(y0)) * t];
      };
      const id = (x, y, v) => ((y + 2) * (W + 4) + x + 2) * 2 + v; // v=0 horizontal edge, 1 vertical edge
      for (let y = -1; y < H; y++) for (let x = -1, c = 0; x < W; x++) {
        c = (c & 4) << 1 | (c & 2) >> 1 | (at(x + 1, y) > level ? 4 : 0) | (at(x + 1, y + 1) > level ? 2 : 0); // its left side is the last one's right, and outside at first
        if (c === 0 || c === 15) continue;
        const T = id(x, y, 0), B = id(x, y + 1, 0), L = id(x, y, 1), R = id(x + 1, y, 1);
        const P = { [T]: () => cut(x, y, x + 1, y), [B]: () => cut(x, y + 1, x + 1, y + 1), [L]: () => cut(x, y, x, y + 1), [R]: () => cut(x + 1, y, x + 1, y + 1) };
        const add = (a, b) => segs.set(a, { p: P[a](), next: b });
        // inside kept on the right of travel, so rings orient consistently
        switch (c) {
          case 1: add(B, L); break; case 2: add(R, B); break; case 3: add(R, L); break;
          case 4: add(T, R); break; case 5: add(T, L); add(B, R); break; case 6: add(T, B); break;
          case 7: add(T, L); break; case 8: add(L, T); break; case 9: add(B, T); break;
          case 10: add(L, B); add(R, T); break; case 11: add(R, T); break; case 12: add(L, R); break;
          case 13: add(B, R); break; case 14: add(L, B); break;
        }
      }
      const rings = [];
      while (segs.size) {
        const start = segs.keys().next().value; let k = start; const rg = [];
        while (segs.has(k)) { const s = segs.get(k); segs.delete(k); rg.push(s.p); k = s.next; }
        if (k === start && rg.length > 3) rings.push(rg);
      }
      return rings;
    }
    const rlArea = (rg) => { let a = 0; for (let i = 0; i < rg.length; i++) { const p = rg[i], q = rg[(i + 1) % rg.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };

    // The coast, redrawn. The traced sea is honest at grid scale but speckled: a
    // blur-and-rethreshold melts the crumbs, then low-amplitude noise puts back
    // detail that looks like surf cut it. `keepDry` points always stay on land.
    function rlCoast(shapes, W, H, noise, keepDry, minArea) {
      if (!shapes.length) return { rings: [], mask: new Uint8Array(W * H) };
      const m = rlFill(shapes, W, H, RL_CELL);
      const f = new Float32Array(m).map(v => v ? 1 : -1);
      rlBlur(f, W, H, 4);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; if (f[i] < -0.98) continue;
        f[i] += 0.30 * noise(x * 0.045, y * 0.045) + 0.17 * noise(x * 0.11 + 40, y * 0.11) + 0.09 * noise(x * 0.27, y * 0.27 + 9);
      }
      for (const [px, py] of keepDry) {
        const cx = px / RL_CELL, cy = py / RL_CELL, R = 11;
        for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(H - 1, cy + R); y++)
          for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(W - 1, cx + R); x++)
            f[y * W + x] -= 2.6 * (1 - rlSmooth(3, R, Math.hypot(x - cx, y - cy)));
      }
      const rings = rlContour(f, W, H, RL_CELL, 0).filter(rg => Math.abs(rlArea(rg)) >= minArea);
      return { rings, mask: rlFill([rings], W, H, RL_CELL) };
    }

    // The slow parts are generators that pause as they go, so a page can work between
    // frames. rlRun does the whole job at once.
    const rlRun = (job) => { let r; do r = job.next(); while (!r.done); return r.value; };

    // Stream-power erosion. Priority-flood from fixed outlets gives a drainage
    // order; drained area then cuts each cell toward its receiver (implicit, so it
    // is stable at any step). `fixed` cells (water, river beds) never move.
    function* rlErode(h, W, H, fixed, up, iters, K, seed) {
      let rs = seed >>> 0; const rnd = () => { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 4294967296; };
      const N = W * H, NB = 2048, order = new Int32Array(N), rank = new Int32Array(N), rec = new Int32Array(N);
      const area = new Float32Array(N), next = new Int32Array(N), head = new Int32Array(NB);
      const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
      for (let it = 0; it < iters; it++) {
        head.fill(-1); rank.fill(-1); rec.fill(-1);
        const seen = new Uint8Array(N);
        let top = 1e-6; for (let i = 0; i < N; i++) if (h[i] > top) top = h[i];
        const push = (i, b) => { next[i] = head[b]; head[b] = i; seen[i] = 1; };
        const bk = (v) => Math.max(0, Math.min(NB - 1, (v / top * (NB - 1)) | 0));
        for (let i = 0; i < N; i++) if (fixed[i]) push(i, bk(h[i]));
        // off-map drainage leaves only at the low points of the frame; were the whole
        // frame an outlet it would sag into a trench around the map
        const rim = []; for (let x = 0; x < W; x++) rim.push(x); for (let y = 1; y < H; y++) rim.push(y * W + W - 1);
        for (let x = W - 2; x >= 0; x--) rim.push((H - 1) * W + x); for (let y = H - 2; y > 0; y--) rim.push(y * W);
        const M = rim.length, reach = W >> 4;
        for (let q = 0; q < M; q++) {
          const v = h[rim[q]]; let low = !seen[rim[q]];
          for (let k = 1; low && k <= reach; k++) if (h[rim[(q + k) % M]] < v || h[rim[(q - k + M) % M]] <= v) low = false;
          if (low) push(rim[q], bk(v));
        }
        if (!head.some(v => v >= 0)) push(rim[0], bk(h[rim[0]]));
        yield;
        let cnt = 0;
        for (let b = 0; b < NB;) {
          const i = head[b]; if (i < 0) { b++; continue; }
          if (cnt && cnt % 6e4 === 0) yield;
          head[b] = next[i]; rank[i] = cnt; order[cnt++] = i;
          const x = i % W, y = (i / W) | 0;
          for (let k = 0; k < 8; k++) {
            const nx = x + DX[k], ny = y + DY[k]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const j = ny * W + nx; if (seen[j]) continue;
            rec[j] = i; push(j, Math.max(b, bk(h[j])));
          }
        }
        for (let q = 0; q < N; q++) { // prefer the steepest neighbour already drained
          if (q % 6e4 === 0) yield;
          const i = order[q]; if (rec[i] < 0) continue;
          const x = i % W, y = (i / W) | 0; let best = 0;
          for (let k = 0; k < 8; k++) {
            const nx = x + DX[k], ny = y + DY[k]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const j = ny * W + nx; if (rank[j] >= rank[i]) continue;
            // a dithered choice: each pass drains a little differently, so the
            // valleys wander instead of locking to the eight grid directions
            const s = (h[i] - h[j]) / (k < 4 ? 1 : 1.41421) * (0.55 + 0.9 * rnd()); if (s > best) { best = s; rec[i] = j; }
          }
        }
        yield; area.fill(1);
        for (let q = N - 1; q >= 0; q--) { const i = order[q]; if (rec[i] >= 0) area[rec[i]] += area[i]; }
        for (let q = 0; q < N; q++) {
          const i = order[q], r = rec[i]; if (r < 0 || fixed[i]) continue;
          const f = K * Math.sqrt(area[i]);
          h[i] = Math.max(h[r], (h[i] + up[i] + f * h[r]) / (1 + f));
        }
      }
      return h;
    }
    // `win` = [x, y, w, h] of the source to cover, in 0..1 (default: all of it).
    // Cubic, because light reads slope: linear steps would show as facets.
    function rlResize(f, W, H, W2, H2, win) {
      const [vx, vy, vw, vh] = win || [0, 0, 1, 1], o = new Float32Array(W2 * H2);
      const taps = (n, m, from, span) => { // four neighbours and weights per output sample
        const at = new Int32Array(m * 4), wt = new Float32Array(m * 4);
        for (let k = 0; k < m; k++) {
          const u = Math.max(0, Math.min(n - 1, (from + (k + 0.5) / m * span) * n - 0.5)), i = Math.floor(u), t = u - i, t2 = t * t, t3 = t2 * t;
          for (let q = 0; q < 4; q++) at[k * 4 + q] = Math.max(0, Math.min(n - 1, i - 1 + q));
          wt[k * 4] = (-t3 + 2 * t2 - t) / 2; wt[k * 4 + 1] = (3 * t3 - 5 * t2 + 2) / 2; wt[k * 4 + 2] = (-3 * t3 + 4 * t2 + t) / 2; wt[k * 4 + 3] = (t3 - t2) / 2;
        }
        return [at, wt];
      };
      const [ax, wx] = taps(W, W2, vx, vw), [ay, wy] = taps(H, H2, vy, vh);
      const r0 = ay[0], r1 = ay[H2 * 4 - 1], mid = new Float32Array((r1 - r0 + 1) * W2);
      for (let y = r0; y <= r1; y++) for (let x = 0, k = 0; x < W2; x++, k += 4)
        mid[(y - r0) * W2 + x] = f[y * W + ax[k]] * wx[k] + f[y * W + ax[k + 1]] * wx[k + 1] + f[y * W + ax[k + 2]] * wx[k + 2] + f[y * W + ax[k + 3]] * wx[k + 3];
      for (let y = 0, k = 0; y < H2; y++, k += 4) {
        const a = (ay[k] - r0) * W2, b = (ay[k + 1] - r0) * W2, c = (ay[k + 2] - r0) * W2, d = (ay[k + 3] - r0) * W2;
        for (let x = 0; x < W2; x++) o[y * W2 + x] = mid[a + x] * wy[k] + mid[b + x] * wy[k + 1] + mid[c + x] * wy[k + 2] + mid[d + x] * wy[k + 3];
      }
      return o;
    }

    // Gullies finer than the terrain grid, for a closer look: waves laid across the
    // fall line, so they run downhill and branch as they shrink. A function of world
    // position alone, so ground looks the same however you came to it. Each octave
    // fades in only once `px` (world units per pixel) is fine enough to draw it, and
    // the finer two give way to rlRib on `rock` (0..1).
    const _gully = new Float64Array(96), _square = new Int32Array(6).fill(1 << 30); // the sixteen waves about a point, kept for the next one in the same square, for each octave
    function rlGully(x, y, gx, gy, px, rock) {
      let e = 0, amp = 1, dx = -gy, dy = gx;
      for (let oct = 0, len = 15; oct < 3; oct++, len *= 0.5, amp *= 0.5) {
        const seen = (1 - rlSmooth(len / 26, len / 13, px)) * (oct ? 1 - rock : 1); if (seen <= 0) break;
        const u = x / len + oct * 17.3, v = y / len + oct * 9.1, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv;
        let sum = 0, wt = 0, sx = 0, o = oct * 32;
        if (_square[oct * 2] !== iu || _square[oct * 2 + 1] !== iv) {
          _square[oct * 2] = iu; _square[oct * 2 + 1] = iv;
          for (let j = -1, k = o; j <= 2; j++) for (let i = -1; i <= 2; i++) { let q = Math.imul(iu + i, 374761393) + Math.imul(iv + j, 668265263) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); q ^= q >>> 16; _gully[k++] = (q & 255) / 510; _gully[k++] = (q >>> 8 & 255) / 510; }
        }
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) {
          const a = fu - i + _gully[o++], b = fv - j + _gully[o++], w = 1 - (a * a + b * b) / 1.6;
          if (w <= 0) continue;
          const ph = (a * dx + b * dy) * 6.283, ww = w * w; sum += Math.cos(ph) * ww; sx += Math.sin(ph) * ww; wt += ww;
        }
        e += amp * seen * sum / wt;
        const k = -0.7 * sx / wt, ox = dx; dx += k * -dy; dy += k * ox; // the next octave branches off this one
      }
      return e;
    }

    // Bare rock, as map engravers cut it: ribs lying down the fall line, each a long wedge
    // with a sharp crest and two flat faces, and smaller ones on those as you come close.
    // Answers about -1..1, in the same way as rlGully.
    let _ribs = null; // where each wedge stands in its square, how it leans and how high; repeats every 64
    function rlRib(x, y, gx, gy, px) {
      const T = _ribs || (_ribs = Float32Array.from({ length: 64 * 64 * 4 }, (_, k) => rlHash(k & 63 << 2, k >> 8, 61 + (k & 3)) * [1, 1, 0.9, 0.5][k & 3] - [0, 0, 0.45, 0][k & 3]));
      let e = 0; const n = Math.hypot(gx, gy) || 1, ux = gx / n, uy = gy / n;
      for (let oct = 0, len = 7; oct < 4; oct++, len *= 0.42) {
        const seen = 1 - rlSmooth(len / 18, len / 9.5, px); if (seen <= 0) break;
        const u = x / len + oct * 13.7, v = y / len + oct * 5.3, iu = Math.floor(u), iv = Math.floor(v); let top = -2;
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
          const k = ((iv + j & 63) << 6 | iu + i & 63) << 2, a = u - iu - i - T[k], b = v - iv - j - T[k + 1], down = a * ux + b * uy, off = b * ux - a * uy + T[k + 2] * down;
          const z = T[k + 3] - Math.abs(off) - 0.5 * Math.abs(down); if (z > top) top = z;
        }
        e += seen * (top + 0.25) * len / 5;
      }
      return e;
    }

    // Build the terrain. `src`:
    //   seed, WX, WY, seaLevel
    //   grid: { nx, ny, v } the engine's heights, (nx+1)*(ny+1) nodes, row 0 = SOUTH
    //   seas, lakes: arrays of [outer, ...holes] rings (display coords)
    //   rivers, brooks: polylines, source to mouth (display coords)
    //   dry: points that must stay on land (the towns)
    //   roads: polylines, for big works to keep clear of (display coords)
    //   wind: [dx, dy] the way it blows (display coords)
    // Returns heights 0..1 above the waterline and the redrawn water.
    const buildRelief = (src) => rlRun(growRelief(src));
    function* growRelief(src) {
      const W = Math.round(src.WX / RL_CELL), H = Math.round(src.WY / RL_CELL), N = W * H;
      const noise = rlNoise(src.seed);
      const sea = rlCoast(src.seas, W, H, noise, src.dry, 420);
      yield;
      const lake = rlCoast(src.lakes, W, H, noise, src.dry, 160);
      const water = new Uint8Array(N);
      for (let i = 0; i < N; i++) water[i] = sea.mask[i] || lake.mask[i];
      yield;
      const toWater = rlDistance(water, W, H).d, toSea = src.lakes.length ? rlDistance(sea.mask, W, H).d : toWater;

      // the engine's field, plus the roughness a 10-unit grid cannot carry
      const g = src.grid.v, nx = src.grid.nx, ny = src.grid.ny, h = new Float32Array(N), span = 100 - src.seaLevel;
      const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
      const G = (x, y) => g[Math.max(0, Math.min(ny, y)) * (nx + 1) + Math.max(0, Math.min(nx, x))];
      for (let y = 0; y < H; y++) { if (y % 40 === 0) yield; for (let x = 0; x < W; x++) {
        // read a little aside of the true spot, or a crest lying along the grid is drawn with a ruler
        const u = (x + 0.5) / W * nx + 0.55 * noise(x * 0.045 + 21, y * 0.045) + 0.25 * noise(x * 0.11 + 21, y * 0.11), v = (1 - (y + 0.5) / H) * ny + 0.55 * noise(x * 0.045, y * 0.045 + 21) + 0.25 * noise(x * 0.11, y * 0.11 + 21), x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy0 = v - y0;
        const row = (j) => cub(G(x0 - 1, j), G(x0, j), G(x0 + 1, j), G(x0 + 2, j), fx);
        let e = Math.max(0, cub(row(y0 - 1), row(y0), row(y0 + 1), row(y0 + 2), fy0) - src.seaLevel) / span;
        e = 0.10 * e + 0.95 * Math.pow(e, 1.9);     // plains lie flat, the high ground stands up
        // only what is finer than the grid: the hills and valleys are the engine's own,
        // because the rivers, roads and towns were laid out on them
        const i = y * W + x, r2 = 1 - Math.abs(noise(x * 0.031 + 5, y * 0.031)), r3 = noise(x * 0.07, y * 0.07 + 3);
        if (!water[i]) e += (0.012 + 0.34 * e) * (0.3 * (r2 * r2 - 0.55) + 0.25 * r3);
        // the land comes down to the sea; a lake lies at its own height, wherever that is
        h[i] = sea.mask[i] ? 0 : Math.max(0.002, e * (0.25 + 0.75 * rlSmooth(0, 34, toSea[i])) + 0.012);
      } }

      // the rivers the model exports are the valleys: burn a monotone bed and
      // draw the land down to it on both sides
      const bed = new Float32Array(N), isBed = new Uint8Array(N);
      const beds = [...src.rivers, ...(src.brooks || [])];
      for (const rv of beds) {
        const deep = src.rivers.includes(rv) ? 1 : 0.35; let lo = Infinity;
        for (let k = 0; k + 1 < rv.length; k++) {
          const a = rv[k], b = rv[k + 1], st = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / RL_CELL * 1.5));
          for (let q = 0; q <= st; q++) {
            const x = ((a[0] + (b[0] - a[0]) * q / st) / RL_CELL) | 0, y = ((a[1] + (b[1] - a[1]) * q / st) / RL_CELL) | 0;
            if (x < 0 || y < 0 || x >= W || y >= H) continue;
            const i = y * W + x; lo = Math.min(lo, h[i] * (1 - deep * (0.07 + 0.40 * rlSmooth(0.06, 0.4, h[i]))));
            bed[i] = isBed[i] ? Math.min(bed[i], lo) : lo; isBed[i] = 1;
          }
        }
      }
      yield;
      if (beds.length) {
        const D = rlDistance(isBed, W, H); yield;
        // the high ground between two streams lies halfway, and halfway is a ruled line: so ask a
        // little aside, the further from a stream the more, and ease the cut where two of them meet
        const cut = new Float32Array(N);
        for (let i = 0; i < N; i++) {
          if (i % 1e5 === 0) yield;
          if (water[i] || D.near[i] < 0) continue;
          const x = i % W, y = i / W | 0, off = Math.min(9, 0.45 * D.d[i]), k = Math.max(0, Math.min(H - 1, Math.round(y + off * noise(x * 0.06, y * 0.06 + 50)))) * W + Math.max(0, Math.min(W - 1, Math.round(x + off * noise(x * 0.06 + 50, y * 0.06))));
          const b = bed[D.near[k]], w = 20 + 26 * Math.min(1, h[i] * 1.6);
          cut[i] = D.d[i] === 0 ? h[i] - b : Math.max(0, h[i] - b - (h[i] - b) * rlSmooth(0, w, D.d[k]) - 0.002);
        }
        const eased = rlBlur(cut.slice(), W, H, 4);
        for (let i = 0; i < N; i++) if (!water[i] && D.near[i] >= 0) h[i] -= cut[i] + (Math.min(eased[i], h[i] * 0.9) - cut[i]) * rlSmooth(3, 14, D.d[i]);
      }
      const busy = isBed.slice(); // 1 a river, 2 a road
      for (const rd of src.roads || []) for (let k = 0; k + 1 < rd.length; k++) for (let q = 0, st = Math.ceil(Math.hypot(rd[k + 1][0] - rd[k][0], rd[k + 1][1] - rd[k][1]) / RL_CELL) + 1; q <= st; q++) {
        const x = (rd[k][0] + (rd[k + 1][0] - rd[k][0]) * q / st) / RL_CELL | 0, y = (rd[k][1] + (rd[k + 1][1] - rd[k][1]) * q / st) / RL_CELL | 0; if (x >= 0 && y >= 0 && x < W && y < H && !busy[y * W + x]) busy[y * W + x] = 2;
      }
      const fixed = new Uint8Array(N);
      for (let i = 0; i < N; i++) fixed[i] = water[i] || isBed[i];

      // erode coarse first (the big valleys), then fine (the gullies)
      const W2 = W >> 1, H2 = H >> 1, N2 = W2 * H2;
      const h2 = new Float32Array(N2), fx2 = new Uint8Array(N2), up2 = new Float32Array(N2);
      for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
        const i = (y * 2) * W + x * 2, o = y * W2 + x;
        h2[o] = (h[i] + h[i + 1] + h[i + W] + h[i + W + 1]) / 4;
        fx2[o] = fixed[i] | fixed[i + 1] | fixed[i + W] | fixed[i + W + 1];
        if (fx2[o]) h2[o] = Math.min(h[i], h[i + 1], h[i + W], h[i + W + 1]);
        up2[o] = h2[o] * 0.05;
      }
      const pre = h2.slice();
      yield* rlErode(h2, W2, H2, fx2, up2, 6, 0.030, src.seed);
      let m0 = 0, m1 = 1e-6; for (let i = 0; i < N2; i++) { m0 = Math.max(m0, pre[i]); m1 = Math.max(m1, h2[i]); }
      for (let i = 0; i < N2; i++) h2[i] *= Math.min(1, m0) / m1; // the crest keeps the height the engine gave it
      const dh = new Float32Array(N2); for (let i = 0; i < N2; i++) dh[i] = h2[i] - pre[i];
      const dH = rlResize(dh, W2, H2, W, H);
      const up = new Float32Array(N);
      for (let i = 0; i < N; i++) if (!fixed[i]) { h[i] = Math.max(0.001, h[i] + dH[i]); up[i] = h[i] * 0.02; }
      yield* rlErode(h, W, H, fixed, up, 5, 0.022, src.seed + 1);
      yield;
      const soft = rlBlur(h.slice(), W, H, 1);
      for (let i = 0; i < N; i++) if (!water[i]) h[i] = isBed[i] ? soft[i] : 0.2 * h[i] + 0.8 * soft[i];
      return { W, H, cell: RL_CELL, h, water, toWater, sea: sea.rings, lakes: lake.rings, noise, busy, streams: src.streams || [], wind: src.wind || [1, 0] };
    }

    // ---- The palette of the land: low ground by climate, high ground by height
    const RL_LAND = { grassland: [205, 212, 160], forest: [150, 178, 130], steppe: [226, 218, 178], badland: [228, 206, 170], moor: [192, 192, 158], marsh: [170, 198, 166], alpine: [208, 204, 194] };
    const RL_ROCK = [176, 164, 150], RL_SNOW = [229, 236, 244], RL_PINE = [128, 160, 130];

    // how much of the good ground near a town is under the plough
    const RL_TILTH = { grassland: 1, forest: 0.8, steppe: 0.75, marsh: 0.6, moor: 0.45, badland: 0.35, alpine: 0.25 };
    const RL_CROP = [[214, 204, 132], [226, 208, 146], [150, 184, 104], [178, 200, 126], [194, 168, 124], [166, 192, 128]], RL_FALLOW = [184, 182, 134];
    const rlHash = (a, b, c) => { let q = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1440662683) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };

    // The field a point lies in, or null: estate land surveyed square to the town's
    // avenues, in fields big enough for machines. A site's `till` (0..1, by
    // its people) says how far out they are worked, `was` how far in living memory:
    // between the two the land is `wild`, let go and growing over.
    // A field belongs to the town whose land its middle lies in, all of it, so that where one
    // town's land meets another's the line between them is the edge of a field.
    function rlField(F, sites, WX0, noise, x, y) {
      const cw = F.cw, c = Math.max(0, Math.min(F.ch - 1, y * cw / WX0 | 0)) * cw + Math.max(0, Math.min(cw - 1, x * cw / WX0 | 0)), j = F.sole[c]; // most ground can only be one town's
      if (j > -2) return j < 0 ? null : rlTilled(F, sites[j], j, WX0, x, y);
      for (const j of F.lords[c]) { const q = rlTilled(F, sites[j], j, WX0, x, y); if (q) return q; }
      return null;
    }
    // the same of one town's fields; each town's last one is kept, for the next pixel is most often in it too
    function rlTilled(F, S, j, WX0, x, y) {
      const till = S.till, was = S.was; if (!(till || was)) return null;
      const Q = F.plough[j], bx = x - S.x, by = y - S.y, u = bx * Q.ca + by * Q.sa, v = by * Q.ca - bx * Q.sa, row = Math.floor(v / 12);
      if (Q.row !== row) { Q.row = row; Q.col = NaN; Q.L = 16 + 18 * rlHash(row, j, 1); Q.off = rlHash(row, j, 2); }
      const L = Q.L, uu = u / L + Q.off, col = Math.floor(uu); if (Q.col !== col) rlPatch(F, S, j, WX0, row, col);
      const good = Q.good; if (good < 0) return null; const wild = !(till > 0 && good >= 0.8 * (1 - till)); if (wild && !(was > 0 && good >= 0.8 * (1 - was))) return null;
      const fv = v / 12 - row, fu = uu - col; return { wild, crop: Q.crop, edge: Math.min(Math.min(fv, 1 - fv) * 12, Math.min(fu, 1 - fu) * L), furrow: Q.h < 0.5 ? u : v };
    }
    function rlPatch(F, S, j, WX0, row, col) { // asked of its middle, so a field is whole or not there
      const Q = F.plough[j], cw = F.cw, mu = (col + 0.5 - Q.off) * Q.L, mv = (row + 0.5) * 12, mid = Math.max(0, Math.min(F.ch - 1, (S.y + mu * Q.sa + mv * Q.ca) * cw / WX0 | 0)) * cw + Math.max(0, Math.min(cw - 1, (S.x + mu * Q.ca - mv * Q.sa) * cw / WX0 | 0));
      Q.col = col; Q.h = rlHash(row, col, j + 3); Q.good = F.lord[mid] === j ? F.farm[mid] - 0.05 - 0.4 * Q.h : -1; Q.crop = rlHash(col, row, j + 9);
    }

    // ---- Cities, close enough to see ----------------------------------------
    // `F.eff` says how hard each spot is to build on, in the same units as a site's `town`:
    // near the square, along a road and on the level is easy. A city is every spot easier
    // than `town`, so it spreads down its roads and round its hills, and grows and shrinks
    // year by year without a street moving. `peak` is the largest it ever was and fixes the
    // walled old town; `stood` is how far its stones still reach. Outside the wall come
    // districts, each with its own street grid, use and roofs. Everything is a function of
    // world position, so strips and pans agree.
    const RL_TAU = Math.PI * 2, RL_AVES = 8, RL_RING = 2.4, RL_STREET = [236, 225, 200], RL_GARDEN = [172, 188, 126];
    const RL_ROOFS = [[[226, 208, 172], [214, 192, 154], [234, 222, 198]], [[196, 132, 98], [206, 150, 112], [182, 116, 88]], [[134, 142, 152], [152, 156, 162], [118, 126, 140]], [[214, 178, 132], [200, 160, 118], [226, 200, 158]]];
    const RL_DOME = [[92, 160, 152], [206, 168, 88], [98, 138, 170], [222, 214, 196]], RL_LUMEN = [104, 184, 178], RL_GLEAM = [206, 238, 226];
    const rlCore = (S) => (S.peak >= 13 ? 1.8 + RL_RING * Math.round((Math.min(15, 0.42 * S.peak) - 1.8) / RL_RING) : 0);
    const rlAt = (R, f, x, y) => { // a value of the terrain grid, between its cells
      const u = Math.max(0, Math.min(R.W - 1.001, x / R.cell - 0.5)), v = Math.max(0, Math.min(R.H - 1.001, y / R.cell - 0.5)), i = u | 0, k = v | 0, a = u - i, b = v - k, c = k * R.W + i;
      return (f[c] * (1 - a) + f[c + 1] * a) * (1 - b) + (f[c + R.W] * (1 - a) + f[c + R.W + 1] * a) * b;
    };
    // How far a point is from the water's edge of the nearest river or brook, as it is drawn
    // close up: below 0 is water, and 9 is far enough not to care. `R.streams` holds each
    // course as [x, y, half its width] points.
    const RL_BIN = 8;
    function rlBeds(R) {
      return R.beds = R.beds || rlBins((R.streams || []).map(line => { // each point also knows how far it is from the spring, how it bends and how it falls
        let s = 0; const P = line.map((p, i) => [p[0], p[1], p[2], s += i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0, 0, 0]);
        P.forEach((p, k) => {
          let i = k, j = k; while (i > 0 && p[3] - P[i][3] < 5) i--; while (j < P.length - 1 && P[j][3] - p[3] < 5) j++;
          const ax = p[0] - P[i][0], ay = p[1] - P[i][1], bx = P[j][0] - p[0], by = P[j][1] - p[1], l = Math.hypot(ax, ay) * Math.hypot(bx, by);
          p[4] = l ? Math.max(-1, Math.min(1, 1.6 * (ax * by - ay * bx) / l)) : 0; p[5] = i < j ? (rlAt(R, R.h, P[i][0], P[i][1]) - rlAt(R, R.h, P[j][0], P[j][1])) / (P[j][3] - P[i][3] || 1) : 0;
        });
        return P;
      }), 4);
    }
    // The water at a point, close up: [how much of it covers the ground, colour], or null. It is
    // deep outside a bend and shoals to gravel on the inside, runs in ripples, and breaks white
    // where it falls. Never thinner than can be seen, but for the thread below a spring.
    function rlWater(R, x, y, px) {
      let e = 9, A, B, T = 0, side = 0; for (const [a, b] of rlBeds(R).get(Math.floor(y / RL_BIN) * 4096 + Math.floor(x / RL_BIN)) || []) {
        const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)), hw = a[2] + t * (b[2] - a[2]), d = rlHypot(x - a[0] - t * dx, y - a[1] - t * dy) - hw;
        if (d < e) { e = d; A = a; B = b; T = t; side = (dx * (y - a[1]) - dy * (x - a[0])) / Math.sqrt(l); }
      }
      if (e > 2) return null;
      const of = (k) => A[k] + T * (B[k] - A[k]), hw = of(2), s = of(3), show = Math.max(hw, 1.05 * px * rlSmooth(0, 10, s)), n = R.noise; e += hw - show;
      const inner = of(4) * Math.sign(side), big = rlSmooth(0.22, 0.4, hw), bar = big && big * rlSmooth(0.12, 0.4, inner) * rlSmooth(-0.5, 0.1, n(s * 0.05, 7)), rim = e + 0.1 * bar * n(x * 1.3, y * 1.3), cover = Math.max(0, Math.min(1, 0.5 - (rim - 0.35 * bar) / px)); if (!cover) return null;
      const dry = Math.max(0, Math.min(1, 0.5 + (rim + 0.55 * bar * hw) / px)) * (bar > 0.02 ? 1 : 0), deep = Math.max(0, Math.min(1, (-e / Math.max(show, 0.2) - 0.45 * inner) * (0.55 + 0.45 * rlSmooth(0.1, 0.6, hw)) + 0.12 * n(x * 0.5, y * 0.5)));
      const run = 5 * n(s * 1.2, side * 4 + 30) * (1 - rlSmooth(0.15, 0.4, px)), foam = rlSmooth(0.0012, 0.004, of(5)) * rlSmooth(0, 0.45, n(s * 1.1 + 9, side * 5)), edge = 0.6 * (1 - rlSmooth(0, 1.6 * px, Math.abs(e))) * (1 - dry), C = [0, 0, 0];
      for (let c = 0; c < 3; c++) {
        let v = deep < 0.5 ? [138, 188, 200][c] + ([112, 170, 194][c] - [138, 188, 200][c]) * 2 * deep : [112, 170, 194][c] + ([90, 146, 176][c] - [112, 170, 194][c]) * (2 * deep - 1);
        v += run; v += ([242, 248, 248][c] - v) * 0.8 * foam; v += ([72, 112, 122][c] - v) * edge; C[c] = v + ([212 + 9 * n(x * 3, y * 3), 202 + 9 * n(x * 3, y * 3), 174][c] - v) * dry;
      }
      return [cover, C];
    }
    function rlBins(lines, m) { // every stretch of these lines, filed under the squares within `m` of it
      const beds = new Map();
      for (const line of lines) for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i];
        for (let y = Math.floor((Math.min(a[1], b[1]) - m) / RL_BIN); y <= (Math.max(a[1], b[1]) + m) / RL_BIN; y++) for (let x = Math.floor((Math.min(a[0], b[0]) - m) / RL_BIN); x <= (Math.max(a[0], b[0]) + m) / RL_BIN; x++) { const k = y * 4096 + x; beds.has(k) ? beds.get(k).push([a, b]) : beds.set(k, [[a, b]]); }
      }
      return beds;
    }
    const _bed = { of: null, key: 0, near: [] }; // the last square asked after: a row of pixels stays in one for long
    function rlEdge(R, x, y) {
      const B = rlBeds(R), key = Math.floor(y / RL_BIN) * 4096 + Math.floor(x / RL_BIN); if (_bed.key !== key || _bed.of !== B) { _bed.of = B; _bed.key = key; _bed.near = B.get(key) || []; }
      const L = _bed.near; let e = 9; for (let i = 0; i < L.length; i++) {
        const a = L[i][0], b = L[i][1], dx = b[0] - a[0], dy = b[1] - a[1], s = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), t = s < 0 ? 0 : s > 1 ? 1 : s, ex = x - a[0] - t * dx, ey = y - a[1] - t * dy;
        const d = Math.sqrt(ex * ex + ey * ey) - a[2] - t * (b[2] - a[2]); if (d < e) e = d;
      }
      return e;
    }
    // The coast is redrawn after the engine laid its rivers, so a course can stop short of the
    // water: this leads one on over the last of the land and just into it, a river the nearest
    // way. A brook far out bends with the falling ground, and takes the nearest way at the last.
    function rlReach(R, line, river) {
      const out = line.slice(); let [x, y, ...w] = line[line.length - 1], d = rlAt(R, R.toWater, x, y) * R.cell; if (d < 0.5 || d > (river ? 40 : 60)) return out;
      const down = (f, s) => { const gx = rlAt(R, f, x + s, y) - rlAt(R, f, x - s, y), gy = rlAt(R, f, x, y + s) - rlAt(R, f, x, y - s), g = Math.hypot(gx, gy) || 1; return [-gx / g, -gy / g]; };
      const from = line[Math.max(0, line.length - 4)]; let vx = x - from[0], vy = y - from[1], v = Math.hypot(vx, vy) || 1; vx /= v; vy /= v; // it goes on the way it was going, and turns by degrees
      for (let k = 0; k < 90 && d > 0.2; k++) {
        const [ax, ay] = down(R.toWater, 1), far = river ? 0 : rlSmooth(6, 16, d), [bx, by] = far ? down(R.h, 5) : [0, 0], sway = far * 0.8 * R.noise(x * 0.09, y * 0.09 + 17), ux = ax + 0.6 * far * bx - sway * ay + 4 * far * vx, uy = ay + 0.6 * far * by + sway * ax + 4 * far * vy, l = Math.hypot(ux, uy) || 1;
        vx = ux / l; vy = uy / l; x += 1.5 * vx; y += 1.5 * vy; d = rlAt(R, R.toWater, x, y) * R.cell; out.push([x, y, ...w]);
        if (R.busy) R.busy[Math.max(0, Math.min(R.H - 1, y / R.cell | 0)) * R.W + Math.max(0, Math.min(R.W - 1, x / R.cell | 0))] = 1; // or nobody would look for water here
      }
      return out;
    }
    // How far a point is from the sea's edge, up to 7, and the way from the edge to it. What
    // the edge is like comes from the land behind (F.steep): sand under low country, and rock
    // under high. rlBeach is how broad the sand lies at a point.
    function rlStrand(R, x, y) {
      R.strand = R.strand || rlBins(R.sea.map(rg => [...rg, rg[0]]), 7);
      let e = 7, nx = 0, ny = 0; for (const [a, b] of R.strand.get(Math.floor(y / RL_BIN) * 4096 + Math.floor(x / RL_BIN)) || []) {
        const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, d = rlHypot(ex, ey);
        if (d < e) { e = d; nx = ex / (d || 1); ny = ey / (d || 1); }
      }
      return [e, nx, ny];
    }
    const rlBeach = (R, F, x, y) => Math.max(0, (1 - 1.6 * rlAt(R, F.steep, x, y)) * (1.5 + 1.5 * R.noise(x * 0.055, y * 0.055 + 33)));
    // the same, asked first of the coarse grid, since most ground is nowhere near water
    const rlBank = (R, F, x, y) => F.bank[(y / R.cell | 0) * R.W + (x / R.cell | 0)] < 7 ? rlEdge(R, x, y) : 9;
    // Where a town carries a street over its water: at the avenues of the old town, and every
    // few streets beyond. Answers [x, y, half length, angle]; a road brings its own bridge, and
    // no two of either stand close together.
    function rlBridges(R, sites) {
      const F = R.fields, out = []; if (!F) return out;
      const key = sites.map(S => (S.town || 0) + "/" + (S.peak || 0)).join(); if (F.spans && F.spans.key === key) return F.spans;
      const walk = (f) => { for (const line of R.streams || []) for (let i = 1, s = 0; i < line.length; i++) {
        const a = line[i - 1], b = line[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.4)); if (i === 1) f(null);
        for (let q = 0; q < n; q++) {
          const x = a[0] + (b[0] - a[0]) * q / n, y = a[1] + (b[1] - a[1]) * q / n, c = (y / R.cell | 0) * R.W + (x / R.cell | 0), S = sites[F.who[c]];
          f(!S || !S.town || F.eff[c] > S.town - 1 || R.water[c] ? null : S, x, y, a, b, L / n, F.lay[F.who[c]]);
        } } };
      const roads = []; walk((S, x, y) => { if (S && Math.hypot(x - S.x, y - S.y) > rlCore(S) && rdClear(R, x, y, 1) < 0) roads.push([x, y]); });
      let since = 4; walk((S, x, y, a, b, step, lay) => {
        since += step; if (!S) { since = 4; return; }
        const d = Math.hypot(x - S.x, y - S.y), way = Math.atan2(y - S.y, x - S.x), th = (way - lay) / RL_TAU * RL_AVES, old = d < rlCore(S), slant = Math.abs(Math.sin(way - Math.atan2(b[1] - a[1], b[0] - a[0]))), on = old && slant > 0.8 && Math.abs(th - Math.round(th)) * RL_TAU / RL_AVES * d < 0.25;
        if (on ? since < 1.6 : since < (old ? 6 : 8)) return; if (out.concat(roads).some(p => Math.hypot(p[0] - x, p[1] - y) < 4)) return;
        out.push(on ? [x, y, (a[2] + 0.7) / slant, way] : [x, y, a[2] + 0.7, Math.atan2(b[0] - a[0], a[1] - b[1])]); since = 0;
      });
      out.key = key; return F.spans = out;
    }
    // what a district is given over to; the map from afar asks the same (see cities.mjs)
    function rlQuarter(R, F, S, j, sx, sy, id) {
      const far = rlAt(R, F.eff, sx, sy) / Math.max(1, S.peak || Math.max(S.town || 0, S.stood || 0)), q = rlHash(id, j, 93);
      if (S.peak < 13) return q < 0.55 ? "villa" : "terrace";
      return q > 0.955 ? "park" : far > 0.8 ? (q < 0.5 ? "villa" : q < 0.68 ? "mill" : "terrace") : far > 0.5 ? (q < 0.17 ? "mill" : q < 0.34 ? "poor" : q < 0.42 ? "villa" : "terrace") : q < 0.3 ? "grand" : "terrace";
    }
    // A village lies along its road, which is how it came to be there: its plots stand in rows on
    // either side, facing it. `P` is the piece of road, [x, y, way along], or null where there is none.
    function rlHamlet(R, h) {
      if (h.P !== undefined) return h.P; let best = 3, l0 = null, k0 = 0;
      for (const l of rdNet(R)) if (!l.lane) l.forEach((p, i) => { const q = l[i + 1] || p, dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((h.x - p[0]) * dx + (h.y - p[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(h.x - p[0] - t * dx, h.y - p[1] - t * dy); if (d < best) { best = d; l0 = l; k0 = i; } });
      if (!l0) return h.P = null; let i = k0, j = k0; while (i > 0 && l0[k0][2] - l0[i][2] < 18) i--; while (j < l0.length - 1 && l0[j][2] - l0[k0][2] < 18) j++;
      return h.P = l0.slice(i, j + 1);
    }
    // The plot a point lies in, beyond the old town. Left in _lot: what the district is for and its
    // roofs, how far in from a street the point is (`bd` counts only the boulevards), where in the
    // plot, whose sides are lu and lv, the plot's middle and turn, and its number. `row` is how far back from its road a village's plot
    // stands, and -1 in a district.
    const _lot = { type: "", tint: 0, a: 0, b: 0, key: 0, e: 0, bd: 0, fu: 0, fv: 0, lu: 0, lv: 0, X: 0, Y: 0, ca: 0, sa: 0, row: -1 };
    const _near = { gx: NaN, gy: NaN, x: new Float64Array(9), y: new Float64Array(9) }, _quarter = { id: NaN, S: null, F: null, big: 0, type: "", tint: 0, ca: 0, sa: 0 }; // the last centres and the last district asked after
    function rlLot(R, F, S, j, x, y) {
      const Q = _lot; let near = RL_HAMLET, h = null, k = 0;
      if (F.village[Math.max(0, Math.min(R.H - 1, y / R.cell | 0)) * R.W + Math.max(0, Math.min(R.W - 1, x / R.cell | 0))]) for (let i = 0, L = F.hamlets[j]; i < L.length; i++) { const dx = L[i].x - x, dy = L[i].y - y; if (dx > near || dx < -near || dy > near || dy < -near) continue; const d = rlHypot(dx, dy); if (d < near && rlHamlet(R, L[i])) { near = d; h = L[i]; k = i; } }
      if (h) {
        const P = h.P; let d2 = 1e9, s = 0, side = 1; for (let i = 1; i < P.length; i++) { const a = P[i - 1], dx = P[i][0] - a[0], dy = P[i][1] - a[1], LL = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / LL)), ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, d = ex * ex + ey * ey; if (d < d2) { d2 = d; s = a[2] + t * (P[i][2] - a[2]); side = ey * dx - ex * dy < 0 ? -1 : 1; } }
        const lu = 2.1, lv = 2.4, front = [0.62, 0.42, 0.25][P[0][3]], v = Math.sqrt(d2) - front, row = Math.max(0, Math.floor(v / lv)), s0 = P[0][2] + (side > 0 ? 0 : 1.05) + (row % 2) * 0.7, a = Math.floor((s - s0) / lu), ms = s0 + (a + 0.5) * lu; let i = 1; while (i < P.length - 1 && P[i][2] < ms) i++;
        const p = P[i - 1], q = P[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = (ms - p[2]) / (q[2] - p[2] || 1), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, m = side * (front + (row + 0.5) * lv);
        Q.type = "village"; Q.tint = Math.floor(rlHash(k, j, 95) * 4); Q.a = a; Q.b = 2 * row + (side > 0 ? 1 : 0); Q.key = ((5e5 + k) * 64 + a + 32) * 64 + Q.b + 32; Q.row = row; Q.lu = lu; Q.lv = lv; Q.fu = s - s0 - a * lu; Q.fv = v - row * lv; Q.X = p[0] + t * (q[0] - p[0]) - uy * m; Q.Y = p[1] + t * (q[1] - p[1]) + ux * m; Q.ca = ux * side; Q.sa = uy * side;
        Q.a += 31 * k; Q.bd = RL_HAMLET - near; Q.e = Math.min(Q.bd, v, 0.02 + Math.min(Q.fu, lu - Q.fu, Q.fv, lv - Q.fv)); return;
      }
      // the district: the nearest of a jittered lattice of centres, a boulevard where two meet
      const DS = 15, gx = Math.floor(x / DS), gy = Math.floor(y / DS), K = _near; let d1 = 1e9, d2 = 1e9, n = 0;
      if (K.gx !== gx || K.gy !== gy) { K.gx = gx; K.gy = gy; for (let k = 0; k < 9; k++) { const p = gx + k % 3 - 1, q = gy + (k / 3 | 0) - 1; K.x[k] = (p + 0.2 + 0.6 * rlHash(p, q, 91)) * DS; K.y[k] = (q + 0.2 + 0.6 * rlHash(p, q, 92)) * DS; } }
      for (let k = 0; k < 9; k++) { const dx = K.x[k] - x, dy = K.y[k] - y, dd = dx * dx + dy * dy; if (dd < d1) { d2 = d1; d1 = dd; n = k; } else if (dd < d2) d2 = dd; }
      const sx = K.x[n], sy = K.y[n], id = (gx + n % 3 - 1) * 4096 + gy + (n / 3 | 0) - 1, big = S.peak || Math.max(S.town || 0, S.stood || 0), D = _quarter; d1 = Math.sqrt(d1); d2 = Math.sqrt(d2);
      if (D.id !== id || D.S !== S || D.F !== F || D.big !== big) { const ang = Math.atan2(sy - S.y, sx - S.x) + 0.7 * (rlHash(id, j, 94) - 0.5); D.id = id; D.S = S; D.F = F; D.big = big; D.type = rlQuarter(R, F, S, j, sx, sy, id); D.ca = Math.cos(ang); D.sa = Math.sin(ang); D.tint = Math.floor(rlHash(id, j, 95) * 4); }
      const { type, ca, sa } = D, u = (x - sx) * ca + (y - sy) * sa, v = (y - sy) * ca - (x - sx) * sa;
      const [lu, lv] = RL_LOT[type] || RL_LOT.terrace, a = Math.floor(u / lu), b = Math.floor(v / lv), mu = (a + 0.5) * lu, mv = (b + 0.5) * lv;
      Q.type = type; Q.tint = D.tint; Q.a = a + id * 31; Q.b = b; Q.key = (id * 64 + a + 32) * 64 + b + 32; Q.row = -1; Q.lu = lu; Q.lv = lv; Q.fu = u - a * lu; Q.fv = v - b * lv; Q.X = sx + mu * ca - mv * sa; Q.Y = sy + mu * sa + mv * ca; Q.ca = ca; Q.sa = sa;
      Q.bd = (d2 - d1) / 2 - 0.42; Q.e = Math.min(Q.bd, Math.min(Q.fu, lu - Q.fu) - 0.2, Math.min(Q.fv, lv - Q.fv) - 0.2);
    }
    const RL_HAMLET = 11.5, RL_LOT = { villa: [2.3, 2.1], mill: [6.4, 3.9], grand: [4.4, 3.4], poor: [3.4, 2.4], terrace: [4.2, 2.5] };
    // whether a road runs between two points
    function rlAcross(R, x, y, X, Y) {
      for (const [a, b] of rdNet(R).bins.get(Math.floor(y / RL_BIN) * 4096 + Math.floor(x / RL_BIN)) || []) {
        const p = (X - x) * (a[1] - y) - (Y - y) * (a[0] - x), q = (X - x) * (b[1] - y) - (Y - y) * (b[0] - x); if (p > 0 === q > 0) continue;
        const m = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), n = (b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0]); if (m > 0 !== n > 0) return true;
      }
      return false;
    }
    // What is known of the plot now in _lot, worked out once: how large the town must be to reach its
    // middle (at) and to stand all round it (round), and whether it is built on (is), by rlBuilt.
    function rlPlot(R, F, S, j) {
      const { key, X, Y } = _lot, f = F.eff; let T = F.lots[j]; if (!T || T.peak !== S.peak) T = F.lots[j] = { peak: S.peak, key: -1, plot: null, all: new Map() };
      if (T.key === key) return T.plot; let P = T.all.get(key);
      if (!P) T.all.set(key, P = { at: rlAt(R, f, X, Y), round: Math.round(Math.max(rlAt(R, f, X + 4.5, Y), rlAt(R, f, X - 4.5, Y), rlAt(R, f, X, Y + 4.5), rlAt(R, f, X, Y - 4.5))), is: -1 });
      T.key = key; return T.plot = P;
    }
    // Whether that plot is built on: 0 where a road runs over its middle or leaves less than
    // half of it, or a villa's one house would not stand whole; 3 where the plot is itself the lesser part of
    // one, cut by a boulevard; 1 where a village plot has no room for its house, or a grand one for a dome, else 2.
    function rlBuilt(R, F, S, j, P) {
      const { type, key, X, Y, ca, sa, lu, lv, row, a, b } = _lot; let is = P.is;
      if (is < 0) {
        const ring = rlCore(S) && rlCore(S) + 1.6, at = (u, v) => { const x = X + u * ca - v * sa, y = Y + u * sa + v * ca; rlLot(R, F, S, j, x, y); return _lot.key === key && _lot.e > 0 && F.who[Math.max(0, Math.min(R.H - 1, y / R.cell | 0)) * R.W + Math.max(0, Math.min(R.W - 1, x / R.cell | 0))] === j && Math.hypot(x - S.x, y - S.y) > ring ? rdClear(R, x, y, 1) > 0.3 && !rlAcross(R, x, y, X, Y) ? 2 : 1 : 0; }; is = row < 0 && !at(0, 0) ? 3 : 2;
        if (rdClear(R, X, Y, 1) < 0.3) is = 0; else if (rdClear(R, X, Y, 1) < 9) { let all = 0, left = 0; for (let v = -4.5; v < 5; v++) for (let u = -4.5; u < 5; u++) { const q = at(u * lu / 10, v * lv / 10); if (q) all++; if (q > 1) left++; } if (left < Math.max(0.55 * all, 22)) is = 0; }
        if (is && (type === "villa" || row >= 0)) { const [hu, hv, u, v] = rlHouse(a, b, j, row, lu, lv); if (![[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].every(([p, q]) => { const U = u - lu / 2 + p * hu, V = v - lv / 2 + q * hv; return at(U, V) > 1 && rlEdge(R, X + U * ca - V * sa, Y + U * sa + V * ca) > 0.8; })) is = row < 0 ? 0 : 1; }
        if (is === 2 && type === "grand" && [[1.05, 0], [-1.05, 0], [0, 1.05], [0, -1.05]].some(([p, q]) => at(p, q) < 2)) is = 1;
        P.is = is;
      }
      return is;
    }
    // the one house in a plot: half its length and depth, and where it stands; at the front in a village
    const rlHouse = (a, b, j, row, lu, lv) => (row < 0 ? [0.52, 0.52, lu / 2, lv / 2] : [0.48 + 0.26 * rlHash(a, b, j + 62), 0.42 + 0.08 * rlHash(a, b, j + 63), lu / 2, 0.78 + 0.25 * rlHash(a, b, j + 64)]);
    // what stands at a point: { kind, C: colour, up: height, e: how far inside its block, road: on
    // the paving of a road, which rdPaint lays }
    function rlTown(R, F, sites, x, y) {
      const c0 = Math.max(0, Math.min(R.H - 1, y / R.cell | 0)) * R.W + Math.max(0, Math.min(R.W - 1, x / R.cell | 0)), j = F.who[c0]; if (j < 0) return null;
      const S = sites[j], town = S.town || 0, reach = Math.max(town, S.stood || 0); if (!reach || F.eff[c0] > reach + 9 && !F.hem[c0]) return null;
      const dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy), core = rlCore(S), rub = (kind, e) => ({ kind: "gone", e: kind === "street" ? -1 : e });
      const street = (e, C) => ({ kind: "street", e, C: C || RL_STREET, up: 0 });
      const bank = rlAt(R, F.bank, x, y) < 6 ? rlEdge(R, x, y) : 9; // the water keeps its bed, between quays
      const old = d < Math.max(core, 1.8), rd = old ? 9 : rdClear(R, x, y, 1); // a road ends at the old town, whose avenues lead on
      if (rd < 0) return F.eff[c0] < town ? { kind: "street", e: -1, C: null, up: 0, road: true } : null;
      if (bank < 0.75) return town && bank >= 0 && rlAt(R, F.eff, x, y) < town ? street(-1, bank < 0.16 ? [158, 142, 116] : [226, 214, 188]) : null;
      let e, at = 0, X, Y, a, b, type, tint, fu, lu, fv, lv, row = -1, is = 2;
      if (old) { // the old town: avenues to eight gates, and ring streets
        if (d < 1.8) return town > 0 ? street(1) : rub("street", 0);
        const k = Math.floor((d - 1.8) / RL_RING), rm = 1.8 + (k + 0.5) * RL_RING, n = Math.max(1, Math.round(RL_TAU * rm / RL_AVES / 3.4)), th = ((Math.atan2(dy, dx) - F.lay[j]) / RL_TAU + 2) % 1 * RL_AVES, sct = Math.floor(th), w = Math.floor((th - sct) * n);
        const am = F.lay[j] + (sct + (w + 0.5) / n) * RL_TAU / RL_AVES, arc = RL_TAU * d / RL_AVES, f = (th - sct) * n - w; X = S.x + rm * Math.cos(am); Y = S.y + rm * Math.sin(am); a = k; b = sct * 16 + w;
        lu = arc / n; fu = f * lu; lv = RL_RING; fv = d - 1.8 - k * RL_RING;
        e = Math.min(Math.min(th - sct, sct + 1 - th) * arc - 0.42, Math.min(fu, lu - fu) - 0.18, Math.min(fv, lv - fv) - 0.2); type = "old"; tint = 0;
      } else {
        rlLot(R, F, S, j, x, y); const bd = _lot.bd; ({ type, tint, a, b, X, Y, fu, fv, lu, lv, e, row } = _lot);
        const ring = core && d < core + 1.6, P = rlPlot(R, F, S, j); at = P.at; if (ring) e = -1; // the road round the wall
        else { // a plot the road has spoilt is a garden, or at the town's edge left to the country
          const amid = P.round < town; if (at >= reach && !amid) return null; // out of the town, whatever it is
          is = rlBuilt(R, F, S, j, P); if (is && rd < 9 && rlAcross(R, x, y, X, Y)) is = 0;
          if (is === 3 && !amid) return null;
          if (!is) return !amid ? null : row < 0 && bd < 0 ? street(-1) : { kind: "garden", e: 1, C: RL_GARDEN, up: 0 };
          if (row < 0) e = Math.min(e, rd - 0.3);
        }
      }
      if (at >= reach) return null; // whole blocks, in or out
      if (at >= town) return rub(e < 0 ? "street" : "", e);
      const q = rlHash(a, b, j + 40), t = at / town, C = RL_ROOFS[tint][rlHash(a, b, j + 50) * 3 | 0], mid = Math.hypot(x - X, y - Y);
      if (type === "park") return e < 0 ? street(e) : { kind: "park", e, C: mid < 0.9 ? [126, 184, 190] : null, up: 0 };
      if (e < 0) return street(e, type === "poor" || type === "mill" ? [200, 186, 160] : null);
      if (S.spires && t < 0.62 && type !== "poor" && row < 0 && q < 0.3 * (1 - t)) { const top = 3.5 + 9 * rlHash(a, b, j + 71) * (1 - t); return { kind: "roof", e, C: e > 0.62 ? RL_DOME[1] : e > 0.36 ? [240, 232, 212] : [182, 176, 170], up: e > 0.62 ? top : e > 0.36 ? top * 0.72 : top * 0.4 }; } // stepped towers, gilded at the crown
      if ((type === "old" && a > 0 || type === "grand" && is === 2) && q > 0.86 && rlEdge(R, X, Y) > 2) return mid < 1 ? { kind: "roof", e, C: mid > 0.84 ? [150, 138, 120] : RL_DOME[rlHash(a, b, j + 72) * 4 | 0], up: 1 + 1.3 * Math.sqrt(1 - mid * mid * 0.98) } : { kind: "roof", e, C: [230, 218, 190], up: 0.6 };
      if (q > 0.8 && q < 0.84 && row < 0) return { kind: "park", e, C: null, up: 0 };
      if (type === "mill") return { kind: "roof", e, C: q < 0.4 ? [150, 104, 88] : [122, 126, 134], up: 0.8 + 0.8 * (fu / 0.8 % 1) }; // saw-toothed sheds
      if (type === "poor") { const m = rlHash(Math.floor(fu / 0.62) + 9 * a, Math.floor(fv / 0.62) + 9 * b, j + 60); return m < 0.16 ? { kind: "yard", e, C: [178, 164, 134], up: 0 } : { kind: "roof", e, C: [156 + 40 * m, 116 + 36 * m, 92 + 30 * m], up: 0.3 + 0.5 * m }; }
      if (type === "villa" || type === "village") { // one house to a plot, whole or not there; behind a village's front row most ground is garden
        if (is > 1 && (row < 1 || q < 0.45)) { const [hu, hv, u, v] = rlHouse(a, b, j, row, lu, lv), p = Math.abs(fu - u), r = Math.abs(fv - v); if (p < hu && r < hv) return { kind: "roof", e, C: row < 0 ? C : RL_ROOFS[tint][rlHash(a, b, j + 50) * 3 | 0], up: 0.75 - 0.5 * r }; }
        return { kind: "garden", e, C: row < 0 ? RL_GARDEN : [172 - 10 * q, 188 - 8 * q, 126 - 10 * q], up: 0 };
      }
      // terraces round a court, each house its own height and shade
      if (e > 0.66) return { kind: "yard", e, C: q < 0.2 ? [124, 178, 176] : [164, 166, 122], up: 0 };
      const lot = rlHash(Math.floor((Math.min(fv, lv - fv) - 0.2 < Math.min(fu, lu - fu) - 0.2 ? fu : fv + 40) / 0.7), a * 3 + b, j + 61), g = 14 * lot - 7;
      return { kind: "roof", e, C: [C[0] + g, C[1] + g, C[2] + g], up: (type === "grand" ? 1.5 : 1.15) * (1.15 - 0.45 * t) * (0.7 + 0.5 * lot) };
    }
    // The big things a town keeps at its edge: aetherworks, landing field, mine. They are settled
    // together, by the largest each town ever gets, so they stand in one place the whole run and clear of
    // every plot, road, river and one another; each as near its town, and as near its own side of
    // it, as there is room. [its own radius, which way from downwind,
    // how far from the houses: a lumen tower stands before the aetherworks]
    const RL_BIG = { plant: [11, 0, 5], aerie: [10, Math.PI, 2.5], mine: [11, 1.9, 2.5] };
    function* rlSettle(R) { // done when it is first asked after, unless raLay has had it done in turns
      if (rlSettled(R)) return;
      const F = R.fields, T = F.towns, W = R.W, N = W * R.H, C = R.cell, grown = T.map(S => ({ ...S, town: S.peak || 0, stood: 0 })), put = [], out = new Map(T.map(S => [S.x + "," + S.y, {}]));
      out.of = T.map(S => ({ peak: S.peak || 0, aerie: !!S.aerie })); const taken = new Uint8Array(N); rdNet(R); yield;
      for (let c = 0; c < N; c++) { if (c % 1e4 === 0) yield; const S = grown[F.who[c]], e = S && S.town ? F.eff[c] - S.town : 9; if (R.water[c] || e < 0 || (e < 6 || F.hem[c]) && rlTown(R, F, grown, (c % W + 0.5) * C, ((c / W | 0) + 0.5) * C)) taken[c] = 1; }
      yield; const clear = rlDistance(taken, W, R.H).d, blow = Math.atan2(R.wind[1], R.wind[0]); yield;
      for (const what in RL_BIG) for (const S of grown) { if (!S.peak || what === "aerie" && !S.aerie) continue; yield; const [r, turn, off] = RL_BIG[what]; let best = 1e9, at = null;
        for (let D = r + 2; D < 2 * S.peak + 120 && D < best; D += 2) for (let da = -3; da <= 3.1; da += 0.2) {
          if (D + 12 * Math.abs(da) >= best) continue; const a = blow + turn + da, x = S.x + D * Math.cos(a), y = S.y + D * Math.sin(a), c = (y / C | 0) * W + (x / C | 0); if (x < r + 3 || y < r + 3 || x > W * C - r - 3 || y > R.H * C - r - 3 || clear[c] * C < r + off || F.road[c] < r + 2.5 || F.bank[c] < r + 2.5 || put.some(p => Math.hypot(p.x - x, p.y - y) < p.r + r + 3)) continue;
          const cost = D + 12 * Math.abs(da) + 60 * Math.max(0, Math.hypot(F.gx[c], F.gy[c]) - 0.2); if (cost < best) { best = cost; at = { x, y, r }; }
        }
        if (at) { put.push(at); out.get(S.x + "," + S.y)[what] = at; } }
      F.spots = out;
    }
    // a setting can raise a peak or give a town a landing field, and then they are settled again
    const rlSettled = (R) => { const T = R.fields.towns, L = R.fields.spots; return L && L.of.length === T.length && L.of.every((q, i) => q.peak === (T[i].peak || 0) && q.aerie === !!T[i].aerie); };
    function rlPut(R, S, what) {
      if (!rlSettled(R)) rlRun(rlSettle(R)); const at = R.fields.spots.get(S.x + "," + S.y); return at && at[what] || null;
    }
    const rlPlant = (R, S) => rlPut(R, S, "plant"), rlAerie = (R, S) => rlPut(R, S, "aerie"), rlMine = (R, S) => rlPut(R, S, "mine");
    // What people have built on their rivers: { kind, x, y, ux, uy: the way it flows, w: half its
    // width, side }. A weir where a river comes to a town, with a mill beside it; a wharf in the
    // town itself, where the water will carry a barge; and barges on their way between them.
    function rlRiverworks(R, F, sites) {
      const key = sites.map(S => S.town || 0).join(); if (F.works && F.works.key === key) return F.works; // asked for every strip
      const out = [], cellOf = (x, y) => Math.max(0, Math.min(R.H - 1, y / R.cell | 0)) * R.W + Math.max(0, Math.min(R.W - 1, x / R.cell | 0));
      (R.streams || []).forEach((line, n) => {
        const best = new Map(), weirs = new Set(); let was = false, s = 0, due = 14 + 20 * rlHash(n, 1, 91);
        for (let i = 1; i < line.length - 1; i++) {
          const [x, y, w] = line[i], a = line[i - 1], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, c = cellOf(x, y), j = F.who[c], S = sites[j]; s += Math.hypot(x - a[0], y - a[1]);
          if (R.water[c]) break;
          const inside = !!(S && S.town >= 9 && F.eff[c] < S.town), at = { x, y, ux, uy, w };
          if (inside && !was && i > 6 && w > 0.17 && !weirs.has(j)) { // a little way above the first houses, with dry ground for the mill
            const k = i - Math.min(5, i - 1), [X, Y, W] = line[k], q = line[k + 1], m = Math.hypot(q[0] - X, q[1] - Y) || 1, vx = (q[0] - X) / m, vy = (q[1] - Y) / m;
            const side = [1, -1].find(z => { const mx = X + vx * 0.5 - vy * z * (W + 1.6), my = Y + vy * 0.5 + vx * z * (W + 1.6); return rlEdge(R, mx, my) > 1 && !R.water[cellOf(mx, my)] && rlAt(R, F.road, mx, my) > 1; });
            if (side) { weirs.add(j); out.push({ kind: "weir", x: X, y: Y, ux: vx, uy: vy, w: W, side }); }
          }
          if (inside && w > 0.36) { const d = Math.hypot(x - S.x, y - S.y); if (!best.has(j) || d < best.get(j).d) best.set(j, { ...at, d, kind: "wharf", side: (S.y - y) * ux - (S.x - x) * uy > 0 ? 1 : -1 }); }
          if (w > 0.4 && s > due) { due = s + 22 + 30 * rlHash(n, i, 92); if (sites.some(q => q.town && Math.hypot(q.x - x, q.y - y) < 130)) { const p = line[Math.max(0, i - 4)], q = line[Math.min(line.length - 1, i + 4)]; out.push({ ...at, kind: "barge", side: (x - p[0]) * (q[1] - y) - (y - p[1]) * (q[0] - x) > 0 ? -1 : 1 }); } }
          was = inside;
        }
        out.push(...best.values());
      });
      const weirs = out.filter(q => q.kind === "weir"), got = out.filter(q => q.kind !== "barge" || weirs.every(p => Math.hypot(p.x - q.x, p.y - q.y) > 5)); got.key = key; return F.works = got; // no barge on a weir
    }
    // The domes that stand alone in a town, as [x, y, radius, colour, height]: the great house on the square, or
    // where it is driest there, the four small ones about it, and a pair at each gate of the wall.
    function rlDomes(R, F, S, j) {
      const core = rlCore(S), key = S.peak, was = (F.domes = F.domes || [])[j]; if (was && was.key === key) return was;
      const polar = (r, a) => [S.x + r * Math.cos(F.lay[j] + a), S.y + r * Math.sin(F.lay[j] + a)], out = F.domes[j] = []; out.key = key;
      if (S.peak >= 9) {
        const g = core ? 2.1 : 1.1, turn = [0, 1, -1, 2, -2, 3, -3, 4].map(q => polar(2 + g, 0.39 + q * 0.785)), [X, Y] = turn.find(([x, y]) => rlEdge(R, x, y) > 1.4 * g + 0.9) || turn.reduce((p, q) => rlEdge(R, ...q) > rlEdge(R, ...p) ? q : p);
        out.push([X, Y, g, RL_DOME[1], 0.8]);
        for (let t = 0; t < 4; t++) { const a = F.lay[j] + 0.39 + 0.785 + t * 1.571, p = [X + 1.4 * g * Math.cos(a), Y + 1.4 * g * Math.sin(a)]; if (rlEdge(R, ...p) > 0.9) out.push([...p, 0.4, RL_DOME[0], 2.8]); }
      }
      if (core) for (let t = 0; t < RL_AVES; t++) for (const o of [-1, 1]) { const p = polar(core, t * RL_TAU / RL_AVES + o * 1.1 / core); if (rlEdge(R, ...p) > 1.1) out.push([...p, 0.62, RL_DOME[3], 1.4]); }
      return out;
    }
    // The piers of a port, and the ships beside them: `u` out along a pier from the shore point, `v` across.
    // Each starts on the land and has deep water all the way to its end, by the true line of the shore.
    function rlQuays(R, F, S, j) {
      const n = Math.min(4, 1 + Math.floor(S.town / 9)), was = (F.quays = F.quays || [])[j]; if (was && was.n === n) return was;
      const { x: hx, y: hy, dx, dy } = F.shore[j], out = F.quays[j] = [], line = R.sea.concat(R.lakes).flatMap(rg => rg.map((a, i) => [a, rg[(i + 1) % rg.length]])).filter(([a]) => Math.hypot(a[0] - hx, a[1] - hy) < 45); out.n = n;
      const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0, open = [hx + 10 * dx, hy + 10 * dy]; // out on the water
      const wet = (u, v, m) => { // is it water, and none of the shore within `m`
        const p = [hx + u * dx - v * dy, hy + u * dy + v * dx]; let odd = false;
        for (const [a, b] of line) {
          if (side(p, open, a) !== side(p, open, b) && side(a, b, p) !== side(a, b, open)) odd = !odd;
          if (m) { const X = b[0] - a[0], Y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * X + (p[1] - a[1]) * Y) / (X * X + Y * Y || 1))); if (Math.hypot(p[0] - a[0] - t * X, p[1] - a[1] - t * Y) < m) return false; }
        }
        return !odd;
      };
      for (let q = -n; q <= n; q++) {
        const v = q * 4.6, long = 9 + 4 * rlHash(q + 9, j, 97), both = (u) => wet(u, v - 0.5) + wet(u, v + 0.5); if (!wet(long, v, 1.2)) continue;
        let a = long; while (a > -9 && both(a) === 2) a -= 0.25; if (long - a < 4) continue; // how far the water reaches in
        let from = a; while (from > a - 3 && both(from)) from -= 0.25;
        const at = 0.62 * long, z = rlHash(q + 9, j, 98) < 0.5 ? 1 : -1, fits = (z) => Array.from({ length: 14 }, (_, k) => k * RL_TAU / 14).every(t => wet(at + 3 * Math.cos(t), v + z * (1.35 + 0.66 * Math.sin(t)), 0.4));
        out.push({ v, from: from - 0.4, long, at, side: z, ship: rlHash(q + 9, j, 99) < 0.75 ? [z, -z].find(fits) || 0 : 0, salt: j * 16 + q + 9 });
      }
      return out;
    }
    const rlYards = (R, sites) => sites.flatMap(S => [S.works && [rlPlant(R, S), 13], S.aerie && [rlAerie(R, S), 9], S.mine && [rlMine(R, S), 11]].filter(q => q && q[0]));

    // One picture of everything built in a window of `PW` x `PH` pixels from (x0, y0): rgb
    // and how much of the ground it covers, its height, the shadow it casts, smoke, and
    // what stands in the water. `M` more pixels are kept above and to the left, because
    // the sun is there and shadows come from outside the window.
    const n0 = (q) => Math.round(q.x * 8) + 4096 * Math.round(q.y * 8); // a number of its own for a thing at a place
    function* growBuilt(R, F, sites, x0, y0, PW0, PH0, px) {
      const M = Math.ceil(9 / px), PW = PW0 + M, PH = PH0 + M, N = PW * PH, { noise, wind } = R; x0 -= M * px; y0 -= M * px; if (!F.grown) yield* cnGrow(R, F, sites);
      const rgb = new Uint8ClampedArray(N * 3), cover = new Float32Array(N), smoke = new Float32Array(N), up = new Float32Array(N), wet = new Uint8Array(N);
      const box = (X, Y, r, f) => { for (let y = Math.max(0, Math.ceil((Y - r - y0) / px)); y <= Math.min(PH - 1, (Y + r - y0) / px); y++) for (let x = Math.max(0, Math.ceil((X - r - x0) / px)); x <= Math.min(PW - 1, (X + r - x0) / px); x++) f(y * PW + x, x0 + x * px, y0 + y * px); };
      const put = (k, C, a, h) => { rgb[k * 3] = C[0]; rgb[k * 3 + 1] = C[1]; rgb[k * 3 + 2] = C[2]; cover[k] = Math.max(cover[k], a); up[k] = h || 0; };
      const disc = (X, Y, r, f) => box(X, Y, r, (k, x, y) => { const d = Math.hypot(x - X, y - Y) / r; if (d < 1) f(k, d, x, y); });
      const dome = (X, Y, r, C, h) => disc(X, Y, r, (k, d) => put(k, d > 0.84 ? C.map(v => v * 0.62) : C, 1, (h || 0) + 1.25 * r * Math.sqrt(1 - d * d * 0.98)));
      const touches = (S, far) => S.x + far > x0 && S.x - far < x0 + PW * px && S.y + far > y0 && S.y - far < y0 + PH * px;
      const ends = sites.map(S => (S.town || S.stood ? Math.max(S.town || 0, S.stood || 0) + 9 : -1)); // most ground is past the end of its town, as rlTown would answer
      if (sites.some(S => (S.town || S.stood) && touches(S, 125))) for (let y = 0; y < PH; y++) {
        if (y % 24 === 0) yield;
        const wy = y0 + y * px, row = Math.max(0, Math.min(R.H - 1, wy / R.cell | 0)) * R.W;
        for (let x = 0; x < PW; x++) {
          const wx = x0 + x * px, c0 = row + Math.max(0, Math.min(R.W - 1, wx / R.cell | 0)), j = F.who[c0]; if (j < 0 || F.eff[c0] > ends[j] && (!F.hem[c0] || ends[j] < 0)) continue;
          const b = rlTown(R, F, sites, wx, wy), k = y * PW + x; if (!b) continue;
          if (b.kind === "gone") { if (b.e > 0 && b.e < 0.5 && noise(wx * 0.4, wy * 0.4) > -0.1) put(k, [216, 204, 178], 0.9, 0.55); else put(k, [180, 172, 148], b.e > 0 ? 0.3 : 0.45); } // roofs fallen in, walls standing in stretches
          else if (b.C) put(k, b.C, b.kind === "garden" ? 0.7 : 0.96, b.up);
        }
      }
      yield;
      // on the rivers, each drawn in its own frame: `u` with the stream, `v` to the side it stands on
      for (const q of rlRiverworks(R, F, sites)) {
        const near = (r, f) => box(q.x, q.y, r, (k, x, y) => { const dx = x - q.x, dy = y - q.y; f(k, dx * q.ux + dy * q.uy, (dy * q.ux - dx * q.uy) * q.side, x, y); });
        const boat = (U, V, L) => near(Math.abs(U) + L + 0.5, (k, u, v) => { const a = (u - U) / L, b = (v - V) / 0.27, hull = b * b + a * a * a * a * a * a; if (hull < 1) put(k, hull > 0.55 ? [88, 66, 56] : a < -0.62 ? [226, 214, 186] : Math.abs(a * 4 % 1) < 0.16 ? [120, 92, 70] : [190, 150, 104], 1, a < -0.62 ? 0.75 : 0.45); });
        if (q.kind === "barge") { near(4.2, (k, u, v) => { const a = -u - 1.1; if (a > 0 && a < 2.6 && Math.abs(Math.abs(v) - 0.2 - 0.12 * a) < 0.07 && Math.abs(v) < q.w) put(k, [226, 238, 240], 0.55 * (1 - a / 2.6)); }); boat(0, 0.3 * q.w, 1.15); }
        else if (q.kind === "weir") {
          const lip = q.w + 0.3, race = (u) => q.w + 0.95 * (1 - (u / 3.1) ** 2);
          near(q.w + 4, (k, u, v, x, y) => {
            if (Math.abs(v) < lip && Math.abs(u) < 0.17) return put(k, [214, 204, 184], 1, 0.35);
            if (Math.abs(v) < q.w - 0.03 && u > 0.17 && u < 2.4) { const f = (1 - u / 2.4) * (0.75 + 0.6 * noise(x * 2.6, y * 2.6)); if (f > 0.1) put(k, [240, 247, 248], Math.min(0.9, f)); return; }
            if (Math.abs(u) < 3.1 && v > q.w && Math.abs(v - race(u)) < 0.2) return put(k, Math.abs(v - race(u)) > 0.14 ? [150, 138, 116] : [120, 176, 196], 1); // the mill race
            const a = (u - 0.4) / 1.25, b = (v - q.w - 2) / 0.72; if (Math.abs(a) < 1 && Math.abs(b) < 1) return put(k, Math.abs(b) < 0.12 ? [156, 92, 70] : b < 0 ? [198, 128, 96] : [180, 112, 84], 1, 1.7 * (1 - 0.45 * Math.abs(b)));
            if (Math.abs(u - 0.4) < 0.55 && Math.abs(v - q.w - 1.05) < 0.17) return put(k, Math.abs((u * 5) % 1) < 0.3 ? [70, 54, 46] : [128, 98, 72], 1, 0.8); // its wheel
            if (Math.hypot(a, b * 0.72) < 1.35 && v > q.w + 1.2) put(k, [206, 192, 158], 0.6); // the yard
          });
        } else {
          near(6, (k, u, v) => { if (Math.abs(u) > 5 || v < q.w - 0.06 || v > q.w + 0.72) return; const crate = Math.floor(u / 0.42), c = rlHash(crate, n0(q), 94); put(k, v > q.w + 0.3 && v < q.w + 0.6 && c < 0.45 && Math.abs(u / 0.42 - crate - 0.5) < 0.38 ? [[176, 120, 84], [204, 176, 120], [118, 134, 142]][c * 6.6 | 0] : Math.abs(u * 1.6 % 1) < 0.1 ? [140, 118, 90] : [186, 164, 130], 1, v > q.w + 0.3 && c < 0.45 ? 0.6 : 0.2); });
          for (const [U, L] of [[-2.7, 1.15], [0.4, 1], [3.1, 1.15]]) if (rlHash(U * 10 | 0, n0(q), 95) < 0.8) boat(U, q.w - 0.33, L);
          for (const U of [-1.3, 1.9]) near(4, (k, u, v) => { if (Math.abs(u - U) < 0.2 && v > q.w + 0.05 && v < q.w + 0.45) put(k, [92, 104, 108], 1, 1.8); else if (Math.abs(u - U - 0.25 * (q.w - v)) < 0.055 && v > q.w - 0.75 && v <= q.w + 0.05) put(k, [92, 104, 108], 1, 1.4); }); // cranes
        }
      }
      for (const [X, Y, r, a] of rlBridges(R, sites)) { const c = Math.cos(a), s = Math.sin(a); box(X, Y, r + 0.5, (k, x, y) => { const u = Math.abs((x - X) * c + (y - Y) * s), v = Math.abs((y - Y) * c - (x - X) * s); if (u > r || v > 0.5) return; put(k, v > 0.36 ? [156, 140, 116] : [222, 210, 184], 1, v > 0.36 ? 0.95 : 0.6); }); } // as rdPaint's: a deck between parapets
      yield;
      const B = { rgb, cover, up, wet, px, x0, y0, PW, PH, box, put, disc, dome, touches }; // for whoever else builds here
      // the yards of the aetherworks, sooty downwind: laid before the roads and railways that run through them
      for (const S of sites) { const P = S.works && touches(S, 125) && rlPlant(R, S); if (P) disc(P.x + wind[0] * 2, P.y + wind[1] * 2, 16, (k, d, x, y) => { const q = 1 - rlSmooth(0.62, 1, d + 0.22 * noise(x * 0.1, y * 0.1)); if (q > 0.45 || !cover[k]) put(k, [146, 134, 132], 0.85 * q); }); }
      yield* rdPaint(B, R, F, sites); yield* raPaint(B, R, F, sites); yield* luPaint(B, R, F, sites);
      // a ship of the air: hull, keel line and tail, pointing along (cx, cy)
      const flown = []; // drawn last, with a shadow well clear of it
      const ship = (X, Y, cx, cy, q, high) => flown.push([X, Y, cx, cy, q, high]);
      for (let j = 0; j < sites.length; j++) {
        const S = sites[j]; if (!touches(S, 0.72 * (S.peak || 0) + 125)) continue; yield;
        const lay = F.lay[j], core = rlCore(S), polar = (r, a) => [S.x + r * Math.cos(lay + a), S.y + r * Math.sin(lay + a)];
        if (S.town) { // the great house on the square, and the wall with its gates
          const [great, ...rest] = rlDomes(R, F, S, j); if (great) disc(great[0], great[1], great[2] * 1.5, (k) => put(k, [240, 230, 206], 1, 0.5));
          if (core) { box(S.x, S.y, core + 1, (k, x, y) => { const r = Math.hypot(x - S.x, y - S.y), a = ((Math.atan2(y - S.y, x - S.x) - lay) / RL_TAU + 2) % 1 * RL_AVES, gate = Math.abs(a - Math.round(a)) * RL_TAU * r / RL_AVES; if (Math.abs(r - core) < 0.42 && gate > 0.6 && rlEdge(R, x, y) > 0.5) put(k, [204, 184, 148], 1, 1.7); }); }
          if (great) dome(...great); rest.forEach(q => dome(...q));
        }
        if (S.port && S.town >= 6 && F.shore[j]) { // quays, sheds behind them, and ships alongside
          const { x: hx, y: hy, dx, dy } = F.shore[j], sun = dy > dx ? 1 : -1, fine = 1 - rlSmooth(0.12, 0.25, px); // the side of a pier that the sun is on
          for (const Q of rlQuays(R, F, S, j)) box(hx + Q.at * dx - Q.v * dy, hy + Q.at * dy + Q.v * dx, 1.5 + Math.max(Q.long - Q.at, Q.at - Q.from), (k, x, y) => {
            const u = (x - hx) * dx + (y - hy) * dy, v = (y - hy) * dx - (x - hx) * dy - Q.v, w = Math.abs(v), lay = (C, h) => { put(k, C, 1, h); wet[k] = 1; };
            const z = Q.ship || Q.side, over = v * z; // over > 0: on the ship's side, where the crane swings
            if (Q.ship && Math.abs(u - Q.at) < 0.13 && over > 0.1 && over < 1.3) return lay([92, 104, 108], 1.7);
            if (u > Q.from && u < Q.long && (w < 0.5 || over < 0 && over > -1.1 && u > Q.long - 1.7)) { // planks, with a wider head to turn on
              const head = u > Q.long - 1.7 ? 1.1 : 0.5, p = z < 0 ? v + 0.5 : v + head, q = z < 0 ? head - v : 0.5 - v, rim = sun > 0 ? q : p, dim = sun > 0 ? p : q, i = Math.floor(u / 0.42), h = rlHash(i, Q.salt, 94), post = Math.abs((u + 50) % 1.9 - 0.95) < 0.12;
              if (Q.ship && Math.abs(u - Q.at) < 0.28 && w < 0.3) return lay([70, 82, 88], 1.8);
              if (rim < 0.13) return lay(post && fine > 0.5 ? [88, 72, 62] : [226, 210, 178], 0.4);
              if (dim < 0.15 || Q.long - u < 0.13) return lay(post && fine > 0.5 ? [70, 58, 54] : [130, 108, 86], 0.4);
              if (over < 0.16 && over > -0.3 && h < 0.3 && u > 1 && Math.abs(u / 0.42 - i - 0.5) < 0.4) return lay([[176, 120, 84], [204, 176, 120], [118, 134, 142]][h * 9.9 | 0], 0.8); // goods
              const t = Math.abs(u * 1.6 % 1) < 0.14 ? 1 : 0; return lay([190 - 34 * t * fine, 168 - 34 * t * fine, 134 - 32 * t * fine], 0.4);
            }
            const m = (over - 1.35) / 0.62, l = (u - Q.at) / 2.9, hull = Q.ship ? m * m + l * l * l * l : 9; if (hull >= 1) return;
            if (hull > 0.62) return lay(v - 1.35 * z < 0 === sun < 0 ? [122, 92, 74] : [78, 58, 52], 0.6); // the rail, then a deck with its hatches, and sails furled on two yards
            if (Math.abs(Math.abs(l - 0.05) - 0.42) < 0.05) return lay([240, 230, 206], 1.5);
            lay(Math.abs(m) < 0.3 && Math.abs(Math.abs(l) - 0.14) < 0.07 || l > 0.72 ? [120, 92, 70] : l < -0.62 ? [176, 136, 96] : [206, 178, 134], 0.6);
          });
        }
        const A = S.aerie && S.town && rlAerie(R, S);
        if (A) { for (const [dx, dy, r] of [[0, 0, 5], [6.8, 2.6, 2.4], [2.4, 6.8, 2.4], [-6.4, 3, 2]]) if (rlEdge(R, A.x + dx, A.y + dy) > r) disc(A.x + dx, A.y + dy, r, (k, d) => { // lamps under glass, in a ring and in the middle: bright along the line and fading into the stone
            const q = Math.min(d, Math.abs(d - 0.79)), a = d > 0.9 ? 0 : 0.8 * (1 - rlSmooth(0.03, 0.06 + 0.7 * px / r, q)) + 0.4 * Math.exp(-q * q / 0.012); put(k, d > 0.9 ? [150, 132, 104] : [226, 218, 198].map((v, c) => v + (RL_LUMEN[c] - v) * Math.min(1, a)), 1, d > 0.9 ? 0.7 : 0.3); }); ship(A.x, A.y, wind[0], wind[1], 1, 2); }
        const Q = S.mine && S.town && rlMine(R, S);
        if (Q) disc(Q.x, Q.y, 11, (k, d, x, y) => { // a crystal pit: benches going down, and the seam alight at the bottom
          const r = 11 * d + 1.6 * noise(x * 0.18, y * 0.18), g = noise(x * 0.9, y * 0.9); if (r > 9.4) { if (r < 10.4) put(k, [178, 160, 130], 0.7, 0.4); return; }
          const step = Math.floor((9.4 - r) / 1.7), lip = (9.4 - r) / 1.7 % 1;
          put(k, [196 - 15 * step + 10 * g, 172 - 14 * step + 10 * g, 140 - 8 * step + 10 * g], 1, -1.1 * step - (lip < 0.25 ? lip * 4 : 1));
        });
        // the seam: a vein across the pit, with sprays of crystal leaning out of it.
        // Each blade has a lit face and a shaded one either side of its ridge.
        if (Q) for (let q = -5; q <= 5; q++) for (let p = -5; p <= 5; p++) {
          const h = (n) => rlHash(p + 16, q + 16, j * 32 + n), X = Q.x + (p + 0.2 + 0.6 * h(82)) * 1.7, Y = Q.y + (q + 0.2 + 0.6 * h(83)) * 1.7, r = Math.hypot(X - Q.x, Y - Q.y) + 1.6 * noise(X * 0.18, Y * 0.18), step = Math.floor((9.4 - r) / 1.7);
          if (r > 8.4 || h(84) > (Math.abs(noise(X * 0.13 + 30, Y * 0.13 + j)) < 0.17 ? 0.85 : 0.07)) continue;
          disc(X, Y, 1.7, (k, d) => { const a = 0.45 * (1 - d); for (let c = 0; c < 3; c++) rgb[k * 3 + c] += (RL_LUMEN[c] - rgb[k * 3 + c]) * a; }); // its light on the rock
          for (let m = 3 + (h(85) * 3 | 0), n = m - 1; n >= 0; n--) { // the largest last, in front
            const a = h(86) * RL_TAU + (n % 2 ? 1 : -1) * (n + h(90 + n)) * 0.3, L = (1.5 + 1.1 * h(87)) * (1 - 0.17 * n), w = 0.14 + 0.12 * L, ca = Math.cos(a), sa = Math.sin(a), sun = ca - sa > 0 ? 1 : -1;
            box(X, Y, L, (k, x, y) => {
              const u = ((x - X) * ca + (y - Y) * sa) / L, v = (y - Y) * ca - (x - X) * sa, half = w * Math.min(1, 0.55 + 1.5 * u, 2.4 * (1 - u)); if (u < 0 || Math.abs(v) >= half) return;
              put(k, Math.abs(v) < 0.16 * half ? [226, 255, 250] : v * sun > 0 ? [150, 240, 228] : [62, 168, 170], 1, -1.1 * step + 0.4 + 1.3 * u * (1 - Math.abs(v) / half));
            });
          }
        }
        const P = S.works && rlPlant(R, S); if (!P) continue;
        // the aetherworks: a lit core, six halls round it, and lumen in tanks between them
        const hall = (t) => lay + t * RL_TAU / 6;
        for (let t = 0; t < 4; t++) { const a = Math.atan2(wind[1], wind[0]) + (t - 1.5) * 0.42; if (raClear(R, P.x + 12.6 * Math.cos(a), P.y + 12.6 * Math.sin(a)) < 1.8) continue; disc(P.x + 12.6 * Math.cos(a), P.y + 12.6 * Math.sin(a), 2.1 + 0.7 * rlHash(t, j, 80), (k, d, x, y) => { const g = noise(x * 0.7, y * 0.7); if (d + 0.5 * g < 0.85) put(k, [124 + 14 * g, 112 + 12 * g, 122 + 16 * g], 0.95, 1.6 * (1 - d) + 0.5 * g); }); } // the spoil
        box(P.x, P.y, 11, (k, x, y) => {
          const dx = x - P.x, dy = y - P.y, r = Math.hypot(dx, dy), th = ((Math.atan2(dy, dx) - lay) / RL_TAU + 2) % 1 * 6, off = Math.abs(th - Math.round(th)) * RL_TAU / 6, v = r * Math.sin(off), u = r * Math.cos(off);
          if (Math.abs(r - 9.9) < 0.4) return put(k, [92, 78, 72], 1, 1);
          if (r < 3.4) { const q = r < 2.4 ? (1 - r / 2.4) ** 1.3 : 0; return put(k, r > 2.7 ? [150, 116, 72] : r > 2.4 || off * r < 0.16 ? [84, 74, 74] : RL_LUMEN.map((v, c) => v + (RL_GLEAM[c] - v) * q), 1, 1.4 + 2.6 * Math.sqrt(1 - (r / 3.42) ** 2)); }
          if (u < 8.9 && v < 1.15) return put(k, v < 0.18 ? [206, 168, 88] : [116, 104, 106], 1, 1.8 * (1 - v / 1.6) + 0.5);
        });
        const light = (X, Y, r, a) => disc(X, Y, r, (k, d) => { if (up[k] >= 0.4) return; const q = (1 - d) ** 1.5; for (let c = 0; c < 3; c++) rgb[k * 3 + c] += (RL_LUMEN[c] - rgb[k * 3 + c]) * a * q; }); // on the yard
        light(P.x, P.y, 7, 0.9);
        for (let t = 0; t < 6; t++) { const a = hall(t + 0.5), X = P.x + 7 * Math.cos(a), Y = P.y + 7 * Math.sin(a); light(X, Y, 2.7, 0.9); disc(X, Y, 1.5, (k, d, x, y) => { const q = Math.max(0, 1 - Math.hypot(x - X + 0.4, y - Y + 0.4) / 1.3), g = q && q ** 1.2, dim = 1 - 0.3 * rlSmooth(0.45, 0.8, d) * (1 - q); put(k, d > 0.78 ? [92, 84, 82] : RL_LUMEN.map((v, c) => (v + (RL_GLEAM[c] - v) * g) * dim), 1, 1.8 * Math.sqrt(1 - d * d * 0.98)); }); }
        // three stacks and their smoke, wandering a little as it thins
        for (let i = 0; i < 3; i++) {
          const a = hall(2 * i), X = P.x + 9.9 * Math.cos(a), Y = P.y + 9.9 * Math.sin(a), L = 78;
          disc(X, Y, 0.95, (k, d) => put(k, d < 0.5 ? [60, 48, 54] : [168, 120, 84], 1, 5));
          box(X + wind[0] * L / 2, Y + wind[1] * L / 2, L / 2 + 12, (k, x, y) => {
            const s = (x - X) * wind[0] + (y - Y) * wind[1]; if (s < 0 || s > L) return;
            const t0 = (y - Y) * wind[0] - (x - X) * wind[1], w = 0.6 + 0.1 * s; if (Math.abs(t0) > 2.2 * w + 0.07 * s) return; // clear air
            const t = t0 + 0.07 * s * noise(s * 0.05 + 9 * i, j + 0.5);
            const puff = 0.62 + 0.55 * noise(x * 0.16 + 7 * i, y * 0.16) + 0.3 * noise(x * 0.4, y * 0.4 + 3 * i);
            const q = Math.exp(-(t * t) / (w * w)) * (1 - s / L) ** 1.3 * Math.max(0, Math.min(1, puff)); smoke[k] = 1 - (1 - smoke[k]) * (1 - 0.62 * q);
          });
        }
      }
      yield;
      // the sun stands in the north-west: a height throws its shade one step to the
      // south-east at a time, sinking as it goes
      const dark = new Float32Array(N), ray = new Float32Array(N), fall = 1.414 * px;
      // a town is drawn on past the coast and clipped there: what is out on the water casts nothing, bar quays and ships
      const casts = (k) => !up[k] || wet[k] || rlAt(R, R.water, x0 + (k % PW) * px, y0 + (k / PW | 0) * px) < 0.5 ? up[k] : 0;
      for (let y = 1; y < PH; y++) for (let x = 1; x < PW; x++) { const k = y * PW + x, b = k - PW - 1; ray[k] = Math.max(ray[b], casts(b)) - fall; if (ray[k] > up[k] + 0.12) dark[k] = 0.42; }
      // the sky lanes have traffic, the aeries a ship at rest
      const pads = R.far ? [] : sites.filter(S => S.aerie && S.town); // from afar the lanes are drawn, with ships of their own
      for (let i = 0; i < pads.length; i++) for (let j = i + 1; j < pads.length; j++) {
        const p = pads[i], q = pads[j], L = Math.hypot(q.x - p.x, q.y - p.y), n = Math.floor(L / 130), mx = (p.x + q.x) / 2 + (q.y - p.y) * 0.12, my = (p.y + q.y) / 2 - (q.x - p.x) * 0.12;
        for (let k = 1; k <= n; k++) { const t = (k - 0.2 + 0.4 * rlHash(k, i * 31 + j, 85)) / (n + 1), back = rlHash(k, i * 31 + j, 86) < 0.5 ? -1 : 1, X = (1 - t) ** 2 * p.x + 2 * t * (1 - t) * mx + t * t * q.x, Y = (1 - t) ** 2 * p.y + 2 * t * (1 - t) * my + t * t * q.y, vx = 2 * (1 - t) * (mx - p.x) + 2 * t * (q.x - mx), vy = 2 * (1 - t) * (my - p.y) + 2 * t * (q.y - my), l = Math.hypot(vx, vy) || 1; ship(X, Y, back * vx / l, back * vy / l, 0.8, 5); }
      }
      for (const [X, Y, cx, cy, q, high] of flown) {
        const hull = (X, Y, f) => box(X, Y, 4.4 * q, (k, x, y) => { const u = ((x - X) * cx + (y - Y) * cy) / q, v = ((y - Y) * cx - (x - X) * cy) / q, w = 0.95 * Math.sqrt(Math.max(0, 1 - (u / 3.9) ** 2)), fin = u < -2 && u > -3.7 && Math.abs(v) < -0.5 - u * 0.62; if (Math.abs(v) < w || fin) f(k, v, w, Math.abs(v) < w); });
        hull(X + high, Y + high, (k) => { dark[k] = 0.42; }); hull(X, Y, (k, v, w, body) => { wet[k] = 1; dark[k] = 0; put(k, !body ? [196, 156, 92] : Math.abs(v) < 0.2 ? [240, 226, 190] : [150, 78, 66], 1, body ? Math.sqrt(1 - (v / w) ** 2 * 0.95) : 0.3); });
      }
      return { rgb, cover, smoke, dark, up, wet, M, PW, row: 0 };
    }

    // Timber: the woods within reach of a town are worked in blocks, surveyed as its fields are.
    // Some stand felled, some are planted up again, most are still old wood. Answers for a
    // point { cut, old: planted long ago, edge, u, v } or null; `u` runs along the rows.
    function rlTimber(R, F, sites) {
      const WX0 = R.W * R.cell, D = 21, seen = new Map(), at = (x, y) => Math.max(0, Math.min(F.ch - 1, y * F.cw / WX0 | 0)) * F.cw + Math.max(0, Math.min(F.cw - 1, x * F.cw / WX0 | 0));
      const turn = F.lay.map(a => [Math.cos(a + 0.35), Math.sin(a + 0.35)]); let row0, j0, key0 = -1, b0 = 0, L = 0, off = 0; // the last block asked after
      return (x, y) => {
        const near = F.wooded[at(x, y)]; for (let k = 0; k < near.length; k++) {
          const j = near[k], S = sites[j]; if (!S.till) continue;
          const ca = turn[j][0], sa = turn[j][1], bx = x - S.x, by = y - S.y, u = bx * ca + by * sa, v = by * ca - bx * sa;
          const row = Math.floor(v / D); if (row !== row0 || j !== j0) { row0 = row; j0 = j; key0 = -1; L = 22 + 20 * rlHash(row, j, 31); off = rlHash(row, j, 32); }
          const col = Math.floor(u / L + off), key = ((row + 32) * 64 + col + 32) * 4096 + j; let b = key === key0 ? b0 : seen.get(key);
          if (b === undefined) { // asked of the whole block, so it is there or it is not
            const h = rlHash(row, col, j + 33), on = (p, q) => { const lu = (col + p - off) * L, lv = (row + q) * D, X = S.x + lu * ca - lv * sa, Y = S.y + lu * sa + lv * ca, i = at(X, Y), c = Math.max(0, Math.min(R.H - 1, Y / R.cell | 0)) * R.W + Math.max(0, Math.min(R.W - 1, X / R.cell | 0));
              return F.lord[i] === j && F.bio[3][i] > 0.5 && !R.water[c] && R.h[c] < 0.36 && Math.hypot(F.gx[c], F.gy[c]) < 0.7; };
            const reach = 45 + 80 * S.till * (0.7 + 0.5 * rlHash(row, col, j + 34)), far = Math.hypot((col + 0.5 - off) * L, (row + 0.5) * D);
            b = h < 0.3 + 0.3 * S.till && far < reach && on(0.5, 0.5) && on(0.1, 0.1) && on(0.9, 0.1) && on(0.1, 0.9) && on(0.9, 0.9) ? 1 + Math.floor(3 * rlHash(row, col, j + 35)) : 0;
            seen.set(key, b);
          }
          key0 = key; b0 = b; if (!b) continue; const road = rdClear(R, x, y); if (road < 0) return null; // a road through it has its verge, and the ride runs along that
          const fu = u / L + off - col, fv = v / D - row;
          return { cut: b === 1, old: b === 3, edge: Math.min(road, Math.min(fv, 1 - fv) * D, Math.min(fu, 1 - fu) * L), u, v, lip: fv * D, turn: F.lay[j] + 0.35 };
        }
        return null;
      };
    }

    // how far a point is outside the ground that roads, railways and lumen lines keep clear
    const rlClear = (R, x, y, town) => Math.min(rdClear(R, x, y), raClear(R, x, y), town ? 9 : luClear(R, x, y)); // lumen lines end at a town, so its parks keep their trees

    // Trees, close enough to count: each crown is a small height added to the ground, so
    // the same sun lights it. Placed by world position, so strips and pans agree. Broad
    // crowns are heaps of leaf, conifers are ragged spires; a few of each, worked out once.
    const RL_LEAF = [[112, 146, 90], [96, 134, 86], [134, 158, 90], [74, 114, 92], [90, 126, 96], [146, 158, 104]], RL_CROWN = 48, RL_WOODS = [101, 131, 88], RL_SOWN = [188, 192, 130]; // oak, elm, lime; fir, pine; scrub; all of them and all crops seen from afar
    let _crowns = null;
    function rlCrowns() {
      if (_crowns) return _crowns; const n = RL_CROWN;
      return _crowns = Array.from({ length: 10 }, (_, k) => Float32Array.from({ length: n * n }, (_, i) => {
        const x = 2 * (i % n + 0.5) / n - 1, y = 2 * ((i / n | 0) + 0.5) / n - 1, r = Math.hypot(x, y);
        if (k > 5) { const t = Math.atan2(y, x) + k, w = 0.9 + 0.1 * Math.cos((k + 3) * t + 1.5 * Math.sin(2 * t)); return Math.max(0, (1 - r / w) * (0.9 + 0.1 * Math.cos(r * 17 + 2 * Math.sin(5 * t)))); }
        let z = Math.max(0, 0.72 - r * r * 1.5); // boughs round a middle, each a smaller heap
        for (let b = 0; b < 7; b++) { const a = (b + 0.7 * rlHash(b, k, 51)) * RL_TAU / 7, d = 0.42 + 0.16 * rlHash(b, k, 52), q = 0.3 + 0.13 * rlHash(b, k, 53), m = 1 - ((x - d * Math.cos(a)) ** 2 + (y - d * Math.sin(a)) ** 2) / (q * q); if (m > 0) z = Math.max(z, 0.3 + (0.35 + 0.2 * rlHash(b, k, 54)) * m); }
        return z;
      }));
    }
    function rlTrees(R, F, sites, h, PW, PH, x0, y0, px, amt, timber) {
      const { W, H, noise } = R, WX0 = W * R.cell, WY0 = H * R.cell, crown = new Float32Array(PW * PH), leaf = new Uint8Array(PW * PH), shade = new Uint8Array(PW * PH), shapes = rlCrowns();
      const g = Math.max(0.9, Math.min(3.2, 3.2 * 2 ** (Math.round(2 * Math.log2(5.6 * px / 3.2)) / 2))); // one crown to a step, about the same size on screen at any zoom
      const yards = rlYards(R, sites).concat(rlRiverworks(R, F, sites).filter(q => q.kind === "weir").map(q => [q, q.w + 3.4]), rdInns(R, F, sites).map(q => [q, 2.6])).concat(sites.flatMap((S, j) => S.town && S.x > x0 - 40 && S.y > y0 - 40 && S.x < x0 + PW * px + 40 && S.y < y0 + PH * px + 40 ? rlDomes(R, F, S, j).map(q => [{ x: q[0], y: q[1] }, q[2] * 1.4, 1]) : [])).filter(([P, r]) => P.x + r > x0 - 14 && P.y + r > y0 - 14 && P.x - r < x0 + PW * px + 14 && P.y - r < y0 + PH * px + 14);
      const co = (f, x, y) => { const u = Math.max(0, Math.min(F.cw - 1.001, x * F.cw / WX0 - 0.5)), v = Math.max(0, Math.min(F.ch - 1.001, y * F.cw / WX0 - 0.5)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * F.cw + i; return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + F.cw] * (1 - a) + f[k + F.cw + 1] * a) * b; };
      const stamp = (S, cx, cy, rad, put) => { const q = RL_CROWN / (2 * rad), n = RL_CROWN;
        for (let y = Math.max(0, Math.ceil(cy - rad)); y <= Math.min(PH - 1, cy + rad); y++) for (let x = Math.max(0, Math.ceil(cx - rad)); x <= Math.min(PW - 1, cx + rad); x++) {
          const z = S[Math.min(n - 1, (y - cy + rad) * q | 0) * n + Math.min(n - 1, (x - cx + rad) * q | 0)]; if (z > 0) put(y * PW + x, z); } };
      for (let j = Math.floor(y0 / g) - 3; j <= (y0 + PH * px) / g + 2; j++) for (let i = Math.floor(x0 / g) - 3; i <= (x0 + PW * px) / g + 2; i++) {
        let x = (i + 0.15 + 0.7 * rlHash(i, j, 21)) * g, y = (j + 0.15 + 0.7 * rlHash(i, j, 22)) * g; if (x < 0 || y < 0 || x >= WX0 || y >= WY0) continue;
        const c = (y / R.cell | 0) * W + (x / R.cell | 0); if (R.water[c]) continue;
        // conifers on the cold and the high ground, broad leaves below, in stands with ragged edges
        const e = R.h[c], stand = noise(x * 0.03 + 15, y * 0.03 + 50), fir = rlHash(i, j, 26) < rlSmooth(0.32, 0.68, co(F.pine, x, y) + 0.3 * stand);
        const high = 1 - rlSmooth(fir ? 0.42 : 0.34, fir ? 0.6 : 0.5, e), thick = co(F.bio[3], x, y), wood = rlSmooth(0.3, 0.8, thick + 0.35 * noise(x * 0.02, y * 0.02) + 0.22 * noise(x * 0.075, y * 0.075 + 25)) * (1 - 0.9 * rlSmooth(0.5, 0.7, noise(x * 0.045 + 11, y * 0.045))); // and glades
        // outside the woods: copses, thicker where the ground is hollow and holds water
        const copse = 0.55 * rlSmooth(0.25, 0.6, noise(x * 0.035 + 70, y * 0.035)) + 0.6 * rlSmooth(0.012, 0.05, F.wide[c] - e);
        let p = high * Math.max(0.97 * wood, 0.03 + copse * (0.35 + 0.65 * thick)), kind = fir ? 3 + (stand > 0.1) : thick < 0.25 && rlHash(i, j, 27) < 0.6 ? 5 : (rlHash(i, j, 27) * 2 + stand + 0.5) % 3 | 0, big = 1;
        const q = rlField(F, sites, WX0, noise, x, y), t = q ? null : timber(x, y); if (q) p = q.wild ? 0.1 + 0.3 * p : q.edge < 1.1 ? 0.05 : 0; // saplings where the plough has gone
        if (t) { // planted in rows, one kind and one age; a felled block keeps a few old trees for seed
          p = t.edge < 0.6 + 0.3 * g ? 0 : t.cut ? 0.035 : 0.97; if (!t.cut) { const row = 1.1 * g, a = t.v - Math.round(t.v / row) * row; x += a * Math.sin(t.turn); y -= a * Math.cos(t.turn); kind = 4; big = t.old ? 1.15 : 0.8; }
        }
        const bank = rlBank(R, F, x, y); // alders and willows follow the water, in dry country most of all
        if (bank < 3.6) p = bank < 0.45 * g ? 0 : Math.max(p, high * rlSmooth(3.6, 1.6, bank) * rlSmooth(-0.35, 0.35, noise(x * 0.06, y * 0.06 + 20)) * 0.8);
        if (R.toWater[c] < 4 && rlStrand(R, x, y)[0] < rlBeach(R, F, x, y) + 0.4 * g) p = 0;
        const b = rlTown(R, F, sites, x, y); if (b) p = b.kind === "park" ? 0.8 : b.kind === "garden" ? 0.3 : b.kind === "gone" ? 0.12 : 0;
        if (rlClear(R, x, y, b) < 0) p = 0;
        if (p && cnHeld(R, F, x, y)) p = 0; // pools and peat cuttings stay open
        if (p && yards.some(([P, r, bough]) => { if (bough) r += 0.7 * g; return Math.abs(x - P.x) < r && Math.abs(y - P.y) < r && Math.hypot(x - P.x, y - P.y) < r; })) p = 0; // and no bough over a dome
        if (rlHash(i, j, 23) >= p) continue;
        // sizes run from saplings to the odd giant, smaller at a wood's edge and up at the tree line
        const s = rlHash(i, j, 24), rows = t && !t.cut, rad = g * big * (rows ? 0.56 + 0.1 * s : (0.4 + 0.3 * s + 0.5 * s ** 9) * (0.72 + 0.28 * wood + 0.12 * stand) * (0.7 + 0.3 * high) * (fir ? 1.22 : 1.1)), cx = (x - x0) / px, cy = (y - y0) / px; if (rdClear(R, x, y, 1) < rad) continue; // no bough over a road
        if (b && [0, 1, 2, 3, 4, 5].some(k => { const t = rlTown(R, F, sites, x + 0.8 * rad * Math.cos(k * 1.047), y + 0.8 * rad * Math.sin(k * 1.047)); return t && t.up > 1.75; })) continue; // nor over a tower or a dome
        const S = shapes[fir || rows ? 6 + (rlHash(i, j, 28) * 4 | 0) : rlHash(i, j, 28) * 6 | 0], fall = kind === 3 || kind === 4 ? 0.8 : 0.5, tall = rad * (fall > 0.6 ? 1.3 : 1.25), code = kind * 8 + Math.max(0, Math.min(7, 3.5 + 2.2 * stand + 4 * (rlHash(i, j, 25) - 0.5))) | 0;
        stamp(S, cx + fall * rad / px, cy + fall * rad / px, rad / px, (k) => { shade[k] = 1; });
        stamp(S, cx, cy, rad / px, (k, z) => { z *= tall; if (z > crown[k]) { crown[k] = z; leaf[k] = code; } });
      }
      for (let k = 0; k < h.length; k++) h[k] += 0.0052 * amt * crown[k];
      return { crown, leaf, shade };
    }

    // the slow, resolution-free fields behind the shading, worked out once per terrain
    const rlFields = (R, sites) => R.fields || rlRun(growFields(R, sites));
    function* growFields(R, sites, later) { // `later`: the open country waits for the first picture close enough to show it
      const { W, H, noise } = R, WX0 = W * R.cell;
      // broad blur = the surrounding ground; height above it lights ridges, below it fills valleys
      const wide = R.h.slice(); rlBlur(wide, W, H, 7); yield;
      const near = R.h.slice(); rlBlur(near, W, H, 2); yield; // the fall line, for the fine gullies
      const gx = new Float32Array(W * H), gy = new Float32Array(W * H);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; gx[i] = (near[i + 1] - near[i - 1]) * 31; gy[i] = (near[i + W] - near[i - W]) * 31; }
      const far = (v) => { const D = rlDistance(R.busy.map(b => b === v ? 1 : 0), W, H); D.d = D.d.map(q => Math.min(q * R.cell, 400)); return D; };
      const Rd = far(2), Bk = far(1); yield;
      // What grows where. The engine tells a region's land by its rain, warmth and height; here
      // the same rules are asked of the ground itself, with those readings eased from one region
      // to the next. So woods climb the wet side of a hill and thin on the dry one, marsh lies
      // along its river, and nothing stops at a border.
      const cw = 200, ch = 125, pine = new Float32Array(cw * ch), bio = [0, 1, 2, 3].map(() => new Float32Array(cw * ch)), kind = [0, 1, 2].map(() => new Float32Array(cw * ch)), mix = (c, to, a) => { for (let k = 0; k < 3; k++) c[k] += (to[k] - c[k]) * a; };
      for (let y = 0; y < ch; y++) { if (y % 20 === 0) yield; for (let x = 0; x < cw; x++) {
        const wx = (x + 0.5) * WX0 / cw, wy = (y + 0.5) * WX0 / cw, qx = wx + 40 * noise(x * 0.06, y * 0.06 + 30), qy = wy + 40 * noise(x * 0.06 + 30, y * 0.06);
        let rain = 0, warm = 0, fen = 0, crag = 0, all = 0;
        for (const s of sites) { const w = ((s.x - qx) ** 2 + (s.y - qy) ** 2 + 400) ** -1.75; all += w; rain += w * s.rain; warm += w * s.warm; if (s.biome === "marsh") fen += w; else if (s.biome === "alpine") crag += w; }
        rain /= all; warm /= all; fen /= all; crag /= all;
        const c = Math.min(H - 1, wy / R.cell | 0) * W + (wx / R.cell | 0), i = y * cw + x, lie = wide[c] - R.h[c]; // above 0 in a hollow, below on a rise
        const wet = rain + 12 * rlSmooth(0, 0.05, lie) - 12 * rlSmooth(0, 0.05, -lie) + 9 * Math.max(-1, Math.min(1, 2 * gy[c])) + 11 * noise(wx * 0.018, wy * 0.018 + 40) + 7 * noise(wx * 0.05 + 40, wy * 0.05); // north slopes keep their damp
        const marsh = rlSmooth(0.2, 0.5, fen) * (1 - rlSmooth(12, 46, Bk.d[c] + 16 * noise(wx * 0.03, wy * 0.03 + 9))) * (1 - rlSmooth(0.1, 0.4, Math.hypot(gx[c], gy[c])));
        const wood = rlSmooth(45, 56, wet) * rlSmooth(27, 37, warm) * (1 - 0.92 * marsh), t = [...RL_LAND.badland];
        mix(t, RL_LAND.steppe, rlSmooth(8, 32, wet)); mix(t, RL_LAND.grassland, rlSmooth(34, 48, wet)); mix(t, RL_LAND.moor, 1 - rlSmooth(27, 37, warm)); mix(t, RL_LAND.alpine, rlSmooth(0.3, 0.7, crag)); mix(t, RL_LAND.marsh, marsh); mix(t, RL_LAND.forest, wood); mix(t, RL_PINE, wood * rlSmooth(0.3, 0.7, pine[i] = rlSmooth(47, 33, warm + 6 * noise(wx * 0.02 + 7, wy * 0.02)) + rlSmooth(0.1, 0.34, R.h[c])));
        bio[0][i] = t[0]; bio[1][i] = t[1]; bio[2][i] = t[2]; bio[3][i] = wood;
        kind[0][i] = 1 - rlSmooth(8, 32, wet); kind[1][i] = 1 - rlSmooth(27, 37, warm); kind[2][i] = marsh; // desert, moor and marsh, for cnGround
      } }
      bio.concat(kind).forEach(f => rlBlur(f, cw, ch, 1)); rlBlur(pine, cw, ch, 1);
      yield;
      const mot = Float32Array.from({ length: 4 * cw * ch }, (_, i) => { const x = (i % (2 * cw) + 0.5) * WX0 / cw / 2, y = ((i / (2 * cw) | 0) + 0.5) * WX0 / cw / 2; return 5 * noise(x * 0.012, y * 0.012 + 80) + 3 * noise(x * 0.05, y * 0.05 + 80); }); // the ground's own unevenness of colour, too slow a change to ask for at every pixel
      // how much of the ground rlTrees covers there, for a view too far off to draw a tree
      const leafy = bio[3].map((thick, i) => {
        const x = (i % cw + 0.5) * WX0 / cw, y = ((i / cw | 0) + 0.5) * WX0 / cw, c = Math.min(H - 1, y / R.cell | 0) * W + (x / R.cell | 0), e = R.h[c], fir = rlSmooth(0.32, 0.68, pine[i]);
        const high = 1 - rlSmooth(0.34 + 0.08 * fir, 0.5 + 0.1 * fir, e), wood = rlSmooth(0.3, 0.8, thick + 0.35 * noise(x * 0.02, y * 0.02) + 0.22 * noise(x * 0.075, y * 0.075 + 25)) * (1 - 0.9 * rlSmooth(0.5, 0.7, noise(x * 0.045 + 11, y * 0.045)));
        const copse = 0.55 * rlSmooth(0.25, 0.6, noise(x * 0.035 + 70, y * 0.035)) + 0.6 * rlSmooth(0.012, 0.05, wide[c] - e);
        return 1 - Math.exp(-0.8 * high * Math.max(0.97 * wood, 0.03 + copse * (0.35 + 0.65 * thick)));
      });
      yield;
      const dry = R.water.map(v => v ? 0 : 1);
      // The sea floor. Shallows run out far from low country and drop away under high; rivers
      // build banks of silt at their mouths, and beyond the shelf the floor has hills of its own.
      const off = rlDistance(dry, W, H), low = rlBlur(new Float32Array(dry), W, H, 14), high = rlBlur(R.h.map((v, i) => dry[i] ? v : 0), W, H, 14); yield;
      const steep = new Float32Array(W * H), deep = new Float32Array(W * H), floor = new Float32Array(W * H), lit = new Float32Array(W * H);
      for (let i = 0; i < steep.length; i++) { const c = dry[i] ? i : off.near[i]; steep[i] = c < 0 ? 0 : Math.min(1, rlSmooth(0.025, 0.11, high[c] / (low[c] || 1)) + rlSmooth(0.5, 0.36, low[c]) * rlSmooth(-0.1, 0.25, noise(c % W * 0.03 + 90, (c / W | 0) * 0.03))); } // sand in the bays, rock on some of the points
      rlBlur(steep, W, H, 4); yield;
      const mouths = (R.streams || []).map(l => l[l.length - 1]).filter(p => { const x = p[0] / R.cell | 0, y = p[1] / R.cell | 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (R.water[Math.max(0, Math.min(H - 1, y + j)) * W + Math.max(0, Math.min(W - 1, x + i))]) return true; return false; });
      for (let y = 0; y < H; y++) { if (y % 60 === 0) yield; for (let x = 0; x < W; x++) {
        const i = y * W + x; if (dry[i]) continue;
        const wx = (x + 0.5) * R.cell, wy = (y + 0.5) * R.cell, d = Math.min(off.d[i], 400) * R.cell;
        let z = d / (1.9 - 1.4 * steep[i]) * (1 + 0.4 * noise(wx * 0.009, wy * 0.009)) + Math.min(6, d * 0.3) * noise(wx * 0.035, wy * 0.035);
        z = Math.max(z - 30 * rlSmooth(0.2, 0.8, noise(wx * 0.011 + 70, wy * 0.011)), Math.min(z, 40)); // banks out at sea, never quite shallows
        for (const m of mouths) { const q = ((wx - m[0]) ** 2 + (wy - m[1]) ** 2) / (12 + 17 * m[2]) ** 2; if (q < 6) z *= 1 - 0.6 * Math.exp(-q); }
        deep[i] = z = Math.max(0.5, z); const out = rlSmooth(25, 110, z), rg = 1 - Math.abs(noise(wx * 0.014, wy * 0.014 + 60));
        floor[i] = -60 * (1 - Math.exp(-z / 60)) + out * (20 * rg * rg + 7 * noise(wx * 0.04, wy * 0.04 + 60) + 3 * noise(wx * 0.1, wy * 0.1 + 60));
      } }
      rlBlur(deep, W, H, 1); rlBlur(floor, W, H, 1); yield;
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!dry[i]) lit[i] = Math.max(-1, Math.min(1, 0.55 * (floor[i + 1] - floor[i - 1] + floor[i + W] - floor[i - W]) / R.cell)); }
      yield;
      // farmland: low, gentle, watered ground within a walk of a town, thinning outward
      const farm = new Float32Array(cw * ch), lord = new Int16Array(cw * ch).fill(-1), k = WX0 / cw;
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
        const wx = (x + 0.5) * k, wy = (y + 0.5) * k, i = y * cw + x, c = Math.min(H - 1, wy / R.cell | 0) * W + (wx / R.cell | 0); let bd = 125, next = 1e9;
        const ox = wx + 22 * noise(wx * 0.022, wy * 0.022 + 12), oy = wy + 22 * noise(wx * 0.022 + 12, wy * 0.022); // no parish has a ruled edge
        sites.forEach((s, j) => { const d = Math.hypot(s.x - ox, s.y - oy); if (d < bd) { next = bd; bd = d; lord[i] = j; } else if (d < next) next = d; });
        if (lord[i] >= 0 && !R.water[c]) farm[i] = rlSmooth(2, 16, next - bd) * (1 - rlSmooth(45, 118, bd + 30 * noise(wx * 0.03, wy * 0.03 + 60))) * (1 - rlSmooth(0.22, 0.42, R.h[c])) * (1 - rlSmooth(0.25, 0.6, Math.hypot(gx[c], gy[c]))) * (1 - (1 - (RL_TILTH[sites[lord[i]].biome] || 0.5)) * rlSmooth(5, 60, bd)); // poor country is still dunged and dug at the door
      }
      rlBlur(farm, cw, ch, 1);
// whose fields could reach into each spot, and whose planted woods: those with ground fit for one no further off than half its length
      const none = [], reach = (n, fit) => Array.from(lord, (_, i) => { let got = none; const u = i % cw, v = i / cw | 0; for (let y = Math.max(0, v - n); y <= Math.min(ch - 1, v + n); y++) for (let x = Math.max(0, u - n); x <= Math.min(cw - 1, u + n); x++) { const j = lord[y * cw + x]; if (j >= 0 && fit[y * cw + x] && !got.includes(j)) { if (got === none) got = []; got.push(j); } } return got.length > 1 ? got.sort((p, q) => p - q) : got; });
      const lords = reach(3, farm.map(v => v >= 0.05 ? 1 : 0)), wooded = reach(2, bio[3].map(v => v > 0.5 ? 1 : 0)), sole = Int16Array.from(lords, l => l.length > 1 ? -2 : l.length ? l[0] : -1);
      const lay = sites.map(s => { const c = Math.max(0, Math.min(H - 1, s.y / R.cell | 0)) * W + Math.max(0, Math.min(W - 1, s.x / R.cell | 0)); return Math.atan2(gx[c], -gy[c]) || 0.4; }); // along the slope
      yield;
      // where a town can spread (see `Cities`): cheap along roads and on the level, dear on
      // slopes; its villages join as it grows, each on a road of its own
      const hamlets = sites.map(() => []), village = new Uint8Array(W * H), /* where one is within RL_HAMLET */ hem = new Uint8Array(W * H), /* by a village, where its last houses may reach past its edge */ eff = new Float32Array(W * H).fill(1e4), who = new Int16Array(W * H).fill(-1), RC = R.cell;
      const spread = (j, X, Y, r, cost) => { for (let y = Math.max(0, (Y - r) / RC | 0); y <= Math.min(H - 1, (Y + r) / RC); y++) for (let x = Math.max(0, (X - r) / RC | 0); x <= Math.min(W - 1, (X + r) / RC); x++) { const c = y * W + x, wx = (x + 0.5) * RC, wy = (y + 0.5) * RC, v = cost(Math.hypot(wx - X, wy - Y), c, wx, wy); if (v < eff[c]) { eff[c] = v; who[c] = j; } } };
      for (let j = 0; j < sites.length; j++) { const S = sites[j]; yield;
        const rough = (c) => 40 * rlSmooth(0.25, 0.9, Math.hypot(gx[c], gy[c])) + 60 * rlSmooth(0.3, 0.5, R.h[c]);
        spread(j, S.x, S.y, 84, (d, c, x, y) => d * (1 - 0.4 * Math.exp(-Rd.d[c] / 5)) + Math.min(1, d / 14) * (9 * noise(x * 0.045 + 3, y * 0.045) + 4 * noise(x * 0.11, y * 0.11 + 8) + rough(c)));
        for (let k = 0; k < 9; k++) {
          const a = (k + 0.7 * rlHash(k, j, 87)) * 2.4, D = 34 + 62 * rlHash(k, j, 88); let X = S.x + D * Math.cos(a), Y = S.y + D * Math.sin(a); if (X < 12 || Y < 12 || X > WX0 - 12 || Y > H * RC - 12) continue;
          const nr = Rd.near[(Y / RC | 0) * W + (X / RC | 0)]; if (nr >= 0 && Math.hypot((nr % W) * RC - X, (nr / W | 0) * RC - Y) < 22) { X = (nr % W) * RC; Y = (nr / W | 0) * RC; }
          const c0 = (Y / RC | 0) * W + (X / RC | 0); if (R.water[c0] || rough(c0) > 14 || sites.some((q, i) => i !== j && Math.hypot(q.x - X, q.y - Y) < 40)) continue;
          hamlets[j].push({ x: X, y: Y }); for (let y = Math.max(0, (Y - RL_HAMLET) / RC | 0); y <= Math.min(H - 1, (Y + RL_HAMLET) / RC); y++) village.fill(1, y * W + Math.max(0, (X - RL_HAMLET) / RC | 0), y * W + Math.min(W, ((X + RL_HAMLET) / RC | 0) + 1));
          spread(j, X, Y, 11, (d, c, x, y) => { const q = d * (1 - 0.35 * Math.exp(-Rd.d[c] / 4)) + 2.2 * noise(x * 0.2, y * 0.2); hem[c] = 1; return q > 3 + 4.5 * rlHash(k, j, 89) ? 1e4 : 7 + 2.4 * k + 2 * q; });
        }
      }
      const shore = sites.map(S => { // the nearest open water to a town, and the way out onto it
        let b = null, bd = 60; for (let a = 0; a < RL_TAU; a += 0.1) for (let d = 3; d < bd; d += 1) { const x = S.x + d * Math.cos(a), y = S.y + d * Math.sin(a), k = (y / RC | 0) * W + (x / RC | 0); if (x < 0 || y < 0 || x >= WX0 || y >= H * RC) break; if (R.water[k]) { const o = ((y + 10 * Math.sin(a)) / RC | 0) * W + ((x + 10 * Math.cos(a)) / RC | 0); if (R.water[o]) { bd = d; b = { x, y, dx: Math.cos(a), dy: Math.sin(a) }; } break; } }
        return b; });
      const F = { eff, who, road: Rd.d, bank: Bk.d, shore, farm, lord, lords, sole, wooded, hamlets, village, hem, lots: [], towns: sites, lay, plough: lay.map(a => ({ ca: Math.cos(a), sa: Math.sin(a), row: NaN, col: NaN, L: 0.5, off: 0.5, h: 0.5, good: 0.5, crop: 0.5 })), wide, gx, gy, cw, ch, bio, leafy, mot, kind, pine, steep, deep, lit, off: off.d };
      if (!later) yield* cnGrow(R, F, sites);
      return R.fields = F;
    }

    // The borders as people would have settled them: each finds the easiest way between its
    // own two ends, along a river or a crest where one runs near, and round towns. Drawing
    // only: the regions the model reckons with, and exports, keep their outlines. Each keeps
    // to the ground nearer its own line than any other's; where two still touch, or a town
    // would be cut off, those go back to their old lines and the rest are drawn again.
    function* growBorders(R, sites, B) {
      const { W, H, cell: RC, noise } = R, F = rlFields(R, sites), N = W * H, REACH = 17, E = B.edges, key = (p) => p[0].toFixed(1) + "," + p[1].toFixed(1);
      const cellOf = (p) => Math.max(0, Math.min(H - 1, p[1] / RC | 0)) * W + Math.max(0, Math.min(W - 1, p[0] / RC | 0)), rim = (p, m) => p[0] < m || p[1] < m || p[0] > W * RC - m || p[1] > H * RC - m;
      const lures = new Float32Array(N), lure = (c) => { if (lures[c]) return lures[c]; // how hard a border is to hold on this ground
        const x = (c % W + 0.5) * RC, y = ((c / W | 0) + 0.5) * RC; let v = R.busy[c] === 1 ? 0.16 : Math.max(0.16, 1 + 0.4 * noise(x * 0.05 + 60, y * 0.05) + 0.3 * noise(x * 0.17, y * 0.17 + 60) - 0.8 * rlSmooth(0.004, 0.035, R.h[c] - F.wide[c]));
        for (const s of sites) if (Math.abs(s.x - x) < 26 && Math.abs(s.y - y) < 26) { const d = Math.hypot(s.x - x, s.y - y); if (d < 26) v += 5 * (1 - d / 26); }
        return lures[c] = v; };
      const dist = new Float32Array(N).fill(Infinity), from = new Int32Array(N), keepNode = new Set(), fork = new Map(), keepEdge = new Set(E.filter(e => e.rim || e.regions.length !== 2 || Math.hypot(e.pts[0][0] - e.pts[e.pts.length - 1][0], e.pts[0][1] - e.pts[e.pts.length - 1][1]) < 12));
      const ends = (e) => [e.pts[0], e.pts[e.pts.length - 1]], hold = (e) => { keepEdge.add(e); for (const p of ends(e)) { keepNode.add(key(p)); fork.delete(key(p)); } }; keepEdge.forEach(hold);
      const nailed = new Set([...keepEdge].flatMap(ends).map(key)), moved = (e) => ends(e).some(p => fork.has(key(p)));
      for (let round = 0; round < 8; round++) {
        // where three borders meet, they meet at the easiest spot close by: a confluence, a summit
        const spot = new Map(), meet = (p) => { const k = key(p); if (fork.has(k)) return fork.get(k); if (keepNode.has(k) || rim(p, 0.6)) return p; if (!spot.has(k)) { let b = p, bv = lure(cellOf(p)); for (let y = -16; y <= 16; y += RC) for (let x = -16; x <= 16; x += RC) { const q = [p[0] + x, p[1] + y], d = Math.hypot(x, y) / 16; if (d > 1 || rim(q, 4)) continue; const v = lure(cellOf(q)) + 0.5 * d; if (v < bv) { bv = v; b = q; } } spot.set(k, b); } return spot.get(k); };
        const old = E.map(e => e.pts.map((p, i) => i && i < e.pts.length - 1 ? p : meet(p))), on = new Uint8Array(N), own = new Int16Array(N).fill(-1);
        old.forEach((pts, j) => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / RC * 1.5) + 1; for (let q = 0; q <= n; q++) { const c = cellOf([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]); if (own[c] < 0) own[c] = j; on[c] = 1; } } });
        const D = rlDistance(on, W, H), bent = []; yield;
        for (let j = 0; j < E.length; j++) {
          bent.push(old[j]); if (keepEdge.has(E[j])) continue; if (j % 6 === 0) yield;
          const a = old[j][0], b = old[j][old[j].length - 1], s = cellOf(a), t = cellOf(b), near = (c, q) => Math.abs(c % W - q % W) < 3 && Math.abs((c / W | 0) - (q / W | 0)) < 3, seen = [s], heap = [[s]]; dist[s] = 0; from[s] = -1; // a queue in steps of cost
          out: for (let k = 0; k < heap.length; k++) for (const c of heap[k] || []) {
            if (dist[c] < k * 0.25 - 1e-6) continue; if (c === t) break out;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              const x = c % W + dx, y = (c / W | 0) + dy, q = y * W + x; if (!dx && !dy || x < 0 || y < 0 || x >= W || y >= H) continue;
              if (!(D.d[q] < REACH && own[D.near[q]] === j || near(q, s) || near(q, t))) continue;
              const far = D.d[q] / REACH, v = dist[c] + (lure(q) + 0.6 * far * far * far * far) * (dx && dy ? 1.414 : 1); if (v < dist[q] - 1e-6) { if (dist[q] === Infinity) seen.push(q); dist[q] = v; from[q] = c; const m = Math.max(k, v / 0.25 | 0); (heap[m] = heap[m] || []).push(q); }
            }
          }
          let line = []; if (dist[t] < Infinity) for (let c = t; c >= 0; c = from[c]) line.push([(c % W + 0.5) * RC, ((c / W | 0) + 0.5) * RC]);
          for (const c of seen) dist[c] = Infinity;
          if (line.length < 4) continue;
          line.reverse(); line[0] = a; line[line.length - 1] = b;
          for (let r = 0; r < 14; r++) line = line.map((p, i) => i && i < line.length - 1 ? [(line[i - 1][0] + 2 * p[0] + line[i + 1][0]) / 4, (line[i - 1][1] + 2 * p[1] + line[i + 1][1]) / 4] : p);
          let last = 0; // points close together on water, which bends, and sparse on land: every one is drawn again each year
          bent[j] = line.filter((p, i) => { if (!i || i === line.length - 1) return true; if (i - last < (R.busy[cellOf(p)] === 1 ? 3 : 6) || i > line.length - 4) return false; last = i; return true; }).map((p, i, all) => {
            if (!i || i === all.length - 1) return p; const sway = Math.min(4, 2 * i, 2 * (all.length - 1 - i));
            let q = [p[0] + sway * noise(p[0] * 0.07, p[1] * 0.07 + 90), p[1] + sway * noise(p[0] * 0.07 + 90, p[1] * 0.07)], bd = 5; // in midstream where it follows water
            for (const [m, n] of rlBeds(R).get(Math.floor(p[1] / RL_BIN) * 4096 + Math.floor(p[0] / RL_BIN)) || []) { const dx = n[0] - m[0], dy = n[1] - m[1], f = Math.max(0, Math.min(1, ((p[0] - m[0]) * dx + (p[1] - m[1]) * dy) / (dx * dx + dy * dy || 1))), z = [m[0] + f * dx, m[1] + f * dy], d = Math.hypot(z[0] - p[0], z[1] - p[1]); if (d < bd) { bd = d; q = z; } }
            return q; });
        }
        yield;
        const bad = new Set(), swap = new Map(E.map((e, j) => [e, { ...e, pts: bent[j] }]));
        const out = (P) => { let d = 22; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l) return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * d / l, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * d / l]; d -= l; } return P[P.length - 1]; };
        const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), box = bent.map(P => [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]);
        const clash = (P, Q) => { for (let i = 1; i < P.length; i++) for (let k = 1; k < Q.length; k++) { const a = P[i - 1], b = P[i], c = Q[k - 1], d = Q[k]; if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return true; }
          return false; };
        // two that set out as one make a spike: the meeting point moves along to where they part
        const pinch = (j, k) => { let hit = false; for (const x of [0, 1]) for (const y of [0, 1]) { const at = ends(E[j])[x], n = key(at); if (n !== key(ends(E[k])[y])) continue;
          const a = out(x ? bent[j].slice().reverse() : bent[j]), b = out(y ? bent[k].slice().reverse() : bent[k]); if (Math.hypot(a[0] - b[0], a[1] - b[1]) >= 21) continue;
          const to = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (round < 4 && !nailed.has(n) && !rim(at, 4) && !rim(to, 4) && Math.hypot(to[0] - at[0], to[1] - at[1]) < 30) { next.set(n, to); again = true; } else hit = true; } return hit; };
        const next = new Map(); let again = false;
        for (let j = 0; j < E.length; j++) for (let k = 0; k < j; k++) if (!(keepEdge.has(E[j]) && keepEdge.has(E[k]) && !moved(E[j]) && !moved(E[k])) && box[j][0] <= box[k][2] && box[k][0] <= box[j][2] && box[j][1] <= box[k][3] && box[k][1] <= box[j][3] && (clash(bent[j], bent[k]) || pinch(j, k))) { bad.add(E[j]); bad.add(E[k]); }
        const inside = (s, w) => { let v = false; for (const [e] of w) { const P = swap.get(e).pts; for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i]; if (p[1] > s.y !== q[1] > s.y && s.x < p[0] + (q[0] - p[0]) * (s.y - p[1]) / (q[1] - p[1])) v = !v; } } return v; };
        B.walks.forEach((w, i) => { if (!inside(sites[i], w)) w.forEach(([e]) => bad.add(e)); });
        if (!bad.size && !again) return { edges: [...swap.values()], walks: B.walks.map(w => w.map(([e, back]) => [swap.get(e), back])) };
        next.forEach((to, n) => fork.set(n, to)); bad.forEach(hold); yield;
      }
      return B;
    }

    // How deep a spot lies in snow, 0 at its edge and `w` where it covers: the higher the more,
    // but it slides off steep rock, lies long in gullies and in the shade.
    function rlSnow(R, lie, e, wide, steep, s, w, x, y) {
      const v = (e - 0.68) / 0.11 - 0.8 * Math.max(-1.6, Math.min(1.6, lie)) + 9 * Math.max(-0.05, Math.min(0.05, wide - e)) - 0.9 * rlSmooth(0.7, 1.5, steep) - 0.5 * Math.max(-0.7, Math.min(0.5, s));
      if (Math.abs(v) > w + 1.2) return v; // past what the noise can turn
      return v + 0.8 * R.noise(x * 0.05, y * 0.05) + 0.3 * R.noise(x * 0.23, y * 0.23);
    }
    // What the wind makes of it: long drifts down the wind, and close up the sastrugi cut into
    // their backs, each a slow rise to a sharp lip with the blue shade under it. They come and
    // go, and lie smooth in between. Answers the shade, below 0 on a lit lip.
    function rlDrift(R, x, y, px) {
      const [ax, ay] = R.wind, n = R.noise, a = x * ax + y * ay, k = ax > ay ? 1 : -1, b = k * (y * ax - x * ay) + 2.2 * n(x * 0.045 + 60, y * 0.045); let q = 0;
      for (const [D, L, sway, near, far, amp] of RL_DRIFT) {
        if (px >= far) continue;
        const u = b / D + sway * n(a / L, b / D * 0.35 + D), m = Math.floor(u), f = u - m, some = rlSmooth(-0.1, 0.4, n(a / L * 0.8 + 30, m * 0.37 + D)); if (!some) continue; // each has its own beginning and end
        const rim = Math.min(1, f * D / px / 1.5); // the lip is a pixel soft
        q += amp * some * (1 - rlSmooth(near, far, px)) * (rim * (1 - f) ** 3 - 0.5 * (1 - rim) - 0.5 * f ** 8);
      }
      return q;
    }
    const RL_DRIFT = [[4.6, 17, 1.3, 0.35, 0.7, 1], [0.95, 5, 0.45, 0.09, 0.2, 0.8]]; // apart, long, how far they stray, seen in full from, not seen from, how strong

    // Light and colour, as an opaque RGBA buffer of OW x OH: full colour, or neutral
    // grey (128 = flat) when `neutral`. `view` = {x, y, w, h} in world units, default
    // the whole map. The caller clips land against sea on the vector coast, so the
    // shoreline stays crisp.
    // `pre` is what growBuilt made of the whole tile this strip belongs to. `keep` is an
    // object the caller holds for exactly this R, view and size: what no year can change
    // (bare ground here, open water in shadeSea) is worked out once and left in it.
    function shadeRelief(R, sites, OW, OH, neutral, view, pre, keep) {
      const { W, H, noise } = R, F = rlFields(R, sites), N = OW * OH, WX0 = W * R.cell, WY0 = H * R.cell;
      const V = view || { x: 0, y: 0, w: WX0, h: WY0 }, px = V.w / OW, win = [V.x / WX0, V.y / WY0, V.w / WX0, V.h / WY0];
      // heights carry a one-pixel rim, so a map shaded in strips has no seams
      const PW = OW + 2, PH = OH + 2; let h = keep && keep.ground, fine = keep && keep.fine;
      if (!h) {
        h = rlResize(R.h, W, H, PW, PH, [(V.x - px) / WX0, (V.y - px) / WY0, (V.w + 2 * px) / WX0, (V.h + 2 * px) / WY0]);
        fine = new Float32Array(PW * PH);
        if (px < 1.1) { // closer than the terrain grid can show: grow the gullies
          const pw = [(V.x - px) / WX0, (V.y - px) / WY0, (V.w + 2 * px) / WX0, (V.h + 2 * px) / WY0];
          const GX = rlResize(F.gx, W, H, PW, PH, pw), GY = rlResize(F.gy, W, H, PW, PH, pw);
          for (let i = 0; i < h.length; i++) {
            const m = rlHypot(GX[i], GY[i]), top = h[i] > 0.4 ? rlSmooth(0.42, 0.58, h[i]) : 0, a0 = 1.02 * rlSmooth(0.10, 0.9, m) - 0.02; if (a0 <= 0 && !top) continue;
            const lie = top && top * rlSmooth(0.04, 0.3, m), a = Math.max(0.4 * lie, a0), rough = Math.max(0.8 * top, a0); // a summit is level, and rough for all that: broken stone where no slope says which way to cut
            const wx = V.x + (i % PW - 0.5) * px, wy = V.y + (((i / PW) | 0) - 0.5) * px;
            // uneven on purpose: some faces are cut deep, some stand as bare rock, and none runs straight
            const cut = rlSmooth(-0.55, 0.6, noise(wx * 0.021 + 9, wy * 0.021)), bend = 0.9 * noise(wx * 0.06, wy * 0.06 + 40), k = 1.05 / (m || 1);
            const ux = (GX[i] - bend * GY[i]) * k, uy = (GY[i] + bend * GX[i]) * k; // direction only; steepness sets the depth
            const rock = rlSmooth(0.24, 0.42, h[i] + 0.06 * noise(wx * 0.03, wy * 0.03 + 70)) * Math.max(0.5 * lie, rlSmooth(0.2, 0.6, m)), e = h[i];
            h[i] += a * 0.0115 * (0.3 + 0.7 * cut) * rlGully(wx + 2.5 * noise(wx * 0.11, wy * 0.11), wy + 2.5 * noise(wx * 0.11 + 7, wy * 0.11), ux, uy, px, rock) * (1 - 0.4 * rock) + (rock > 0 && px < 7 / 9.5 ? 0.0145 * rock * (0.55 + 0.45 * cut) * rlRib(wx + 0.7 * noise(wx * 0.13, wy * 0.13), wy + 0.7 * noise(wx * 0.13 + 7, wy * 0.13), GX[i], GY[i], px) : 0);
            for (let f = 0.16, q = 0.0052; f < 2.6 && f * px < 0.16; f *= 2.1, q *= 0.46) h[i] += rough * q * (1 - 0.5 * cut) * (1 - 0.7 * rock) * (0.5 - Math.abs(noise(wx * f + 3, wy * f))) * (1 - rlSmooth(0.07, 0.16, f * px)); // crags
            fine[i] = h[i] - e;
          }
        }
        if (keep) { keep.ground = h; keep.fine = fine; }
      }
      if (keep) h = h.slice(); // trees and roofs are raised on a copy
      // the whole map is drawn as it always was; what grows and what is sown come in close
      const close = 1 - rlSmooth(0.6, 0.78, px), amt = neutral ? 0 : close, nap = 1 - close;
      if (amt > 0 && !F.grown) rlRun(cnGrow(R, F, sites));
      const timber = rlTimber(R, F, sites), T = amt > 0 ? rlTrees(R, F, sites, h, PW, PH, V.x - 0.5 * px, V.y - 0.5 * px, px, amt, timber) : null, U = T && (pre || rlRun(growBuilt(R, F, sites, V.x - 0.5 * px, V.y - 0.5 * px, PW, PH, px)));
      const u0 = U && (U.row + U.M) * U.PW + U.M, uw = U && U.PW - PW;
      if (U) for (let y = 0, c = 0; y < PH; y++) for (let x = 0, k = y * U.PW + u0; x < PW; x++) h[c++] += 0.0052 * amt * U.up[k++];
      const [BR, BG, BB, BF] = F.bio.map((f, i) => i === 3 && !nap ? null : rlResize(i === 3 && !neutral ? F.leafy : f, F.cw, F.ch, OW, OH, win)); // close up the woods are trees, not a tint
      const WD = rlResize(F.wide, W, H, OW, OH, win), MO = neutral ? null : rlResize(F.mot, 2 * F.cw, 2 * F.ch, OW, OH, win);
      const land = new Uint8ClampedArray(N * 4);
      const Z = 62 / px, L1 = [-0.60, -0.60, 0.53], L2 = [-0.95, 0.10, 0.30], L3 = [0.05, -0.95, 0.30]; // NW sun, W and N fill
      const sw = 0.12 + 0.5 * rlSmooth(0.1, 1, px); // how soft the snow's edge is
      const flat = 0.66 * L1[2] + 0.17 * L2[2] + 0.17 * L3[2];
      for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
        const i = y * OW + x, c = (y + 1) * PW + x + 1, k2 = U ? c + (y + 1) * uw + u0 : 0;
        const e = h[c], wv = V.x + x * px, wu = V.y + y * px, c0 = Math.min(H - 1, wu / R.cell | 0) * W + Math.min(W - 1, wv / R.cell | 0);
        if (!T && F.off[c0] > 4) continue; // far out, where only the sea is ever shown
        let gx = (h[c + 1] - h[c - 1]) * Z, gy = (h[c + PW] - h[c - PW]) * Z;
        let q = null, t = null, fo = BF ? BF[i] : 0;
        if (neutral) fo *= 1 - rlSmooth(0.38, 0.6, e);
        else if (!T) { // from afar the same fields and planted woods lie there, as this year has them
          const at = Math.min(F.ch - 1, wu * F.cw / WX0 | 0) * F.cw + Math.min(F.cw - 1, wv * F.cw / WX0 | 0);
          if (F.sole[at] !== -1 && (q = rlField(F, sites, WX0, noise, wv, wu))) fo = q.wild ? 0.12 : 0;
          else if (F.wooded[at].length && (t = timber(wv, wu))) fo = t.cut ? 0.05 : 0.8;
        }
        if (fo > 0.05) { // canopy: a fine nap that only shows where trees stand
          const f = neutral ? fo : Math.min(1, 1.7 * fo), q = 0.30 * nap * f * rlSmooth(0.35, 0.75, f + 0.35 * noise(wv * 0.02, wu * 0.02));
          gx += q * noise(wv * 0.42, wu * 0.42); gy += q * noise(wv * 0.42 + 50, wu * 0.42);
        }
        gx += 0.05 * noise(wv * 0.2, wu * 0.2 + 11); gy += 0.05 * noise(wv * 0.2 + 11, wu * 0.2);
        const cq = 1 / (1 + 0.42 * Math.sqrt(gx * gx + gy * gy)); gx *= cq; gy *= cq; // steep ground compresses, so walls keep their detail
        const m = 1 / Math.sqrt(gx * gx + gy * gy + 1);
        const d1 = Math.max(0, (-gx * L1[0] - gy * L1[1] + L1[2]) * m), d2 = Math.max(0, (-gx * L2[0] - gy * L2[1] + L2[2]) * m), d3 = Math.max(0, (-gx * L3[0] - gy * L3[1] + L3[2]) * m);
        // signed light: 0 on flat ground, so a flat cell keeps exactly its own colour
        let s = 0.66 * d1 + 0.17 * d2 + 0.17 * d3 - flat, sand = 0, crag = 0, brim = 9;
        if (amt > 0 && R.toWater[c0] < 4) { // the sea's edge: a beach, or a cliff with the sun on it or behind it
          const [se, nx, ny] = rlStrand(R, wv, wu), bw = rlBeach(R, F, wv, wu), st = F.steep[c0]; brim = se;
          sand = amt * (1 - rlSmooth(bw - 0.25, bw + 0.25, se)); crag = amt * rlSmooth(0.3, 0.6, st) * (1 - rlSmooth(1, 1.7, se + 0.7 * noise(wv * 0.35, wu * 0.35)));
          s += crag * (0.3 * (nx + ny) + 0.25 * noise(wv * 0.9, wu * 0.9 + 5));
        }
        // full shade has a light of its own, from the sky: without it a dark face is one flat tone
        let sky = 0; if (e > 0.16) { const fx = (fine[c + 1] - fine[c - 1]) * Z, fy = (fine[c + PW] - fine[c - PW]) * Z; sky = rlSmooth(0.16, 0.4, e) * (fx + fy) / (1 + 0.8 * Math.sqrt(fx * fx + fy * fy)); }
        s = s * (0.85 + 0.75 * rlSmooth(0.05, 0.5, e)) + Math.max(-0.14, Math.min(0.10, (e - WD[i]) * 1.2)) + sky * (s < 0 ? 0.62 : 0.34);
        const o = i * 4; land[o + 3] = 255;
        if (neutral) { const v = 128 + (s > 0 ? 120 : 150) * s; land[o] = land[o + 1] = land[o + 2] = v; continue; }
        const k1 = e < 0.16 ? 0 : rlSmooth(0.22, 0.62, e + 0.05 * noise(wv * 0.03, wu * 0.03)), steep = e > 0.12 ? rlSmooth(0.35, 1.2, Math.sqrt(gx * gx + gy * gy)) * rlSmooth(0.12, 0.35, e) : 0;
        let deepIn = 0, fall = 0, blue = 0;
        const k = Math.min(1, k1 * 0.85 + steep * 0.4), sn = e < 0.5 ? 0 : rlSmooth(-sw, sw, deepIn = rlSnow(R, fine[c] / 0.0115, e, WD[i], fall = Math.sqrt(gx * gx + gy * gy), s, sw, wv, wu)); // noise stays within 1.07, so lower ground has no rock and no snow
        const mot = MO[i];
        let r = BR[i] + (RL_ROCK[0] - BR[i]) * k + mot, gg = BG[i] + (RL_ROCK[1] - BG[i]) * k + mot, b = BB[i] + (RL_ROCK[2] - BB[i]) * k + mot * 0.6;
        if (k1 > 0.1 && px < 0.5) { // dark in the creases of the rock, and loose stone where it runs out
          const deep = Math.max(-1, Math.min(1, fine[c] / 0.012)) * k1, a = 9 * deep, scree = k1 * (1 - rlSmooth(0.2, 0.5, px)) * (1 - rlSmooth(0.5, 1, rlHypot(gx, gy))) * rlSmooth(-0.1, 0.4, noise(wv * 0.06 + 14, wu * 0.06)), f = 3.2 * 2 ** Math.round(Math.log2(0.1 / px)), n = scree > 0.05 ? noise(wv * f, wu * f) : 0, st = scree * (n > 0.32 ? 16 : n < -0.38 ? -22 : 0);
          r += a + st; gg += a + st; b += a + st;
        }
        let far = false; // from any river: then there is no water to look for
        if (T) {
          const z = T.crown[c], built = U.cover[k2] > 0.9, by = !built && F.bank[(wu / R.cell | 0) * W + (wv / R.cell | 0)] < 7, bank = by ? rlEdge(R, wv, wu) : 9; q = z || built || sand > 0.3 || crag > 0.3 || bank < 1.6 && bank < 1.1 + 0.5 * noise(wv * 0.12, wu * 0.12) ? null : rlField(F, sites, WX0, noise, wv, wu);
          far = by && bank > 2.1;
          if (bank < 3) { const a = 0.5 * amt * rlSmooth(3, 0.6, bank) * (1 - rlSmooth(0.4, 0.6, e)); r += (142 - r) * a; gg += (170 - gg) * a; b += (112 - b) * a; } // water meadow
          if (!q && !z && !built && !sand && !crag && bank > 1.6) t = timber(wv, wu);
          const g = !q && !t && !z && !built && !sand && !crag && bank > 0 ? cnGround(R, F, sites, wv, wu, px, c0, e) : null; if (g) { r += g[0] * amt; gg += g[1] * amt; b += g[2] * amt; s += g[3] * amt; }
          if (nap && (q || t || built)) fo = q ? q.wild ? 0.12 : 0 : t && !t.cut ? 0.8 : 0;
        }
        if (q) {
          const C = q.wild ? RL_FALLOW : RL_CROP[q.crop * RL_CROP.length | 0], hedge = (0.6 - 0.35 * nap) * (1 - rlSmooth(0.5 * px, 1.5 * px + 0.15, q.edge)), a = q.wild ? 0.4 : 0.46, w = amt && (q.wild ? 2 : 5) * amt * Math.sin(q.furrow * 1.5708 / Math.max(px, 0.16)) * (1 - hedge / 0.6), soft = 0.4 * nap; // paler patches from afar, but the same on the whole
          r += (C[0] + (RL_SOWN[0] - C[0]) * soft - r) * a + w; gg += (C[1] + (RL_SOWN[1] - C[1]) * soft - gg) * a + w; b += (C[2] + (RL_SOWN[2] - C[2]) * soft - b) * a + w;
          r += (222 - r) * hedge; gg += (212 - gg) * hedge; b += (184 - b) * hedge; // a farm road, not a hedge
        } else if (t) { // a ride round the block; in a felled one the brash in rows, and logs stacked by the ride
          const ride = 0.6 * (1 - rlSmooth(0.5, 0.8, t.edge)), a = t.cut ? 0.72 : 0.4, n = t.cut && amt ? amt * (7 * noise(wv * 0.5, wu * 0.5) + 9 * Math.sin(t.v * 2.6 + noise(wv * 0.2, wu * 0.2)) * (1 - rlSmooth(0.3, 0.7, px))) : 0;
          r += ((t.cut ? 182 : 158) + n - r) * a; gg += ((t.cut ? 166 : 176) + n - gg) * a; b += ((t.cut ? 134 : 118) + n - b) * a;
          const pile = t.cut && t.edge > 0.9 && t.lip < 2.6 && ((t.u % 6) + 6) % 6 < 4.2 ? amt : 0, w = 14 * Math.sin(t.lip * 11); r += (216 + w - r) * pile; gg += (180 + w - gg) * pile; b += (128 + w - b) * pile;
          r += (214 - r) * ride; gg += (202 - gg) * ride; b += (166 - b) * ride;
        }
        if (fo > 0.01) { const a = 0.78 * nap * fo, fir = t ? 0 : Math.max(0, Math.min(1, (150 - BR[i]) / 22)); r += (RL_WOODS[0] - 24 * fir - r) * a; gg += (RL_WOODS[1] - 20 * fir - gg) * a; b += (RL_WOODS[2] - 6 * fir + (t ? 10 : 0) - b) * a; } // trees too small to see, darker where they are firs
        if (T) {
          const z = T.crown[c];
          if (sand) { const w = rlSmooth(0.2, 0.7, brim), g = 4 * noise(wv * 0.5, wu * 0.5); r += (208 + 27 * w + g - r) * sand; gg += (194 + 27 * w + g - gg) * sand; b += (158 + 26 * w + g - b) * sand; }
          if (crag) { r += (RL_ROCK[0] - r) * crag; gg += (RL_ROCK[1] - gg) * crag; b += (RL_ROCK[2] - b) * crag; }
          if (U.cover[k2]) { const a = U.cover[k2] * (U.wet[k2] ? 1 : amt); r += (U.rgb[k2 * 3] - r) * a; gg += (U.rgb[k2 * 3 + 1] - gg) * a; b += (U.rgb[k2 * 3 + 2] - b) * a; }
          if (z) { const a = 0.78 * amt, C = RL_LEAF[T.leaf[c] >> 3], l = 4 * (T.leaf[c] & 7) - 14; r += (C[0] + l - r) * a; gg += (C[1] + l - gg) * a; b += (C[2] + l * 0.6 - b) * a; }
          else if (T.shade[c]) { const a = 0.2 * amt; r += (70 - r) * a; gg += (84 - gg) * a; b += (84 - b) * a; }
        }
        if (sn > 0) {
          const ice = rlSmooth(0.0, 0.035, WD[i] - e) * rlSmooth(0.6, 0.72, e), split = ice && px < 0.3 ? rlSmooth(0.1, 0.3, noise(wv * 0.5, wu * 0.5 + 21)) : 0, rib = split && split * ice * (1 - rlSmooth(0.12, 0.3, px)) * rlSmooth(0.75, 0.95, Math.sin(e * 800 + 5 * noise(wv * 0.3, wu * 0.3))); // old ice in the hollows, with short cracks across its flow
          const rise = px < 0.2 && deepIn < 0.5 ? 0.6 * fine[c] / 0.0115 - 1.5 * deepIn : -1, tip = rise > -0.3 ? (1 - rlSmooth(0.12, 0.2, px)) * rlSmooth(0.2, 0.32 + 2.5 * px, rise + 0.5 * noise(wv * 1.9, wu * 1.9)) : 0, a = sn * (1 - 0.85 * tip), dim = s > 0 ? 14 * tip * sn : 0; // at its edge the ribs of the rock stand through
          r += (RL_SNOW[0] - 16 * ice - 66 * rib - r) * a - dim; gg += (RL_SNOW[1] - 5 * ice - 38 * rib - gg) * a - dim; b += (RL_SNOW[2] - 1 * ice - 18 * rib - b) * a - dim;
          if (s > 0) s *= 1 - 0.6 * a; // or the sun burns every shape out of it
          if (px < 0.7) {
            let lip = 0; if (s > 0 && px < 0.2 && e > WD[i] + 0.004) { // a cornice: along a real crest, in the sun, over the lee of it
              const [ax, ay] = R.wind, up = rlAt(R, R.h, wv - 4 * ax, wu - 4 * ay), on = rlAt(R, R.h, wv, wu), lee = rlAt(R, R.h, wv + 4 * ax, wu + 4 * ay), bend = 2 * on - up - lee;
              if (bend > 0.012) { const d = 2 * (up - lee) / bend; lip = rlSmooth(0.012, 0.03, bend) * (1 - rlSmooth(0.12, 0.2, px)) * (d < 0 ? 1 - rlSmooth(0.1, 0.15 + px, -d) : -0.6 * (1 - rlSmooth(0.2, 1.4, d))); }
            }
            blue = a * ((s > -0.08 && fall < 1.1 ? rlDrift(R, wv, wu, px) * rlSmooth(-0.08, 0.04, s) * (1 - rlSmooth(0.5, 1.1, fall)) : 0) - lip); // in full shade they do not show
          }
        }
        if (s > 0) { const t = 0.8 * (1 - Math.exp(-s * 2.2)); r += (255 - r) * t; gg += (250 - gg) * t; b += (232 - b) * t * 0.9; } // warm light
        else { const t = 0.62 * (1 - Math.exp(s * 2.6)); r += (70 - r) * t; gg += (78 - gg) * t; b += (104 - b) * t; }             // cool shade
        if (blue) { const lit = blue < 0; r -= (lit ? 16 : 46) * blue; gg -= (lit ? 15 : 30) * blue; b -= (lit ? 12 : 9) * blue; } // snow in its own shade is lit by the sky
        if (T && !far && !T.crown[c] && F.bank[c0] < 7) { // water lies flat, whatever the ground does; leaves hang over it and shade it
          const wt = rlWater(R, wv, wu, px); if (wt) { const a = wt[0] * amt * (1 - U.cover[k2]), k = T.shade[c] ? 0.86 : 1; r += (wt[1][0] * k - r) * a; gg += (wt[1][1] * k - gg) * a; b += (wt[1][2] * k - b) * a; }
        }
        if (U && U.dark[k2]) { const a = U.dark[k2] * amt; r += (58 - r) * a; gg += (62 - gg) * a; b += (88 - b) * a; }
        if (U && U.smoke[k2]) { const a = U.smoke[k2] * amt; r += (112 - r) * a; gg += (100 - gg) * a; b += (126 - b) * a; }
        land[o] = r; land[o + 1] = gg; land[o + 2] = b;
      }
      return land;
    }
    function shadeSea(R, sites, OW, OH, view, pre, keep) {
      const { W, H, noise } = R, N = OW * OH, WX0 = W * R.cell, WY0 = H * R.cell, V = view || { x: 0, y: 0, w: WX0, h: WY0 }, px = V.w / OW;
      let sea = keep && keep.water;
      if (!sea) {
        sea = new Uint8ClampedArray(N * 4);
        const F = rlFields(R, sites), win = [V.x / WX0, V.y / WY0, V.w / WX0, V.h / WY0], d = rlResize(F.deep, W, H, OW, OH, win), lit = rlResize(F.lit, W, H, OW, OH, win), amt = 1 - rlSmooth(0.6, 0.78, px), chop = 1 - rlSmooth(0.25, 0.6, px), [ax, ay] = R.wind;
        const T = [[198, 226, 230], [172, 210, 222], [148, 193, 212], [128, 177, 200], [111, 161, 189], [97, 146, 177]]; // shelf to deep
        for (let i = 0; i < N; i++) {
          if (d[i] === 0) { const o = i * 4; sea[o] = T[0][0]; sea[o + 1] = T[0][1]; sea[o + 2] = T[0][2]; continue; } // dry land for cells around: the coast clips it away, and alpha 0 marks it
          const x = V.x + (i % OW) * px, y = V.y + ((i / OW) | 0) * px, z = d[i] + 1.5 * noise(x * 0.09, y * 0.09);
          // stepped tints with softened risers: the printed bathymetry convention
          let q = rlSmooth(5, 13, z) + rlSmooth(24, 32, z) + rlSmooth(52, 62, z) + rlSmooth(92, 105, z) + rlSmooth(150, 170, z);
          q = Math.max(0, Math.min(4.999, q)); const a = q | 0, f = q - a, o = i * 4, v = 2 * noise(x * 0.02, y * 0.02 + 6) + 13 * lit[i] + (chop && 3.5 * chop * noise((x * ax + y * ay) * 0.55, (y * ax - x * ay) * 0.16)); // the light on the floor, and the wind on the water
          let r = T[a][0] + (T[a + 1][0] - T[a][0]) * f + v, g = T[a][1] + (T[a + 1][1] - T[a][1]) * f + v, b = T[a][2] + (T[a + 1][2] - T[a][2]) * f + v;
          if (amt && z < 9) { // the edge: sand under clear water, rocks off a cliff, and the surf on both
            const [e] = rlStrand(R, x, y); if (e < 7) {
              const st = rlAt(R, F.steep, x, y), clear = 0.75 * amt * (1 - rlSmooth(0.35, 0.7, st)) * Math.exp(-e / 2.4), n = noise(x * 0.75, y * 0.75), reef = amt * rlSmooth(0.35, 0.65, st) * (1 - rlSmooth(1.2, 3, e));
              r += (214 - r) * clear; g += (226 - g) * clear; b += (200 - b) * clear;
              const at = 2.1 + 0.8 * noise(x * 0.07, y * 0.07 + 12), foam = amt * Math.max(1 - rlSmooth(0.2, 0.6 + 0.35 * n, e), 0.8 * (1 - rlSmooth(0.12, 0.3 + px, Math.abs(e - at))) * rlSmooth(-0.1, 0.35, noise(x * 0.11, y * 0.11 + 30)), reef * rlSmooth(0.22, 0.4, n));
              r += (248 - r) * foam; g += (251 - g) * foam; b += (249 - b) * foam;
              const rock = reef * rlSmooth(0.42, 0.5, n); r += (126 - r) * rock; g += (118 - g) * rock; b += (110 - b) * rock;
            }
          }
          sea[o] = r; sea[o + 1] = g; sea[o + 2] = b; sea[o + 3] = 255;
        }
        if (keep) keep.water = sea;
      }
      if (keep) sea = sea.slice();
      for (let i = 0; i < N; i++) {
        const o = i * 4; if (!sea[o + 3]) { sea[o + 3] = 255; continue; }
        if (pre) { const k = ((i / OW | 0) + 1 + pre.row + pre.M) * pre.PW + i % OW + 1 + pre.M, a = pre.wet[k] ? pre.cover[k] : 0, dk = 1 - 0.5 * pre.dark[k]; for (let c = 0; c < 3; c++) sea[o + c] = (sea[o + c] + (pre.rgb[k * 3 + c] - sea[o + c]) * a) * dk; } // quays and ships
      }
      return sea;
    }

// ---- Relief API ------------------------------------------------------------
export { rlReach, buildRelief, growRelief, growFields, growBorders, shadeRelief, shadeSea, rlContour, rlNoise, rlArea, rlPlant, rlBridges, rlEdge, rlWater, rlRiverworks, rlTimber, rlTrees, growBuilt, rlField, rlTown, rlYards, rlSmooth, rlHash, rlAt, rlBins, rlCore, rlQuarter, rlDistance, rlAerie, rlMine, rlSettle };
