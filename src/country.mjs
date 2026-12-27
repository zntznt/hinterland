// Hinterland: open country. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// What covers the ground close up where there is no tree, crop, town, rock, sand or water.

import { rlDistance, rlSmooth, rlHash, rlField, rlEdge } from './relief.mjs';

    // ---- Country body -------------------------------------------------------
    // What lies open at each cell of R, worked out once in growFields: how far it is desert, moor
    // and marsh, how far it is open at all, how steep it is, two slow noises (the lie of the grass,
    // the water in the marsh), and how far off a dry stream bed is, or in the marsh a road or a field, up to 3.
    const CN_N = 8;
    function* cnGrow(R, F, sites) {
      const { W, H, cell, noise } = R, O = F.open = new Float32Array(W * H * CN_N), k = F.cw / W;
      for (let y = 0; y < H; y++) { if (y % 25 === 0) yield; for (let x = 0; x < W; x++) {
        const c = y * W + x, u = Math.max(0, Math.min(F.cw - 1.001, (x + 0.5) * k - 0.5)), v = Math.max(0, Math.min(F.ch - 1.001, (y + 0.5) * k - 0.5)), i = (v | 0) * F.cw + (u | 0), a = u - (u | 0), b = v - (v | 0), o = c * CN_N, X = (x + 0.5) * cell, Y = (y + 0.5) * cell;
        const of = (f) => (f[i] * (1 - a) + f[i + 1] * a) * (1 - b) + (f[i + F.cw] * (1 - a) + f[i + F.cw + 1] * a) * b;
        const moor = of(F.kind[1]), marsh = of(F.kind[2]), wood = of(F.bio[3]), steep = Math.hypot(F.gx[c], F.gy[c]);
        O[o] = of(F.kind[0]) * (1 - marsh) * (1 - moor) * (1 - wood) * rlSmooth(2, 5, F.bank[c]); O[o + 1] = moor * (1 - marsh); O[o + 2] = marsh; // a river's verge is never sand
        O[o + 3] = (1 - rlSmooth(0.24, 0.46, R.h[c])) * (1 - 0.55 * wood) * (1 - 0.6 * rlSmooth(0.5, 1, steep)); O[o + 4] = steep;
        O[o + 5] = noise(X * 0.06 + 31, Y * 0.06); O[o + 6] = noise(X * 0.05, Y * 0.05 + 90); O[o + 7] = marsh > 0.1 ? Math.min(3, F.road[c] - 3) : 3;
      } }
      // nor does marsh water lie by ground that the plough could ever reach
      const ever = sites.map(S => ({ x: S.x, y: S.y, till: 1, was: 1 })), sown = new Uint8Array(W * H); for (let c = 0; c < W * H; c++) { if (c % 6e4 === 0) yield; if (F.kind[2][Math.min(F.ch - 1, (c / W | 0) * k | 0) * F.cw + Math.min(F.cw - 1, c % W * k | 0)] > 0.02 && rlField(F, ever, W * cell, noise, (c % W + 0.5) * cell, ((c / W | 0) + 0.5) * cell)) sown[c] = 1; }
      yield; const off = rlDistance(sown, W, H).d; for (let c = 0; c < W * H; c++) if (O[c * CN_N + 2] > 0.1) O[c * CN_N + 7] = Math.min(O[c * CN_N + 7], off[c] * cell - 3.4);
      yield; cnBeds(R, F); yield;
      // noise is dear and this is asked of every pixel: a sheet of it that repeats every 64, and
      // the light on the same sheet, from the north-west
      const n = 512, wave = F.wave = new Float32Array(n * n), lump = F.lump = new Float32Array(n * n);
      for (let j = 0; j < n; j++) { if (j % 64 === 0) yield; for (let i = 0; i < n; i++) { const x = i / 8, y = j / 8, a = rlSmooth(56, 64, x), b = rlSmooth(56, 64, y), row = (y) => noise(x, y) * (1 - a) + (a && noise(x - 64, y) * a); wave[j * n + i] = row(y) * (1 - b) + (b && row(y - 64) * b); } }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) lump[j * n + i] = wave[j * n + i] - wave[j * n + (i + 2 & 511)];
      yield; const w = F.rareW = Math.ceil(W * cell / CN_D); F.rare = [];
      for (let k = 0; k < w * Math.ceil(H * cell / CN_D); k++) { if (k % 100 === 0) yield; F.rare.push(cnRare(R, F, ever, k % w, k / w | 0)); }
      F.grown = true; // a picture dropped half way leaves this to the next
    }
    // Streams of the desert that seldom run: each starts on a slope and finds its own way down,
    // wide in one place and lost in the next, until it meets another, a river or the level.
    function cnBeds(R, F) {
      const { W, H, cell, noise } = R, O = F.open, been = new Uint8Array(W * H), G = 32;
      for (let j = 0; j < H * cell / G; j++) for (let i = 0; i < W * cell / G; i++) {
        let x = (i + rlHash(i, j, 145)) * G, y = (j + rlHash(i, j, 146)) * G, dx = 0, dy = 0, low = 9; const path = [], L = 45 + 70 * rlHash(i, j, 147);
        for (let s = 0; s < L; s++) {
          const X = x / cell | 0, Y = y / cell | 0, c = Y * W + X; if (x < 0 || y < 0 || X >= W || Y >= H || R.water[c] || F.bank[c] < 3 || O[c * CN_N] < 0.3 || been[c] || R.h[c] > low + 0.001) break;
          low = Math.min(low, R.h[c]); const m = Math.hypot(F.gx[c], F.gy[c]) || 1, bend = 0.9 * noise(x * 0.07, y * 0.07 + 60), gx = -F.gx[c] / m, gy = -F.gy[c] / m;
          if (m < 0.03 && s < 3) break; const nx = 0.75 * dx + 0.25 * (gx - bend * gy), ny = 0.75 * dy + 0.25 * (gy + bend * gx), l = Math.hypot(nx, ny) || 1; dx = nx / l; dy = ny / l;
          path.push([x, y, m]); x += dx; y += dy;
        }
        if (path.length < 22) continue;
        path.forEach(([x, y, m], s) => {
          been[(y / cell | 0) * W + (x / cell | 0)] = 1;
          const t = s / path.length, hw = (0.8 + 1.3 * t) * (0.85 + 1.3 * noise(x * 0.09 + 40, y * 0.09)) * rlSmooth(0, 0.25, t) * rlSmooth(1, 0.85, t) * (1 - rlSmooth(0.35, 0.8, m)); if (hw < 0.25) return;
          for (let v = Math.max(0, y / cell - 3 | 0); v <= Math.min(H - 1, y / cell + 2); v++) for (let u = Math.max(0, x / cell - 3 | 0); u <= Math.min(W - 1, x / cell + 2); u++) { const o = (v * W + u) * CN_N + 7; if (O[o - 5] <= 0.1) O[o] = Math.min(O[o], Math.hypot((u + 0.5) * cell - x, (v + 0.5) * cell - y) - hw); }
        });
      }
    }
    const cnFrac = (v) => v - Math.floor(v); // much quicker than % 1
    const cnStep = (v) => { if (v <= 0.4) return 0; if (v >= 0.6) return 1; v = 5 * v - 2; return v * v * (3 - 2 * v); }; // rlSmooth(0.4, 0.6, v), most often 0 or 1
    const cnSwell = (v) => { v = 2 * cnFrac(v * 0.15915) - 1; return 4 * v * (1 - Math.abs(v)); }; // near enough a sine
    const cnWave = (T, x, y) => {
      x *= 8; y *= 8; const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = i & 511, v = i + 1 & 511, p = (j & 511) << 9, q = (j + 1 & 511) << 9;
      return (T[p + u] * (1 - a) + T[p + v] * a) * (1 - b) + (T[q + u] * (1 - a) + T[q + v] * a) * b;
    };
    const cnNear = (T, x, y) => T[((y + 2048) * 8 & 511) << 9 | (x + 2048) * 8 & 511]; // the nearest reading, where one is finer than a pixel
    // Something that stands here and there on the open ground, at most one to a square of 40: a flock
    // at grass, a dry-stone wall with or without a pen, or a peat cutting on the moor. All of it is
    // clear of roads, rivers and any ground the plough could ever reach, whatever the year.
    const CN_D = 40;
    function cnRare(R, F, all, i, j) {
      const h = (k) => rlHash(i, j, k), x = (i + 0.35 + 0.3 * h(141)) * CN_D, y = (j + 0.35 + 0.3 * h(142)) * CN_D, O = F.open;
      const cell = (x, y) => (y / R.cell | 0) * R.W + (x / R.cell | 0), free = (x, y) => { const c = cell(x, y); return x > 2 && y > 2 && x < R.W * R.cell - 2 && y < R.H * R.cell - 2 && F.road[c] > 4.5 && F.bank[c] > 5 && R.toWater[c] > 2 && F.eff[c] > 40 && O[c * CN_N + 2] < 0.3 && !rlField(F, all, R.W * R.cell, R.noise, x, y); };
      if (!free(x, y)) return null;
      const c = cell(x, y), o = c * CN_N, farm = F.farm[Math.min(F.ch - 1, y * F.cw / (R.W * R.cell) | 0) * F.cw + (x * F.cw / (R.W * R.cell) | 0)];
      const kind = O[o + 3] < 0.5 || O[o + 4] > 0.6 ? null : O[o + 1] > 0.6 ? h(143) < 0.22 && O[o + 4] < 0.3 && "peat" : O[o] > 0.5 ? null : farm > 0.01 && (h(143) < 0.42 ? "flock" : h(143) < 0.62 && "wall"); if (!kind) return null;
      const a = Math.atan2(F.gx[c], -F.gy[c]) + 0.5 * (h(144) - 0.5), ca = Math.cos(a), sa = Math.sin(a), at = (U, V) => free(x + U * ca - V * sa, y + U * sa + V * ca), q = { kind, x, y, ca, sa, salt: j * 64 + i };
      const box = (u0, u1, v0, v1) => { for (let k = 0; k <= 8; k++) for (let v = 0; v <= 4; v++) if (!at(u0 + (u1 - u0) * k / 8, v0 + (v1 - v0) * v / 4)) return false; return true; };
      if (kind === "flock") return box(-6, 6, -4, 4) ? q : null;
      if (kind === "peat") { q.rows = 2 + (4 * h(148) | 0); q.long = 2.4 + 3.6 * h(149); q.wide = 1.2 + 0.7 * h(150); return box(-q.long - 1, q.long + 1, -q.wide * q.rows / 2, q.wide * q.rows / 2) ? q : null; }
      q.lo = 0; q.hi = 0; while (q.lo > -3 - 10 * h(148) && at(q.lo - 2, -1.4) && at(q.lo - 2, 1.4)) q.lo--; while (q.hi < 3 + 10 * h(149) && at(q.hi + 2, -1.4) && at(q.hi + 2, 1.4)) q.hi++;
      if (q.hi - q.lo < 7) return null;
      if (h(150) < 0.35) { const w = 1.1 + 1.5 * h(153), d = (1.7 + 2 * h(154)) * (h(155) < 0.5 ? -1 : 1), u = q.lo + w + (q.hi - q.lo - 2 * w) * h(156); if (box(u - w, u + w, Math.min(0, 1.5 * d), Math.max(0, 1.5 * d))) Object.assign(q, { w, d, u, gate: h(157), side: h(158) < 0.6 }); }
      return q;
    }
    // Ground where no tree stands: open water in the marsh, and peat cuttings.
    function cnHeld(R, F, x, y) {
      const o = ((y / R.cell | 0) * R.W + (x / R.cell | 0)) * CN_N, q = F.rare[(y / CN_D | 0) * F.rareW + (x / CN_D | 0)];
      if (F.open[o + 2] > 0.35 && cnGround(R, F, null, x, y, 0.1, 0, 0) && _at[5] > 0.3) return true;
      if (!q || q.kind !== "peat") return false;
      const X = x - q.x, Y = y - q.y; return Math.abs(X * q.ca + Y * q.sa) < q.long + 1 && Math.abs(Y * q.ca - X * q.sa) < q.wide * q.rows / 2 + 0.6;
    }
    // The ground at a point, `px` world units to a pixel: [red, green, blue to add, light to add],
    // or null. `c0` is its cell in R and the fine fields of F, `e` its height, 0 to 1.
    // The answer is one array, written over by the next call.
    // A row is painted from left to right, so what a cell gives along it is kept to the cell's end.
    const _marks = [0, 1].map(() => ({ col: 0.5, row: 0, h: 0.5, h2: 0.5, rad: 0.5, x: 0.5, y: 0.5 })), _cn = new Float64Array(CN_N), _by = new Float64Array(CN_N), _at = new Float64Array(6).fill(-1), _out = new Float64Array(4); // _at: row, cell, px and how far in the two finer sizes are, and how wet the last point was
    let _open = null;
    function cnGround(R, F, sites, x, y, px, c0, e) {
      const O = F.open, W = R.W, n = F.wave, u = Math.max(0, Math.min(W - 1.001, x / R.cell - 0.5)), i = u | 0, a = u - i, V = _cn, D = _by, M = _at;
      if (i !== M[1] || y !== M[0] || O !== _open) {
        const v = Math.max(0, Math.min(R.H - 1.001, y / R.cell - 0.5)), j = v | 0, b = v - j, p = (j * W + i) * CN_N, q = p + W * CN_N; M[1] = i; M[0] = y; _open = O;
        for (let k = 0; k < CN_N; k++) { V[k] = O[p + k] * (1 - b) + O[q + k] * b; D[k] = O[p + CN_N + k] * (1 - b) + O[q + CN_N + k] * b - V[k]; }
      }
      const open = V[3] + a * D[3]; if (open < 0.03) return null;
      if (px !== M[2]) { M[2] = px; M[3] = 1 - rlSmooth(0.2, 0.42, px); M[4] = 1 - rlSmooth(0.06, 0.115, px); }
      const big = V[5] + a * D[5], mid = cnWave(n, x * 0.31, y * 0.31 + 17), rag = 0.2 * mid + 0.12 * big, steep = V[4] + a * D[4], near = M[3], close = M[4];
      const m0 = V[2] + a * D[2] + rag, d0 = V[0] + a * D[0] + rag, h0 = V[1] + a * D[1] + rag, marsh = cnStep(m0), dry = cnStep(d0) * (1 - marsh), moor = cnStep(h0) * (1 - marsh) * (1 - dry), grass = 1 - marsh - dry - moor;
      let r = 0, g = 0, l = 0, blue = 0, thick = 0.2, wet = 0; // red and green apart, and all three together
      // cushions of growth and the unevenness of short turf, lit from the north-west; long grass and sand have none
      const long = grass > 0.001 ? rlSmooth(-0.07, 0.13, big + 0.45 * mid) : 0, lump = near && 1 - dry - grass * long > 0.01 ? near * (px > 0.1 ? cnNear(F.lump, x * 0.96 + y * 0.67, y * 0.96 - x * 0.67) : cnWave(F.lump, x * 0.96 + y * 0.67, y * 0.96 - x * 0.67)) : 0; // turned, or the noise shows its grid
      if (grass > 0.001) { // grazed short, or left long and combed by the wind
        const ax = R.wind[0], ay = R.wind[1], along = x * ax + y * ay, over = y * ax - x * ay, comb = near && long ? near * cnWave(n, along * 0.2, over * 0.95 + 0.6 * mid) + close * cnWave(n, along * 0.55, over * 3 + 2 * mid) : 0;
        l += grass * (3.2 - 6.8 * long + 7.5 * long * comb + 9 * (1 - long) * lump); r += grass * (2.6 * long - 1.3); thick = 0.2 + 0.55 * long;
        if (near && steep > 0.17 && steep < 0.7 && mid > 0.6 * big + 0.1) { // sheep tracks along the slope: a few, each its own strength, lost and found again
          const t = e / 0.0028 + 1.3 * mid + big, k = Math.floor(t), f = t - k, h = rlHash(k, 7, 163), gap = 0.35 / steep;
          if (h < 0.55 && f < 0.5) { const on = near * (0.4 + h) * rlSmooth(0.17, 0.28, steep) * (1 - rlSmooth(0.45, 0.7, steep)) * rlSmooth(0.1, 0.4, mid - 0.6 * big) * (1 - rlSmooth(0.14, 0.3, px / gap)) * rlSmooth(-0.05, 0.25, cnWave(n, x * 0.4 + 9 * k, y * 0.4)); l += grass * on * (f < 0.22 ? 7 : -5); }
        }
      }
      if (moor > 0) { // heather in cushions with bleached grass between
        const h = cnWave(n, x * 0.42 + 60, y * 0.42) + 0.6 * big + 0.5 * mid, on = rlSmooth(-0.22, 0.32, h);
        l += moor * (3.5 - 7.5 * on + (4 + 22 * on) * lump); r += moor * (3.5 * on - 1.2); g -= moor * (4 * on - 1.8); thick = thick * (1 - moor) + moor * (0.12 + 0.6 * on);
      }
      if (marsh > 0) { // still water in winding channels and pools, darkest in the middle, reeds along it; a road goes through on a bank
        const s = V[6] + a * D[6] + 0.07 * mid, d = Math.max(Math.min(Math.abs(s) - 0.036 - 0.03 * big, 0.44 - s), 0.05 * (1.4 - V[7] - a * D[7] + 1.4 * big + 0.8 * mid)), t = px * 0.05; wet = d > 0.02 + t ? 0 : marsh * rlSmooth(0.016 + t, -0.012 - t, d);
        const reed = d > 0.16 ? 0 : marsh * (1 - wet) * rlSmooth(0.11, 0.01, d + 0.06 * mid), deep = wet && wet * rlSmooth(0.004, -0.032, d);
        l += marsh * 3.5 - 12 * reed; r += 4 * reed - 13 * wet - 17 * deep; g += -3 * wet - 13 * deep; blue = 13 * wet - 4 * deep;
        if (wet && F.bank[c0] < 7) { const v = 0.5 * wet * rlSmooth(3, 0.6, rlEdge(R, x, y)); l += 26 * v; blue += 30 * v; } // the green of a river's verge stops at the water
        if (reed > 0.05 && near) l += 11 * near * reed * (px > 0.1 ? cnNear(n, x * 2.8, y * 0.8) : cnWave(n, x * 2.8, y * 0.8)); // reeds stand upright on the page
        thick = thick * (1 - marsh) + 0.25 * marsh + 0.75 * reed;
        l += (marsh - wet) * 13 * lump;
      }
      if (dry > 0) { // sand in ripples across the wind, gravel flats, and dry stream beds
        const s = V[7] + a * D[7], b = s < 2.5 ? s + 0.7 * mid : 3, bed = b < 0.3 ? rlSmooth(0.3, -0.6, b) : 0, lip = b < 1.6 ? rlSmooth(1.6, 0.1, b) - bed : 0, sand = rlSmooth(-0.2, 0.1, big + 0.25 * mid) * (1 - bed) * (steep < 0.3 ? 1 : 1 - rlSmooth(0.3, 0.7, steep)), along = x * R.wind[0] + y * R.wind[1];
        const w = sand && cnSwell(along * 2.3 + 5 * big + 1.6 * mid), f = close && sand ? close * cnSwell(along * 10 + 9 * big + 4 * mid + 1.5 * w) : 0;
        l += dry * (7 * bed - 5 * lip + sand * ((px < 0.4 ? 1 : 1 - rlSmooth(0.4, 0.65, px)) * 4 * (w - 0.4 * w * w + 0.2) + 2.2 * f) - 1.5 * (1 - sand) * (1 - bed)); thick = thick * (1 - dry) + dry * (0.45 * (1 - sand) + 0.03);
      }
      // tussocks, tufts, stones and reeds, at two sizes: each lit from the north-west, with its shadow
      for (let k = 0; k < 2; k++) {
        const seen = k ? close : near; if (!seen || thick < 0.02 || wet > 0.9) break;
        const S = k ? 1.3 : 0.8, G = k ? 0.95 : 3.1, col = (x * S + y * 0.6) / G | 0, row = ((y * S - x * 0.6) / G + 2048 | 0) - 2048, Q = _marks[k]; // a turned grid, or the rows would show
        if (Q.col !== col || Q.row !== row) { // where this square's one mark stands, clear of the square's sides
          const N = S * S + 0.36, h = rlHash(col, row, 151 + k), h2 = cnFrac(h * 9973), z = 0.12 + 0.12 * h2 * h2, m = 1.7 * z, U = (col + m + (1 - 2 * m) * cnFrac(h * 5531)) * G, V = (row + m + (1 - 2 * m) * cnFrac(h * 7919)) * G;
          Q.col = col; Q.row = row; Q.h = h; Q.h2 = h2; Q.rad = z * G / Math.sqrt(N); Q.x = (U * S - V * 0.6) / N; Q.y = (V * S + U * 0.6) / N;
        }
        const X = x - Q.x, Y = y - Q.y, rad = Q.rad, h2 = Q.h2, dd = X * X + Y * Y; if (dd > 3 * rad * rad || Q.h >= (k ? 1 : 0.5) * thick * rlSmooth(-0.45, 0.35, mid + 0.6 * big)) continue;
        const d = Math.sqrt(dd), blade = 0.3 - 0.18 * dry, edge = d > 1.2 * rad ? rad : rad * (1 - blade + blade * Math.cos((7 - 3 * dry) * Math.atan2(Y, X) + 40 * h2)), body = Math.max(0, Math.min(1, 0.5 + (edge - d) / Math.max(px, 0.2 * rad))) * seen * (1 - wet), cast = Math.max(0, Math.min(1, 0.5 + (0.85 * rad - Math.sqrt((X - 0.6 * rad) ** 2 + (Y - 0.6 * rad) ** 2)) / Math.max(px, 0.3 * rad))) * seen * (1 - wet) - body, lit = -(X + Y) / rad;
        l += body * (dry * 3 - 6 * (1 - dry) + 10 * lit); r += body * 3 * moor; g -= body * 3 * moor; if (cast > 0) l -= 11 * cast;
        if (moor > 0.5 && h2 > 0.75) { r += 12 * body; g += 12 * body; } // gorse in flower
      }
      const rare = near && dry < 0.9 && marsh < 0.9 ? F.rare[(y / CN_D | 0) * F.rareW + (x / CN_D | 0)] : null;
      if (rare) {
        const X = x - rare.x, Y = y - rare.y, U = X * rare.ca + Y * rare.sa, V = Y * rare.ca - X * rare.sa;
        if (rare.kind === "flock") { // pale backs, all much of a size, loosely together
          const G = 1.05, m = Math.floor(U / G), k = Math.floor(V / G), h = rlHash(m, k, 161);
          if (h < 0.75 - Math.hypot(m / 6, k / 3.5)) { const A = (U / G - m - 0.3 - 0.4 * (h * 9931 % 1)) * G, B = (V / G - k - 0.3 - 0.4 * (h * 5779 % 1)) * G, soft = Math.max(px, 0.07), of = (w) => Math.max(0, Math.min(1, 0.5 + (0.2 - w) / soft)), body = of(Math.hypot(A, 1.5 * B)); l += near * (22 * body - 16 * (1 - body) * of(Math.hypot(U - (m + 0.3 + 0.4 * (h * 9931 % 1)) * G - 0.13 * (rare.ca + rare.sa), 1.5 * (B - 0.13 * (rare.ca - rare.sa))))); }
        } else if (rare.kind === "wall") { // along the slope, fallen here and there, and some with a pen built against it
          const w = V + 0.7 * big + 0.25 * mid, stands = U > rare.lo && U < rare.hi && rlHash(Math.floor(U / 1.3), rare.salt, 164) > 0.13 + 0.35 * rlSmooth(3, 0, Math.min(U - rare.lo, rare.hi - U));
          let d = stands ? Math.abs(w) : 9;
          if (rare.w) { const p = w * Math.sign(rare.d), q = Math.abs(rare.d), v = Math.abs(U - rare.u), gap = Math.abs(rare.side ? U - rare.u - (rare.gate - 0.5) * rare.w : p - q * (0.3 + 0.4 * rare.gate)) < 0.45; if (v < rare.w && !(rare.side && gap)) d = Math.min(d, Math.abs(p - q)); if (p > 0 && p < q && !(!rare.side && gap && U > rare.u)) d = Math.min(d, Math.abs(v - rare.w)); }
          const on = d < 1 ? near * Math.max(0, Math.min(1, 0.5 + (0.13 - d) / Math.max(px, 0.08))) : 0, foot = d < 1 ? near * (1 - rlSmooth(0.1, 0.45, d)) - on : 0; r -= 5 * on; g -= 3 * on; l += 17 * on - 5 * Math.max(0, foot);
        } else { // peat cut in straight trenches, the turves laid out to dry beside them
          const w = V / rare.wide + rare.rows / 2, k = Math.floor(w), t = w - k, h = rlHash(k, rare.salt, 162), face = 0.24 + 0.22 * cnFrac(h * 37), on = k < 0 || k >= rare.rows ? 0 : near * Math.max(0, Math.min(1, 0.5 + (rare.long * (0.6 + 0.4 * h) - Math.abs(U - 2 * (h - 0.5) + 0.3 * mid)) / Math.max(px, 0.1)));
          l += on * (t < 0.1 ? -18 : t < face ? -11 : t < face + 0.1 ? 6 : t < 0.8 && cnFrac(U * 1.6) < 0.6 ? -4 : 1); r += on * (t < face ? 4 : 0);
        }
      }
      M[5] = wet;
      const out = _out; out[0] = open * (l + r); out[1] = open * (l + g); out[2] = open * (0.8 * l + blue - 1.5 * marsh); return out;
    }

// ---- Country API -----------------------------------------------------------
export { cnGround, cnGrow, cnHeld };
