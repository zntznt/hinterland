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

    // ---- Relief body --------------------------------------------------------
    const RL_CELL = 2;          // world units per height cell
    const rlSmooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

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
        const s = near[j]; if (s < 0) return;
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
      for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) {
        const c = (at(x, y) > level ? 8 : 0) | (at(x + 1, y) > level ? 4 : 0) | (at(x + 1, y + 1) > level ? 2 : 0) | (at(x, y + 1) > level ? 1 : 0);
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
      const f = Float32Array.from(m, v => v ? 1 : -1);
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
    // fades in only once `px` (world units per pixel) is fine enough to draw it.
    function rlGully(x, y, gx, gy, px) {
      let e = 0, amp = 1, dx = -gy, dy = gx;
      for (let oct = 0, len = 15; oct < 3; oct++, len *= 0.5, amp *= 0.5) {
        const seen = 1 - rlSmooth(len / 26, len / 13, px); if (seen <= 0) break;
        const u = x / len + oct * 17.3, v = y / len + oct * 9.1, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv;
        let sum = 0, wt = 0, sx = 0;
        for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) {
          let q = Math.imul(iu + i, 374761393) + Math.imul(iv + j, 668265263) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); q ^= q >>> 16;
          const a = fu - i + (q & 255) / 510, b = fv - j + (q >>> 8 & 255) / 510, w = 1 - (a * a + b * b) / 1.6;
          if (w <= 0) continue;
          const ph = (a * dx + b * dy) * 6.283, ww = w * w; sum += Math.cos(ph) * ww; sx += Math.sin(ph) * ww; wt += ww;
        }
        e += amp * seen * sum / wt;
        const k = -0.7 * sx / wt, ox = dx; dx += k * -dy; dy += k * ox; // the next octave branches off this one
      }
      return e;
    }

    // Build the terrain. `src`:
    //   seed, WX, WY, seaLevel
    //   grid: { nx, ny, v } the engine's heights, (nx+1)*(ny+1) nodes, row 0 = SOUTH
    //   seas, lakes: arrays of [outer, ...holes] rings (display coords)
    //   rivers, brooks: polylines, source to mouth (display coords)
    //   dry: points that must stay on land (the towns)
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
        const u = (x + 0.5) / W * nx, v = (1 - (y + 0.5) / H) * ny, x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy0 = v - y0;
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
        for (let i = 0; i < N; i++) {
          if (water[i] || D.near[i] < 0) continue;
          const b = bed[D.near[i]], w = 20 + 26 * Math.min(1, h[i] * 1.6);
          h[i] = D.d[i] === 0 ? b : Math.min(h[i], b + (h[i] - b) * rlSmooth(0, w, D.d[i]) + 0.002);
        }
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
      return { W, H, cell: RL_CELL, h, water, toWater, sea: sea.rings, lakes: lake.rings, noise };
    }

    // ---- The palette of the land: low ground by climate, high ground by height
    const RL_LAND = { grassland: [205, 212, 160], forest: [150, 178, 130], steppe: [226, 218, 178], badland: [228, 206, 170], moor: [192, 192, 158], marsh: [170, 198, 166], alpine: [208, 204, 194] };
    const RL_ROCK = [176, 164, 150], RL_SNOW = [250, 250, 250];

    // how much of the good ground near a town is under the plough
    const RL_TILTH = { grassland: 1, forest: 0.8, steppe: 0.75, marsh: 0.6, moor: 0.45, badland: 0.35, alpine: 0.25 };
    const RL_CROP = [[214, 204, 132], [226, 208, 146], [150, 184, 104], [178, 200, 126], [194, 168, 124], [166, 192, 128]], RL_FALLOW = [184, 182, 134];
    const rlHash = (a, b, c) => { let q = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1440662683) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };

    // The field a point lies in, or null: strips laid along the slope from the town's
    // own corner, each strip cut into closes of uneven length. A site's `till` (0..1, by
    // its people) says how far out they are worked, `was` how far in living memory:
    // between the two the land is `wild`, let go and growing over.
    function rlField(F, sites, WX0, noise, x, y) {
      const at = (x, y) => Math.max(0, Math.min(F.ch - 1, y * F.cw / WX0 | 0)) * F.cw + Math.max(0, Math.min(F.cw - 1, x * F.cw / WX0 | 0));
      const c0 = at(x, y), j = F.lord[c0]; if (j < 0 || !(sites[j].till || sites[j].was)) return null;
      const S = sites[j], a = F.lay[j], ca = Math.cos(a), sa = Math.sin(a), bx = x + 5 * noise(x * 0.025, y * 0.025) - S.x, by = y + 5 * noise(x * 0.025 + 20, y * 0.025) - S.y;
      const u = bx * ca + by * sa, v = by * ca - bx * sa, D = 11, row = Math.floor(v / D), L = 13 + 15 * rlHash(row, j, 1), uu = u / L + rlHash(row, j, 2), col = Math.floor(uu);
      const fv = v / D - row, fu = uu - col, mu = (col + 0.5 - rlHash(row, j, 2)) * L, mv = (row + 0.5) * D; // asked of the field's middle, so a field is whole or not there
      const h = rlHash(row, col, j + 3), good = F.farm[at(S.x + mu * ca - mv * sa, S.y + mu * sa + mv * ca)] - 0.12 - 0.6 * h, worked = (t) => t > 0 && good >= 0.6 * (1 - t);
      const wild = !worked(S.till); if (wild && !worked(S.was)) return null;
      return { wild, crop: rlHash(col, row, j + 9), edge: Math.min(Math.min(fv, 1 - fv) * D, Math.min(fu, 1 - fu) * L), furrow: h < 0.5 ? u : v };
    }

    // Trees, close enough to count: each crown is a small dome added to the ground, so
    // the same sun lights it. Placed by world position, so strips and pans agree.
    function rlTrees(R, F, sites, h, PW, PH, x0, y0, px, amt) {
      const { W, H, noise } = R, WX0 = W * R.cell, WY0 = H * R.cell, crown = new Float32Array(PW * PH), shade = new Uint8Array(PW * PH);
      const g = Math.max(0.9, Math.min(3.2, 3.2 * 2 ** (Math.round(2 * Math.log2(5.6 * px / 3.2)) / 2))); // one crown to a step, about the same size on screen at any zoom
      const co = (f, x, y) => { const u = Math.max(0, Math.min(F.cw - 1.001, x * F.cw / WX0 - 0.5)), v = Math.max(0, Math.min(F.ch - 1.001, y * F.cw / WX0 - 0.5)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * F.cw + i; return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + F.cw] * (1 - a) + f[k + F.cw + 1] * a) * b; };
      const disc = (cx, cy, rad, put) => { const R2 = rad * rad;
        for (let y = Math.max(0, Math.ceil(cy - rad)); y <= Math.min(PH - 1, cy + rad); y++) for (let x = Math.max(0, Math.ceil(cx - rad)); x <= Math.min(PW - 1, cx + rad); x++) {
          const d = ((x - cx) ** 2 + (y - cy) ** 2) / R2; if (d < 1) put(y * PW + x, 1 - d); } };
      for (let j = Math.floor(y0 / g) - 2; j <= (y0 + PH * px) / g + 1; j++) for (let i = Math.floor(x0 / g) - 2; i <= (x0 + PW * px) / g + 1; i++) {
        const x = (i + 0.15 + 0.7 * rlHash(i, j, 21)) * g, y = (j + 0.15 + 0.7 * rlHash(i, j, 22)) * g; if (x < 0 || y < 0 || x >= WX0 || y >= WY0) continue;
        const c = (y / R.cell | 0) * W + (x / R.cell | 0); if (R.water[c]) continue;
        const e = R.h[c], high = 1 - rlSmooth(0.36, 0.56, e), wood = rlSmooth(0.35, 0.72, co(F.bio[3], x, y) + 0.4 * noise(x * 0.02, y * 0.02));
        // outside the woods: copses, thicker where the ground is hollow and holds water
        const copse = 0.55 * rlSmooth(0.25, 0.6, noise(x * 0.035 + 70, y * 0.035)) + 0.6 * rlSmooth(0.012, 0.05, F.wide[c] - e);
        let p = high * Math.max(0.97 * wood, 0.03 + copse * (0.35 + 0.65 * co(F.bio[3], x, y)));
        const q = rlField(F, sites, WX0, noise, x, y); if (q) p = q.edge < 1.1 ? 0.3 : q.wild ? 0.1 + 0.3 * p : 0; // hedgerow trees, and saplings where the plough has gone
        if (rlHash(i, j, 23) >= p) continue;
        const rad = g * (0.42 + 0.3 * rlHash(i, j, 24)), cx = (x - x0) / px, cy = (y - y0) / px, tone = 0.35 + 0.65 * rlHash(i, j, 25);
        disc(cx + 0.55 * rad / px, cy + 0.55 * rad / px, rad / px, (k) => { shade[k] = 1; });
        disc(cx, cy, rad / px, (k, z) => { z *= rad; if (z > Math.abs(crown[k]) ) crown[k] = tone > 0.7 ? -z : z; }); // the sign carries a lighter leaf
      }
      for (let k = 0; k < h.length; k++) h[k] += 0.0052 * amt * Math.abs(crown[k]);
      return { crown, shade };
    }

    // the slow, resolution-free fields behind the shading, worked out once per terrain
    const rlFields = (R, sites) => R.fields || rlRun(growFields(R, sites));
    function* growFields(R, sites) {
      const { W, H, noise } = R, WX0 = W * R.cell;
      // broad blur = the surrounding ground; height above it lights ridges, below it fills valleys
      const wide = R.h.slice(); rlBlur(wide, W, H, 7); yield;
      const near = R.h.slice(); rlBlur(near, W, H, 2); yield; // the fall line, for the fine gullies
      const gx = new Float32Array(W * H), gy = new Float32Array(W * H);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; gx[i] = (near[i + 1] - near[i - 1]) * 31; gy[i] = (near[i + W] - near[i - W]) * 31; }
      // climate, melted across the cell borders so no polygon shows through
      const cw = 200, ch = 125, bio = [0, 1, 2, 3].map(() => new Float32Array(cw * ch));
      for (let y = 0; y < ch; y++) { if (y % 40 === 0) yield; for (let x = 0; x < cw; x++) {
        const wx = (x + 0.5) * WX0 / cw + 55 * noise(x * 0.06, y * 0.06 + 30), wy = (y + 0.5) * WX0 / cw + 55 * noise(x * 0.06 + 30, y * 0.06);
        let b = null, bd = Infinity;
        for (const s of sites) { const d = (s.x - wx) ** 2 + (s.y - wy) ** 2; if (d < bd) { bd = d; b = s; } }
        const c = RL_LAND[b ? b.biome : "steppe"] || RL_LAND.steppe, i = y * cw + x;
        bio[0][i] = c[0]; bio[1][i] = c[1]; bio[2][i] = c[2]; bio[3][i] = b && b.biome === "forest" ? 1 : 0;
      } }
      bio.forEach(f => rlBlur(f, cw, ch, 4));
      yield;
      const dry = Uint8Array.from(R.water, v => v ? 0 : 1);
      const D = rlDistance(dry, W, H).d; for (let i = 0; i < D.length; i++) D[i] = Math.min(D[i], 400);
      yield;
      // farmland: low, gentle, watered ground within a walk of a town, thinning outward
      const farm = new Float32Array(cw * ch), lord = new Int16Array(cw * ch).fill(-1), k = WX0 / cw;
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
        const wx = (x + 0.5) * k, wy = (y + 0.5) * k, i = y * cw + x, c = Math.min(H - 1, wy / R.cell | 0) * W + (wx / R.cell | 0); let bd = 110, next = 1e9;
        sites.forEach((s, j) => { const d = Math.hypot(s.x - wx, s.y - wy); if (d < bd) { next = bd; bd = d; lord[i] = j; } else if (d < next) next = d; });
        if (lord[i] >= 0 && !R.water[c]) farm[i] = rlSmooth(8, 44, next - bd) * (1 - rlSmooth(28, 95, bd + 26 * noise(wx * 0.03, wy * 0.03 + 60))) * (1 - rlSmooth(0.22, 0.42, R.h[c])) * (1 - rlSmooth(0.25, 0.6, Math.hypot(gx[c], gy[c]))) * (1 - (1 - (RL_TILTH[sites[lord[i]].biome] || 0.5)) * rlSmooth(5, 60, bd)); // poor country is still dunged and dug at the door
      }
      rlBlur(farm, cw, ch, 1);
      const lay = sites.map(s => { const c = Math.max(0, Math.min(H - 1, s.y / R.cell | 0)) * W + Math.max(0, Math.min(W - 1, s.x / R.cell | 0)); return Math.atan2(gx[c], -gy[c]) || 0.4; }); // along the slope
      return R.fields = { farm, lord, lay, wide, gx, gy, cw, ch, bio, off: rlBlur(D, W, H, 1) };
    }

    // Light and colour, as an opaque RGBA buffer of OW x OH: full colour, or neutral
    // grey (128 = flat) when `neutral`. `view` = {x, y, w, h} in world units, default
    // the whole map. The caller clips land against sea on the vector coast, so the
    // shoreline stays crisp.
    function shadeRelief(R, sites, OW, OH, neutral, view) {
      const { W, H, noise } = R, F = rlFields(R, sites), N = OW * OH, WX0 = W * R.cell, WY0 = H * R.cell;
      const V = view || { x: 0, y: 0, w: WX0, h: WY0 }, px = V.w / OW, win = [V.x / WX0, V.y / WY0, V.w / WX0, V.h / WY0];
      // heights carry a one-pixel rim, so a map shaded in strips has no seams
      const PW = OW + 2, PH = OH + 2, h = rlResize(R.h, W, H, PW, PH, [(V.x - px) / WX0, (V.y - px) / WY0, (V.w + 2 * px) / WX0, (V.h + 2 * px) / WY0]);
      if (px < 1.1) { // closer than the terrain grid can show: grow the gullies
        const pw = [(V.x - px) / WX0, (V.y - px) / WY0, (V.w + 2 * px) / WX0, (V.h + 2 * px) / WY0];
        const GX = rlResize(F.gx, W, H, PW, PH, pw), GY = rlResize(F.gy, W, H, PW, PH, pw);
        for (let i = 0; i < h.length; i++) {
          const m = Math.hypot(GX[i], GY[i]), a = rlSmooth(0.10, 0.9, m); if (a < 0.02) continue;
          const wx = V.x + (i % PW - 0.5) * px, wy = V.y + (((i / PW) | 0) - 0.5) * px;
          // uneven on purpose: some faces are cut deep, some stand as bare rock, and none runs straight
          const cut = rlSmooth(-0.55, 0.6, noise(wx * 0.021 + 9, wy * 0.021)), bend = 0.9 * noise(wx * 0.06, wy * 0.06 + 40), k = 1.05 / m;
          const ux = (GX[i] - bend * GY[i]) * k, uy = (GY[i] + bend * GX[i]) * k; // direction only; steepness sets the depth
          h[i] += a * 0.0115 * (0.3 + 0.7 * cut) * rlGully(wx + 2.5 * noise(wx * 0.11, wy * 0.11), wy + 2.5 * noise(wx * 0.11 + 7, wy * 0.11), ux, uy, px);
          for (let f = 0.16, q = 0.0052; f < 2.6 && f * px < 0.16; f *= 2.1, q *= 0.46) h[i] += a * q * (1 - 0.5 * cut) * (0.5 - Math.abs(noise(wx * f + 3, wy * f))) * (1 - rlSmooth(0.07, 0.16, f * px)); // crags
        }
      }
      // the whole map is drawn as it always was; what grows and what is sown come in close
      const amt = neutral ? 0 : 1 - rlSmooth(0.45, 0.68, px), nap = 1 - rlSmooth(0.68, 0.45, px);
      const T = amt > 0 ? rlTrees(R, F, sites, h, PW, PH, V.x - 0.5 * px, V.y - 0.5 * px, px, amt) : null;
      const [BR, BG, BB, BF] = F.bio.map(f => rlResize(f, F.cw, F.ch, OW, OH, win));
      const WD = rlResize(F.wide, W, H, OW, OH, win);
      const land = new Uint8ClampedArray(N * 4);
      const Z = 62 / px, L1 = [-0.60, -0.60, 0.53], L2 = [-0.95, 0.10, 0.30], L3 = [0.05, -0.95, 0.30]; // NW sun, W and N fill
      const flat = 0.66 * L1[2] + 0.17 * L2[2] + 0.17 * L3[2];
      for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
        const i = y * OW + x, c = (y + 1) * PW + x + 1;
        const e = h[c], wv = V.x + x * px, wu = V.y + y * px;
        let gx = (h[c + 1] - h[c - 1]) * Z, gy = (h[c + PW] - h[c - PW]) * Z;
        const fo = BF[i] * (1 - rlSmooth(0.38, 0.6, e));
        if (fo > 0.05 && nap > 0) { // canopy: a fine nap that only shows where trees stand
          const q = 0.30 * nap * fo * rlSmooth(0.35, 0.75, fo + 0.35 * noise(wv * 0.02, wu * 0.02));
          gx += q * noise(wv * 0.42, wu * 0.42); gy += q * noise(wv * 0.42 + 50, wu * 0.42);
        }
        gx += 0.05 * noise(wv * 0.2, wu * 0.2 + 11); gy += 0.05 * noise(wv * 0.2 + 11, wu * 0.2);
        const cq = 1 / (1 + 0.42 * Math.hypot(gx, gy)); gx *= cq; gy *= cq; // steep ground compresses, so walls keep their detail
        const m = 1 / Math.sqrt(gx * gx + gy * gy + 1);
        const d1 = Math.max(0, (-gx * L1[0] - gy * L1[1] + L1[2]) * m), d2 = Math.max(0, (-gx * L2[0] - gy * L2[1] + L2[2]) * m), d3 = Math.max(0, (-gx * L3[0] - gy * L3[1] + L3[2]) * m);
        // signed light: 0 on flat ground, so a flat cell keeps exactly its own colour
        let s = 0.66 * d1 + 0.17 * d2 + 0.17 * d3 - flat;
        s = s * (0.85 + 0.75 * rlSmooth(0.05, 0.5, e)) + Math.max(-0.14, Math.min(0.10, (e - WD[i]) * 1.2));
        const o = i * 4; land[o + 3] = 255;
        if (neutral) { const v = 128 + (s > 0 ? 120 : 150) * s; land[o] = land[o + 1] = land[o + 2] = v; continue; }
        const k1 = rlSmooth(0.22, 0.62, e + 0.05 * noise(wv * 0.03, wu * 0.03)), steep = rlSmooth(0.35, 1.2, Math.hypot(gx, gy)) * rlSmooth(0.12, 0.35, e);
        const k = Math.min(1, k1 * 0.85 + steep * 0.4), sn = rlSmooth(0.70, 0.88, e + 0.06 * noise(wv * 0.05, wu * 0.05));
        const mot = 5 * noise(wv * 0.012, wu * 0.012 + 80) + 3 * noise(wv * 0.05, wu * 0.05 + 80);
        let r = BR[i] + (RL_ROCK[0] - BR[i]) * k + mot, gg = BG[i] + (RL_ROCK[1] - BG[i]) * k + mot, b = BB[i] + (RL_ROCK[2] - BB[i]) * k + mot * 0.6;
        if (T) {
          const z = T.crown[c], q = z ? null : rlField(F, sites, WX0, noise, wv, wu);
          if (q) {
            const C = q.wild ? RL_FALLOW : RL_CROP[q.crop * RL_CROP.length | 0], hedge = 1 - rlSmooth(0.5 * px, 1.5 * px + 0.15, q.edge), a = (q.wild ? 0.4 : 0.62) * amt, w = (q.wild ? 2 : 5) * amt * Math.sin(q.furrow * 1.5708 / Math.max(px, 0.16)) * (1 - hedge);
            r += (C[0] - r) * a + w; gg += (C[1] - gg) * a + w; b += (C[2] - b) * a + w;
            r += (112 - r) * 0.55 * amt * hedge; gg += (130 - gg) * 0.55 * amt * hedge; b += (88 - b) * 0.55 * amt * hedge;
          }
          if (z) { const a = 0.66 * amt, l = z < 0 ? 12 : 0; r += (112 + l - r) * a; gg += (146 + l - gg) * a; b += (92 + l * 0.6 - b) * a; }
          else if (T.shade[c]) { const a = 0.2 * amt; r += (70 - r) * a; gg += (84 - gg) * a; b += (84 - b) * a; }
        }
        r += (RL_SNOW[0] - r) * sn; gg += (RL_SNOW[1] - gg) * sn; b += (RL_SNOW[2] - b) * sn;
        if (s > 0) { const t = 0.8 * (1 - Math.exp(-s * 2.2)); r += (255 - r) * t; gg += (250 - gg) * t; b += (232 - b) * t * 0.9; } // warm light
        else { const t = 0.62 * (1 - Math.exp(s * 2.6)); r += (70 - r) * t; gg += (78 - gg) * t; b += (104 - b) * t; }             // cool shade
        land[o] = r; land[o + 1] = gg; land[o + 2] = b;
      }
      return land;
    }
    function shadeSea(R, sites, OW, OH, view) {
      const { W, H, noise } = R, N = OW * OH, WX0 = W * R.cell, WY0 = H * R.cell, V = view || { x: 0, y: 0, w: WX0, h: WY0 }, px = V.w / OW;
      const d = rlResize(rlFields(R, sites).off, W, H, OW, OH, [V.x / WX0, V.y / WY0, V.w / WX0, V.h / WY0]), sea = new Uint8ClampedArray(N * 4);
      const T = [[214, 233, 238], [190, 219, 230], [166, 204, 220], [146, 189, 209], [130, 175, 199]]; // shelf to deep
      for (let i = 0; i < N; i++) {
        const x = V.x + (i % OW) * px, y = V.y + ((i / OW) | 0) * px;
        const z = d[i] * R.cell * (1 + 0.30 * noise(x * 0.012, y * 0.012)) + 5 * noise(x * 0.04, y * 0.04);
        // stepped tints with softened risers: the printed bathymetry convention
        let q = rlSmooth(4, 13, z) + rlSmooth(27, 33, z) + rlSmooth(62, 70, z) + rlSmooth(118, 130, z);
        q = Math.max(0, Math.min(3.999, q)); const a = q | 0, f = q - a, v = 2 * noise(x * 0.02, y * 0.02 + 6), o = i * 4;
        for (let c = 0; c < 3; c++) sea[o + c] = T[a][c] + (T[a + 1][c] - T[a][c]) * f + v;
        sea[o + 3] = 255;
      }
      return sea;
    }

// ---- Relief API ------------------------------------------------------------
export { buildRelief, growRelief, growFields, shadeRelief, shadeSea, rlContour, rlNoise, rlArea };
